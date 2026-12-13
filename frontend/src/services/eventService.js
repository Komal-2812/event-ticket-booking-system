
import { apiRequest } from "./api";

// Get all upcoming events.
export function getEvents() {
  return apiRequest("/api/events");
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