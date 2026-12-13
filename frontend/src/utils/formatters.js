export function getEventIcon(category) {
  const value = category?.toLowerCase() || "";

  if (value.includes("music")) return "♫";
  if (value.includes("tech")) return "⌘";
  if (value.includes("sport")) return "↗";
  if (value.includes("business")) return "◈";
  if (value.includes("workshop")) return "✳";

  return "✦";
}

export function getRoleFromToken(accessToken) {
  try {
    const payload = accessToken.split(".")[1];
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    );

    return decoded.role || "";
  } catch {
    return "";
  }
}