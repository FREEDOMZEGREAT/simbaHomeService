const apiBase = (
  import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

export const adminAuthUrl = `${apiBase}/admin/auth`;
