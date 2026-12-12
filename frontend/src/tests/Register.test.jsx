import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";

import Register from "../pages/Register";
import { useAuth } from "../context/AuthContext";

vi.mock("../context/AuthContext");

describe("Register Page", () => {
  const mockRegister = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();

    useAuth.mockReturnValue({
      register: mockRegister,
    });
  });

  const renderRegister = () =>
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<h1>Login Page</h1>} />
        </Routes>
      </MemoryRouter>
    );

  const fillForm = async (
    password = "password123",
    confirmPassword = "password123"
  ) => {
    const user = userEvent.setup();

    await user.type(
      screen.getByLabelText(/full name/i),
      "Test User"
    );

    await user.type(
      screen.getByLabelText(/email address/i),
      "user@example.com"
    );

    await user.type(
      screen.getByLabelText(/^password$/i),
      password
    );

    await user.type(
      screen.getByLabelText(/^confirm password$/i),
      confirmPassword
    );

    return user;
  };

  it("should render the registration form", () => {
    renderRegister();

    expect(screen.getByLabelText(/full name/i))
      .toBeInTheDocument();

    expect(screen.getByLabelText(/email address/i))
      .toBeInTheDocument();

    expect(screen.getByLabelText(/^password$/i))
      .toBeInTheDocument();

    expect(screen.getByLabelText(/^confirm password$/i))
      .toBeInTheDocument();
  });

  it("should register a user and redirect to login", async () => {
    mockRegister.mockResolvedValue({
      id: "user-123",
      role: "USER",
    });

    renderRegister();

    const user = await fillForm();

    await user.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(mockRegister).toHaveBeenCalledWith({
      name: "Test User",
      email: "user@example.com",
      password: "password123",
    });

    expect(
      await screen.findByText("Login Page")
    ).toBeInTheDocument();
  });

  it("should reject mismatched passwords", async () => {
    renderRegister();

    const user = await fillForm(
      "password123",
      "different123"
    );

    await user.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(screen.getByRole("alert"))
      .toHaveTextContent("Passwords do not match");

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("should reject passwords shorter than 8 characters", async () => {
    renderRegister();

    const user = await fillForm("short", "short");

    await user.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(screen.getByRole("alert"))
      .toHaveTextContent("Password must be at least 8 characters");

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("should display duplicate email errors", async () => {
    mockRegister.mockRejectedValue({
      response: {
        data: {
          detail: "Email is already registered",
        },
      },
    });

    renderRegister();

    const user = await fillForm();

    await user.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(await screen.findByRole("alert"))
      .toHaveTextContent("Email is already registered");
  });

  it("should not submit an empty form", async () => {
    renderRegister();

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(mockRegister).not.toHaveBeenCalled();
  });
});