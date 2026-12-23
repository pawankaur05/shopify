const configuredBackendUrl = import.meta.env.VITE_API_BASE_URL?.trim();

export const BACKEND_URL = (
  configuredBackendUrl || "http://localhost:5000"
).replace(/\/+$/, "");

export const API_BASE_URL = `${BACKEND_URL}/api`;

export const getBackendAssetUrl = (path) => {
  if (typeof path !== "string" || !path.trim()) return "";

  const normalizedPath = path.trim().replace(/\\/g, "/");

  if (/^(https?:)?\/\//i.test(normalizedPath) || /^(data:|blob:)/i.test(normalizedPath)) {
    return normalizedPath.startsWith("//")
      ? `https:${normalizedPath}`
      : normalizedPath;
  }

  return `${BACKEND_URL}/${normalizedPath.replace(/^\/+/, "")}`;
};
