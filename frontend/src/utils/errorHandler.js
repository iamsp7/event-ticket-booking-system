export const getErrorMessage = (
  error,
  fallback = "Something went wrong"
) => {
  const detail = error?.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  if (error?.code === "ERR_NETWORK") {
    return "Unable to connect to the server";
  }

  return fallback;
};