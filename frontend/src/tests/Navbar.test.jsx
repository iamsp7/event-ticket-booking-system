import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";

import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

vi.mock("../context/AuthContext");

describe("Navbar", () => {
  const mockLogout = vi.fn();

  beforeEach(() => {
    vi.resetAllMocks();

    useAuth.mockReturnValue({
      user: { id: "user-123", role: "USER" },
      isAuthenticated: true,
      isAdmin: false,
      logout: mockLogout,
    });
  });

  const renderNavbar = () =>
    render(
      <MemoryRouter initialEntries={["/events"]}>
        <Routes>
          <Route path="/events" element={<Navbar />} />
          <Route path="/login" element={<h1>Login Page</h1>} />
        </Routes>
      </MemoryRouter>
    );

  it("should display the application brand", () => {
    renderNavbar();

    expect(screen.getByText("eventify."))
      .toBeInTheDocument();
  });

  it("should display the events navigation link", () => {
    renderNavbar();

    expect(
      screen.getByRole("link", { name: /explore events/i })
    ).toHaveAttribute("href", "/events");
  });

  it("should display My Bookings for normal users", () => {
    renderNavbar();

    expect(
      screen.getByRole("link", { name: /my bookings/i })
    ).toHaveAttribute("href", "/my-bookings");
  });

  it("should hide admin navigation from normal users", () => {
    renderNavbar();

    expect(
      screen.queryByRole("link", { name: /admin dashboard/i })
    ).not.toBeInTheDocument();
  });

  it("should display admin navigation for admins", () => {
    useAuth.mockReturnValue({
      user: { id: "admin-123", role: "ADMIN" },
      isAuthenticated: true,
      isAdmin: true,
      logout: mockLogout,
    });

    renderNavbar();

    expect(
      screen.getByRole("link", { name: /admin dashboard/i })
    ).toHaveAttribute("href", "/admin");

    expect(
      screen.queryByRole("link", { name: /my bookings/i })
    ).not.toBeInTheDocument();
  });

  it("should logout and redirect to login", async () => {
    renderNavbar();

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", { name: /^logout$/i })
    );

    expect(mockLogout).toHaveBeenCalledOnce();

    expect(
      await screen.findByText("Login Page")
    ).toBeInTheDocument();
  });

  it("should toggle the mobile navigation menu", async () => {
    renderNavbar();

    const user = userEvent.setup();

    await user.click(
      screen.getByRole("button", { name: /open menu/i })
    );

    expect(
      screen.getByTestId("mobile-menu")
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /close menu/i })
    );

    expect(
      screen.queryByTestId("mobile-menu")
    ).not.toBeInTheDocument();
  });

  it("should highlight the active navigation link", () => {
    renderNavbar();

    expect(
      screen.getByRole("link", { name: /explore events/i })
    ).toHaveAttribute("aria-current", "page");
  });
});