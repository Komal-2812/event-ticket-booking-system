export function isEventStarted(dateValue) {
  return new Date(dateValue).getTime() <= Date.now();
}

export function formatDate(dateValue) {
  return new Date(dateValue).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTime(dateValue) {
  return new Date(dateValue).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function toLocalDateTime(dateValue) {
  const date = new Date(dateValue);
  const timezoneOffset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - timezoneOffset)
    .toISOString()
    .slice(0, 16);
}