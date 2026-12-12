

import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { AuthProvider, useAuth } from "../context/AuthContext";
import * as authApi from "../api/authApi";
import { getTokenUser } from "../utils/token";

vi.mock("../api/authApi");
vi.mock("../utils/token");

describe("AuthContext", () => {
  const wrapper = ({ children }) => (
    <AuthProvider>{children}</AuthProvider>
  );

  const mockUser = {
    id: "user-123",
    role: "USER",
  };

  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();

    getTokenUser.mockImplementation((token) =>
      token === "valid-token" ? mockUser : null
    );
  });

  it("should initially have no authenticated user", () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("should login successfully and store the token", async () => {
    authApi.login.mockResolvedValue({
      access_token: "valid-token",
      token_type: "bearer",
    });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.login({
        email: "user@example.com",
        password: "password123",
      });
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAuthenticated).toBe(true);
    expect(localStorage.getItem("access_token")).toBe("valid-token");
  });

  it("should restore a valid session from localStorage", () => {
    localStorage.setItem("access_token", "valid-token");

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAuthenticated).toBe(true);
  });

  it("should remove an invalid stored token", () => {
    localStorage.setItem("access_token", "invalid-token");

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
    expect(localStorage.getItem("access_token")).toBeNull();
  });

  it("should logout and clear the session", () => {
    localStorage.setItem("access_token", "valid-token");

    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.logout();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("access_token")).toBeNull();
  });

  it("should identify an admin user", () => {
    localStorage.setItem("access_token", "admin-token");

    getTokenUser.mockReturnValue({
      id: "admin-123",
      role: "ADMIN",
    });

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.isAdmin).toBe(true);
  });

  it("should not identify a normal user as admin", () => {
    localStorage.setItem("access_token", "valid-token");

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.isAdmin).toBe(false);
  });

  it("should handle failed login", async () => {
    authApi.login.mockRejectedValue(
      new Error("Invalid email or password")
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await expect(
        result.current.login({
          email: "user@example.com",
          password: "wrong-password",
        })
      ).rejects.toThrow("Invalid email or password");
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("access_token")).toBeNull();
  });

  it("should register a new user", async () => {
    const userData = {
      name: "Test User",
      email: "user@example.com",
      password: "password123",
    };

    authApi.register.mockResolvedValue({
      id: "user-123",
      name: userData.name,
      email: userData.email,
      role: "USER",
    });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await result.current.register(userData);
    });

    expect(authApi.register).toHaveBeenCalledWith(userData);
    expect(result.current.isAuthenticated).toBe(false);
  });

  it("should reject an invalid token returned by login", async () => {
    authApi.login.mockResolvedValue({
      access_token: "invalid-token",
    });

    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(async () => {
      await expect(
        result.current.login({
          email: "user@example.com",
          password: "password123",
        })
      ).rejects.toThrow("Invalid authentication token");
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("access_token")).toBeNull();
  });
});