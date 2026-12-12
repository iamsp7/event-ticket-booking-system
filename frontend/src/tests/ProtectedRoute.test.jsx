import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";

import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";

vi.mock("../context/AuthContext");

describe("ProtectedRoute", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const renderRoute = (allowedRoles) => {
    return render(
      <MemoryRouter initialEntries={["/protected"]}>
        <Routes>
          <Route
            path="/protected"
            element={
              <ProtectedRoute allowedRoles={allowedRoles}>
                <div>Protected Content</div>
              </ProtectedRoute>
            }
          />

          <Route
            path="/login"
            element={<div>Login Page</div>}
          />

          <Route
            path="/events"
            element={<div>Events Page</div>}
          />

          <Route
            path="/admin"
            element={<div>Admin Page</div>}
          />
        </Routes>
      </MemoryRouter>
    );
  };

  it("should redirect unauthenticated users to login", () => {
    useAuth.mockReturnValue({
      user: null,
      isAuthenticated: false,
    });

    renderRoute();

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("should allow authenticated users", () => {
    useAuth.mockReturnValue({
      user: { id: "1", role: "USER" },
      isAuthenticated: true,
    });

    renderRoute();

    expect(
      screen.getByText("Protected Content")
    ).toBeInTheDocument();
  });

  it("should allow users with the required role", () => {
    useAuth.mockReturnValue({
      user: { id: "1", role: "USER" },
      isAuthenticated: true,
    });

    renderRoute(["USER"]);

    expect(
      screen.getByText("Protected Content")
    ).toBeInTheDocument();
  });

  it("should allow admins to access admin routes", () => {
    useAuth.mockReturnValue({
      user: { id: "2", role: "ADMIN" },
      isAuthenticated: true,
    });

    renderRoute(["ADMIN"]);

    expect(
      screen.getByText("Protected Content")
    ).toBeInTheDocument();
  });

  it("should prevent normal users from accessing admin routes", () => {
    useAuth.mockReturnValue({
      user: { id: "1", role: "USER" },
      isAuthenticated: true,
    });

    renderRoute(["ADMIN"]);

    expect(screen.getByText("Events Page")).toBeInTheDocument();
  });

  it("should redirect admins from user-only routes", () => {
    useAuth.mockReturnValue({
      user: { id: "2", role: "ADMIN" },
      isAuthenticated: true,
    });

    renderRoute(["USER"]);

    expect(screen.getByText("Admin Page")).toBeInTheDocument();
  });

  it("should support multiple allowed roles", () => {
    useAuth.mockReturnValue({
      user: { id: "2", role: "ADMIN" },
      isAuthenticated: true,
    });

    renderRoute(["USER", "ADMIN"]);

    expect(
      screen.getByText("Protected Content")
    ).toBeInTheDocument();
  });
});