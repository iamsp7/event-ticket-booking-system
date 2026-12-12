import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";

import Login from "../pages/Login";
import { useAuth } from "../context/AuthContext";

vi.mock("../context/AuthContext");

describe("Login Page", () => {
  const mockLogin = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();

    useAuth.mockReturnValue({
      login: mockLogin,
    });
  });

  const renderLogin = () =>
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/events" element={<h1>Events Dashboard</h1>} />
          <Route path="/admin" element={<h1>Admin Dashboard</h1>} />
        </Routes>
      </MemoryRouter>
    );

  const fillForm = async () => {
    const user = userEvent.setup();

    await user.type(
      screen.getByLabelText(/email address/i),
      "user@example.com"
    );

    await user.type(
      screen.getByLabelText(/^password$/i),
      "password123"
    );

    return user;
  };

  it("should render the login form", () => {
    renderLogin();

    expect(screen.getByLabelText(/email address/i))
      .toBeInTheDocument();

    expect(screen.getByLabelText(/^password$/i))
      .toBeInTheDocument();

    expect(screen.getByRole("button", { name: /sign in/i }))
      .toBeInTheDocument();
  });

  it("should redirect normal users to events", async () => {
    mockLogin.mockResolvedValue({
      id: "user-123",
      role: "USER",
    });

    renderLogin();

    const user = await fillForm();

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(mockLogin).toHaveBeenCalledWith({
      email: "user@example.com",
      password: "password123",
    });

    expect(
      await screen.findByText("Events Dashboard")
    ).toBeInTheDocument();
  });

  it("should redirect admins to admin dashboard", async () => {
    mockLogin.mockResolvedValue({
      id: "admin-123",
      role: "ADMIN",
    });

    renderLogin();

    const user = await fillForm();

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      await screen.findByText("Admin Dashboard")
    ).toBeInTheDocument();
  });

  it("should display invalid credentials error", async () => {
    mockLogin.mockRejectedValue({
      response: {
        data: {
          detail: "Invalid email or password",
        },
      },
    });

    renderLogin();

    const user = await fillForm();

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Invalid email or password");
  });

  it("should not submit an empty form", async () => {
    renderLogin();

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("should toggle password visibility", async () => {
    renderLogin();

    const user = userEvent.setup();
    const password = screen.getByLabelText(/^password$/i);

    expect(password).toHaveAttribute("type", "password");

    await user.click(
      screen.getByRole("button", { name: /show password/i })
    );

    expect(password).toHaveAttribute("type", "text");
  });

  it("should disable submission while logging in", async () => {
    let resolveLogin;

    mockLogin.mockReturnValue(
      new Promise((resolve) => {
        resolveLogin = resolve;
      })
    );

    renderLogin();

    const user = await fillForm();

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      screen.getByRole("button", { name: /signing in/i })
    ).toBeDisabled();

    resolveLogin({ id: "user-123", role: "USER" });

    await waitFor(() => {
      expect(screen.getByText("Events Dashboard"))
        .toBeInTheDocument();
    });
  });
});