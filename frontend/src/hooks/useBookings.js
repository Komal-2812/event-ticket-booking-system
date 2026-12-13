
import { useState } from "react";
import {
  getMyBookings,
  createBooking,
  cancelBooking,
} from "../services/bookingService";

function useBookings(token) {
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState("");

  async function fetchBookings() {
    if (!token) {
      setBookings([]);
      return;
    }

    setBookingsLoading(true);
    setBookingError("");

    try {
      const data = await getMyBookings(token);
      setBookings(data);
      return data;
    } catch (error) {
      setBookingError(error.message);
      return null;
    } finally {
      setBookingsLoading(false);
    }
  }

  async function bookTickets(eventId, ticketCount) {
    setBookingLoading(true);
    setBookingError("");

    try {
      return await createBooking(eventId, ticketCount, token);
    } catch (error) {
      setBookingError(error.message);
      throw error;
    } finally {
      setBookingLoading(false);
    }
  }

  async function cancelUserBooking(bookingId) {
    setCancellingId(bookingId);
    setBookingError("");

    try {
      await cancelBooking(bookingId, token);
      await fetchBookings();
    } catch (error) {
      setBookingError(error.message);
      throw error;
    } finally {
      setCancellingId("");
    }
  }

  function clearBookings() {
    setBookings([]);
    setBookingError("");
  }

  return {
    bookings,
    bookingsLoading,
    bookingError,
    bookingLoading,
    cancellingId,
    fetchBookings,
    bookTickets,
    cancelUserBooking,
    clearBookings,
  };
}

export default useBookings;
