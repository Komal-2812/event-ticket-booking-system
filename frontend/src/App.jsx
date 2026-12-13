
import { useEffect, useRef, useState } from "react";

import "./App.css";

import Navbar from "./components/Navbar";
import AuthModal from "./components/AuthModal";
import BookingModal from "./components/BookingModal";

import EventsPage from "./pages/EventsPage";
import BookingsPage from "./pages/BookingsPage";
import AdminPage from "./pages/AdminPage";

import useAuth from "./hooks/useAuth";
import useBookings from "./hooks/useBookings";
import useEvents from "./hooks/useEvents";

import { toLocalDateTime } from "./utils/dateUtils";

const categories = [
  "All",
  "Music",
  "Technology",
  "Business",
  "Sports",
  "Workshop",
];

const initialAdminForm = {
  event_code: "",
  name: "",
  description: "",
  category: "Technology",
  venue: "",
  start_date_time: "",
  end_date_time: "",
  ticket_price: "",
  total_seats: "",
};

function App() {
  const [activeTab, setActiveTab] = useState("events");
  const [authMode, setAuthMode] = useState("");
  const [message, setMessage] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Event search and filter states.
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const filtersInitialized = useRef(false);

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);

  const [adminForm, setAdminForm] = useState(initialAdminForm);
  const [editingEventId, setEditingEventId] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");

  // Authentication
  const {
    token,
    role,
    loading: authLoading,
    register,
    login,
    logout,
  } = useAuth();

  // Events
  const {
    events,
    eventsLoading,
    eventsError,
    fetchEvents,
    createNewEvent,
    editEvent,
    removeEvent,
    addSeats,
    removeSeats,
  } = useEvents(token);

  // Bookings
  const {
    bookings,
    bookingsLoading,
    bookingError,
    bookingLoading,
    cancellingId,
    fetchBookings,
    bookTickets,
    cancelUserBooking,
    clearBookings,
  } = useBookings(token);

  // Load bookings when the user opens the bookings page.
  useEffect(() => {
    if (activeTab === "bookings" && token) {
      fetchBookings();
    }
  }, [activeTab, token]);

  // Apply event search and filters through the backend API.
  useEffect(() => {
    // The useEvents hook already loads upcoming events on startup.
    // Skip this effect's first execution to avoid a duplicate request.
    if (!filtersInitialized.current) {
      filtersInitialized.current = true;
      return;
    }

    // Only refresh event results when the Discover page is active.
    if (activeTab !== "events") {
      return;
    }

    const timeoutId = setTimeout(() => {
      const filters = {
        search,
        category: selectedCategory,
        start_date: startDate
          ? `${startDate}T00:00:00`
          : "",
        end_date: endDate
          ? `${endDate}T23:59:59`
          : "",
        min_price: minPrice,
        max_price: maxPrice,
      };

      fetchEvents(filters);
    }, 350);

    return () => clearTimeout(timeoutId);
  }, [
    activeTab,
    search,
    selectedCategory,
    startDate,
    endDate,
    minPrice,
    maxPrice,
    fetchEvents,
  ]);

  // The backend now handles filtering, so these are the matching results.
  const filteredEvents = events;

  // Navigation options depend on the user's role.
  const navigation = [
    { id: "events", label: "Discover" },
    { id: "bookings", label: "My bookings" },
    ...(role === "admin"
      ? [{ id: "admin", label: "Manage events" }]
      : []),
  ];

function handleNavigate(tab) {
    setActiveTab(tab);
    setAuthMode("");
    setMessage("");

    // Reload all events so other pages aren't affected by search filters.
    if (tab !== "events") {
        handleClearFilters();
        fetchEvents();
    }
}

  function openAuth(mode) {
    setMessage("");
    setPassword("");
    setAuthMode(mode);
  }

  // Handle registration and login through the authentication hook.
  async function handleAuthSubmit(event) {
    event.preventDefault();
    setMessage("");

    try {
      if (authMode === "register") {
        await register(name, email, password);

        setMessage("Account created successfully. Please log in.");
        setAuthMode("login");
        setName("");
        setPassword("");
      } else {
        await login(email, password);

        setAuthMode("");
        setPassword("");
        setMessage("Welcome back! You are now logged in.");
        setActiveTab("events");
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  function handleLogout() {
    logout();
    clearBookings();
    setSelectedEvent(null);
    setAuthMode("");
    setActiveTab("events");
    setMessage("You have been logged out.");
  }

  // Open the booking modal or ask the user to log in.
  function handleOpenBooking(event) {
    if (!token) {
      openAuth("login");
      setMessage("Please log in to book your tickets.");
      return;
    }

    setSelectedEvent(event);
    setTicketCount(1);
  }

  // Submit a ticket booking.
  async function handleBookTickets(event) {
    event.preventDefault();

    if (!selectedEvent || !token) {
      return;
    }

    try {
      const data = await bookTickets(
        selectedEvent.id,
        ticketCount
      );

      setSelectedEvent(null);
      setTicketCount(1);

      setMessage(
        `Booking confirmed! You reserved ${data.ticket_count} ticket(s).`
      );

      await fetchEvents();
      setActiveTab("bookings");
    } catch {
      // The useBookings hook stores the booking error.
    }
  }

  // Cancel a booking after user confirmation.
  async function handleCancelBooking(bookingId) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await cancelUserBooking(bookingId);

      setMessage("Your booking has been cancelled.");
      await fetchEvents();
    } catch {
      // The useBookings hook stores the cancellation error.
    }
  }

  // Clear all event filters.
  function handleClearFilters() {
    setSearch("");
    setSelectedCategory("All");
    setStartDate("");
    setEndDate("");
    setMinPrice("");
    setMaxPrice("");
  }

  // Reset the admin event form.
  function resetAdminForm() {
    setAdminForm({ ...initialAdminForm });
    setEditingEventId("");
    setAdminError("");
  }

  // Update one admin form field.
  function handleAdminFormChange(field, value) {
    setAdminForm((previousForm) => ({
      ...previousForm,
      [field]: value,
    }));
  }

  // Populate the form when editing an event.
  function startEditingEvent(event) {
    setAdminForm({
      event_code: event.event_code || "",
      name: event.name || "",
      description: event.description || "",
      category: event.category || "Technology",
      venue: event.venue || "",
      start_date_time: toLocalDateTime(event.start_date_time),
      end_date_time: toLocalDateTime(event.end_date_time),
      ticket_price: event.ticket_price ?? "",
      total_seats: event.total_seats ?? "",
    });

    setEditingEventId(event.id);
    setAdminError("");
    setMessage("");

    requestAnimationFrame(() => {
      document.getElementById("admin-event-form")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  // Create a new event or update an existing event.
  async function handleAdminSubmit(event) {
    event.preventDefault();

    setAdminLoading(true);
    setAdminError("");

    try {
      const payload = {
        name: adminForm.name.trim(),
        description: adminForm.description.trim() || null,
        category: adminForm.category.trim(),
        venue: adminForm.venue.trim(),
        start_date_time: new Date(
          adminForm.start_date_time
        ).toISOString(),
        end_date_time: new Date(
          adminForm.end_date_time
        ).toISOString(),
        ticket_price: Number(adminForm.ticket_price),
      };

      if (editingEventId) {
        await editEvent(editingEventId, payload);
        setMessage("Event updated successfully.");
      } else {
        payload.event_code = adminForm.event_code.trim();
        payload.total_seats = Number(adminForm.total_seats);

        await createNewEvent(payload);
        setMessage("Event created successfully.");
      }

      resetAdminForm();
      await fetchEvents();
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setAdminLoading(false);
    }
  }

  // Delete an event.
  async function handleDeleteEvent(event) {
    const confirmed = window.confirm(
      `Delete "${event.name}"? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setAdminLoading(true);
    setAdminError("");

    try {
      await removeEvent(event.id);

      setMessage("Event deleted successfully.");
      await fetchEvents();
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setAdminLoading(false);
    }
  }

  // Add seats to an event.
  async function handleAddSeats(event) {
    const rawSeats = window.prompt(
      `How many seats would you like to add to "${event.name}"?`
    );

    if (rawSeats === null) {
      return;
    }

    const seats = Number(rawSeats);

    if (!Number.isInteger(seats) || seats < 1) {
      setAdminError("Enter a whole number of at least 1 seat.");
      return;
    }

    setAdminLoading(true);
    setAdminError("");

    try {
      await addSeats(event.id, seats);

      setMessage(`${seats} seats added to ${event.name}.`);
      await fetchEvents();
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setAdminLoading(false);
    }
  }

  // Remove seats from an event.
  async function handleRemoveSeats(event) {
    const rawSeats = window.prompt(
      `How many seats would you like to remove from "${event.name}"?`
    );

    if (rawSeats === null) {
      return;
    }

    const seats = Number(rawSeats);

    if (!Number.isInteger(seats) || seats < 1) {
      setAdminError("Enter a whole number of at least 1 seat.");
      return;
    }

    setAdminLoading(true);
    setAdminError("");

    try {
      await removeSeats(event.id, seats);

      setMessage(`${seats} seats removed from ${event.name}.`);
      await fetchEvents();
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setAdminLoading(false);
    }
  }

  return (
    <div className="app">
      <Navbar
        navigation={navigation}
        activeTab={activeTab}
        token={token}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        onOpenAuth={openAuth}
      />

      <main className="main-content">
        {authMode ? (
          <AuthModal
            authMode={authMode}
            name={name}
            email={email}
            password={password}
            loading={authLoading}
            message={message}
            onNameChange={setName}
            onEmailChange={setEmail}
            onPasswordChange={setPassword}
            onSubmit={handleAuthSubmit}
            onOpenAuth={openAuth}
            onClose={() => {
              setAuthMode("");
              setMessage("");
            }}
          />
        ) : (
          <>
            {message && (
              <div className="message-bar">
                <span>{message}</span>
                <button
                  type="button"
                  onClick={() => setMessage("")}
                  aria-label="Dismiss message"
                >
                  ×
                </button>
              </div>
            )}

            {activeTab === "events" && (
              <EventsPage
                events={events}
                filteredEvents={filteredEvents}
                eventsLoading={eventsLoading}
                eventsError={eventsError}
                search={search}
                selectedCategory={selectedCategory}
                categories={categories}
                startDate={startDate}
                endDate={endDate}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onSearchChange={setSearch}
                onCategoryChange={setSelectedCategory}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
                onMinPriceChange={setMinPrice}
                onMaxPriceChange={setMaxPrice}
                onClearFilters={handleClearFilters}
                onRetry={() =>
                  fetchEvents({
                    search,
                    category: selectedCategory,
                    start_date: startDate
                      ? `${startDate}T00:00:00`
                      : "",
                    end_date: endDate
                      ? `${endDate}T23:59:59`
                      : "",
                    min_price: minPrice,
                    max_price: maxPrice,
                  })
                }
                onBook={handleOpenBooking}
              />
            )}

            {activeTab === "bookings" && (
              <BookingsPage
                token={token}
                bookings={bookings}
                events={events}
                bookingsLoading={bookingsLoading}
                bookingError={bookingError}
                cancellingId={cancellingId}
                onLogin={() => openAuth("login")}
                onExplore={() => handleNavigate("events")}
                onCancelBooking={handleCancelBooking}
              />
            )}

            {activeTab === "admin" && role === "admin" && (
              <AdminPage
                events={events}
                eventsLoading={eventsLoading}
                adminForm={adminForm}
                editingEventId={editingEventId}
                adminLoading={adminLoading}
                adminError={adminError}
                onFormChange={handleAdminFormChange}
                onSubmit={handleAdminSubmit}
                onReset={resetAdminForm}
                onEdit={startEditingEvent}
                onDelete={handleDeleteEvent}
                onAddSeats={handleAddSeats}
                onRemoveSeats={handleRemoveSeats}
                onRefresh={fetchEvents}
              />
            )}
          </>
        )}
      </main>

      <BookingModal
        selectedEvent={selectedEvent}
        ticketCount={ticketCount}
        bookingLoading={bookingLoading}
        bookingError={bookingError}
        onClose={() => setSelectedEvent(null)}
        onTicketCountChange={setTicketCount}
        onSubmit={handleBookTickets}
      />

      <footer className="footer">
        <div className="footer-brand">
          <span className="brand-symbol">e.</span>
          <span>evently</span>
        </div>

        <p>Make time for what brings us together.</p>

        <span className="footer-copy">© 2026 Evently</span>
      </footer>
    </div>
  );
}

export default App;
