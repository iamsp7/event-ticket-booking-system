import { jwtDecode } from "jwt-decode";

export const getTokenUser = (token) => {
  if (!token) {
    return null;
  }

  try {
    const decoded = jwtDecode(token);

    const currentTime = Math.floor(Date.now() / 1000);

    if (
      typeof decoded.exp !== "number" ||
      !Number.isFinite(decoded.exp) ||
      decoded.exp <= currentTime
    ) {
      return null;
    }

    if (
      typeof decoded.sub !== "string" ||
      !decoded.sub
    ) {
      return null;
    }

    if (!["USER", "ADMIN"].includes(decoded.role)) {
      return null;
    }

    return {
      id: decoded.sub,
      role: decoded.role,
    };
  } catch {
    return null;
  }
};