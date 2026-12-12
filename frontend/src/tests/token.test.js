import { describe, it, expect, vi } from "vitest";
import { jwtDecode } from "jwt-decode";
import { getTokenUser } from "../utils/token";

vi.mock("jwt-decode", () => ({
  jwtDecode: vi.fn(),
}));

describe("JWT Token Utility", () => {
  it("should extract user ID and role from a valid token", () => {
    jwtDecode.mockReturnValue({
      sub: "user-123",
      role: "USER",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    expect(getTokenUser("valid-token")).toEqual({
      id: "user-123",
      role: "USER",
    });
  });

  it("should identify an admin user", () => {
    jwtDecode.mockReturnValue({
      sub: "admin-123",
      role: "ADMIN",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    expect(getTokenUser("admin-token")).toEqual({
      id: "admin-123",
      role: "ADMIN",
    });
  });

  it("should return null for an expired token", () => {
    jwtDecode.mockReturnValue({
      sub: "user-123",
      role: "USER",
      exp: Math.floor(Date.now() / 1000) - 3600,
    });

    expect(getTokenUser("expired-token")).toBeNull();
  });

  it("should return null for an invalid token", () => {
    jwtDecode.mockImplementation(() => {
      throw new Error("Invalid token");
    });

    expect(getTokenUser("invalid-token")).toBeNull();
  });

  it("should return null when no token is provided", () => {
    expect(getTokenUser(null)).toBeNull();
  });

  it("should reject tokens with unknown roles", () => {
    jwtDecode.mockReturnValue({
      sub: "user-123",
      role: "UNKNOWN",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    expect(getTokenUser("unknown-role")).toBeNull();
  });

  it("should reject tokens with missing expiration", () => {
    jwtDecode.mockReturnValue({
      sub: "user-123",
      role: "USER",
    });

    expect(getTokenUser("missing-exp")).toBeNull();
  });
});