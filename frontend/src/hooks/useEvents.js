
import { useCallback, useEffect, useState } from "react";

import {
  searchEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addEventSeats,
  removeEventSeats,
} from "../services/eventService";

function useEvents(token) {
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");

  // Fetch upcoming events using the search endpoint.
  const fetchEvents = useCallback(async (filters = {}) => {
    setEventsLoading(true);
    setEventsError("");

    try {
      const data = await searchEvents(filters);
      setEvents(data);
      return data;
    } catch (error) {
      setEventsError(error.message);
      return null;
    } finally {
      setEventsLoading(false);
    }
  }, []);

  // Load upcoming events when the application starts.
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  async function createNewEvent(eventData) {
    return createEvent(eventData, token);
  }

  async function editEvent(eventId, eventData) {
    return updateEvent(eventId, eventData, token);
  }

  async function removeEvent(eventId) {
    return deleteEvent(eventId, token);
  }

  async function addSeats(eventId, seats) {
    return addEventSeats(eventId, seats, token);
  }

  async function removeSeats(eventId, seats) {
    return removeEventSeats(eventId, seats, token);
  }

  return {
    events,
    eventsLoading,
    eventsError,
    fetchEvents,
    createNewEvent,
    editEvent,
    removeEvent,
    addSeats,
    removeSeats,
  };
}

export default useEvents;
