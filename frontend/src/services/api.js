export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Convert backend errors into readable messages.
export function getApiErrorMessage(data, fallback = "Something went wrong.") {
  if (Array.isArray(data?.detail)) {
    return data.detail
      .map((item) => {
        const field = item.loc?.slice(1).join(".") || "Field";
        return `${field}: ${item.msg}`;
      })
      .join(" | ");
  }

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  return fallback;
}

// Send a request to the backend and handle its response.
export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";

  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    throw new Error(
      getApiErrorMessage(data, "Request failed. Please try again.")
    );
  }

  return data;
}
