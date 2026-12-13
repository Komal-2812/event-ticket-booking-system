
import { apiRequest } from "./api";

// Get all upcoming events.
export function getEvents() {
  return apiRequest("/api/events");
}

// Search and filter upcoming events.
export function searchEvents(filters = {}) {
  const params = new URLSearchParams();

  if (filters.search?.trim()) {
    params.append("search", filters.search.trim());
  }

  if (filters.category && filters.category !== "All") {
    params.append("category", filters.category);
  }

  if (filters.start_date) {
    params.append("start_date", filters.start_date);
  }

  if (filters.end_date) {
    params.append("end_date", filters.end_date);
  }

  if (filters.min_price !== "" && filters.min_price != null) {
    params.append("min_price", filters.min_price);
  }

  if (filters.max_price !== "" && filters.max_price != null) {
    params.append("max_price", filters.max_price);
  }

  const queryString = params.toString();
  const endpoint = queryString
    ? `/api/events/search?${queryString}`
    : "/api/events/search";

  return apiRequest(endpoint);
}

export function createEvent(eventData, token) {
  return apiRequest("/api/events", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(eventData),
  });
}

export function updateEvent(eventId, eventData, token) {
  return apiRequest(`/api/events/${eventId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(eventData),
  });
}

export function deleteEvent(eventId, token) {
  return apiRequest(`/api/events/${eventId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export function addEventSeats(eventId, seats, token) {
  return apiRequest(`/api/events/${eventId}/add-seats`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ seats }),
  });
}

export function removeEventSeats(eventId, seats, token) {
  return apiRequest(`/api/events/${eventId}/remove-seats`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ seats }),
  });
}
