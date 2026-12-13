
import { apiRequest } from "./api";

// Get bookings belonging to the logged-in user.
export function getMyBookings(token) {
  return apiRequest("/api/bookings/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

// Book tickets for an event.
export function createBooking(eventId, ticketCount, token) {
  return apiRequest(`/api/events/${eventId}/book`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      ticket_count: Number(ticketCount),
    }),
  });
}

// Cancel an existing booking.
export function cancelBooking(bookingId, token) {
  return apiRequest(`/api/bookings/${bookingId}/cancel`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
