
import { useEffect, useMemo, useState } from "react";
import "./App.css";
import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addEventSeats,
  removeEventSeats,
} from "./services/eventService";
import { registerUser, loginUser } from "./services/authService";
import {
  getMyBookings,
  createBooking,
  cancelBooking,
} from "./services/bookingService";

const API_URL = "http://localhost:8000";

const categories = ["All", "Music", "Technology", "Business", "Sports", "Workshop"];


function getApiErrorMessage(data) {
  if (Array.isArray(data?.detail)) {
    return data.detail
      .map((item) => `${item.loc?.slice(1).join(".") || "Field"}: ${item.msg}`)
      .join(" | ");
  }

  if (typeof data?.detail === "string") {
    return data.detail;
  }

  return "Something went wrong. Please check the event details.";
}

function App() {
  const [activeTab, setActiveTab] = useState("events");
  const [authMode, setAuthMode] = useState("");
  const [token, setToken] = useState(
    () => localStorage.getItem("access_token") || ""
  );
  const [role, setRole] = useState(
    () => localStorage.getItem("user_role") || ""
  );

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState("");
  const [events, setEvents] = useState([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [cancellingId, setCancellingId] = useState("");
  const [adminForm, setAdminForm] = useState({
    event_code: "", name: "", description: "", category: "Technology",
    venue: "", start_date_time: "", end_date_time: "", ticket_price: "", total_seats: "",
  });
  const [editingEventId, setEditingEventId] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (activeTab === "bookings" && token) {
      fetchBookings();
    }
  }, [activeTab, token]);

  async function fetchEvents() {
  setEventsLoading(true);
  setEventsError("");

  try {
    const data = await getEvents();
    setEvents(data);
  } catch (error) {
    setEventsError(error.message);
  } finally {
    setEventsLoading(false);
  }
}

  
async function fetchBookings() {
  setBookingsLoading(true);
  setBookingError("");

  try {
    const data = await getMyBookings(token);
    setBookings(data);
  } catch (error) {
    setBookingError(error.message);
  } finally {
    setBookingsLoading(false);
  }
}

 
async function handleBookTickets(event) {
  event.preventDefault();

  if (!selectedEvent || !token) return;

  setBookingLoading(true);
  setBookingError("");

  try {
    const data = await createBooking(
      selectedEvent.id,
      ticketCount,
      token
    );

    setSelectedEvent(null);
    setTicketCount(1);
    setMessage(
      `Booking confirmed! You reserved ${data.ticket_count} ticket(s).`
    );

    await fetchEvents();
    setActiveTab("bookings");
    await fetchBookings();
  } catch (error) {
    setBookingError(error.message);
  } finally {
    setBookingLoading(false);
  }
}

async function handleCancelBooking(bookingId) {
  const confirmed = window.confirm(
    "Are you sure you want to cancel this booking?"
  );

  if (!confirmed) return;

  setCancellingId(bookingId);
  setBookingError("");

  try {
    await cancelBooking(bookingId, token);

    setMessage("Your booking has been cancelled.");

    await fetchBookings();
    await fetchEvents();
  } catch (error) {
    setBookingError(error.message);
  } finally {
    setCancellingId("");
  }
}


function resetAdminForm() {
  setAdminForm({
    event_code: "",
    name: "",
    description: "",
    category: "Technology",
    venue: "",
    start_date_time: "",
    end_date_time: "",
    ticket_price: "",
    total_seats: "",
  });

  setEditingEventId("");
  setAdminError("");
}

function startEditingEvent(event) {
  const toLocalDateTime = (dateValue) => {
    const date = new Date(dateValue);
    const timezoneOffset = date.getTimezoneOffset() * 60000;

    return new Date(date.getTime() - timezoneOffset)
      .toISOString()
      .slice(0, 16);
  };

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
}

requestAnimationFrame(() => {
  document.getElementById("admin-event-form")?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
});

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
      start_date_time: new Date(adminForm.start_date_time).toISOString(),
      end_date_time: new Date(adminForm.end_date_time).toISOString(),
      ticket_price: Number(adminForm.ticket_price),
    };

    if (!editingEventId) {
      payload.event_code = adminForm.event_code.trim();
      payload.total_seats = Number(adminForm.total_seats);
    }

    if (editingEventId) {
      await updateEvent(editingEventId, payload, token);
      setMessage("Event updated successfully.");
    } else {
      await createEvent(payload, token);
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

async function handleDeleteEvent(event) {
  const confirmed = window.confirm(
    `Delete "${event.name}"? This cannot be undone.`
  );

  if (!confirmed) return;

  setAdminLoading(true);
  setAdminError("");

  try {
    await deleteEvent(event.id, token);
    setMessage("Event deleted successfully.");
    await fetchEvents();
  } catch (error) {
    setAdminError(error.message);
  } finally {
    setAdminLoading(false);
  }
}

async function handleAddSeats(event) {
    const rawSeats = window.prompt(`How many seats would you like to add to “${event.name}”?`);
    if (rawSeats === null) return;
    const seats = Number(rawSeats);
    if (!Number.isInteger(seats) || seats < 1) {
      setAdminError("Enter a whole number of at least 1 seat.");
      return;
    }
    setAdminLoading(true);
    setAdminError("");
    try {
      const response = await fetch(`${API_URL}/api/events/${event.id}/add-seats`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ seats }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not add seats.");
      setMessage(`${seats} seats added to ${event.name}.`);
      await fetchEvents();
    } catch (error) {
      setAdminError(error.message);
    } finally {
      setAdminLoading(false);
    }
}

async function handleRemoveSeats(event) {
  const rawSeats = window.prompt(
    `How many seats would you like to remove from "${event.name}"?`
  );

  if (rawSeats === null) return;

  const seats = Number(rawSeats);

  if (!Number.isInteger(seats) || seats < 1) {
    setAdminError("Enter a whole number of at least 1 seat.");
    return;
  }

  setAdminLoading(true);
  setAdminError("");

  try {
    await removeEventSeats(event.id, seats, token);

    setMessage(`${seats} seats removed from ${event.name}.`);
    await fetchEvents();
  } catch (error) {
    setAdminError(error.message);
  } finally {
    setAdminLoading(false);
  }
}

  function isEventStarted(dateValue) {
    return new Date(dateValue).getTime() <= Date.now();
  }

  function getRoleFromToken(accessToken) {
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

async function handleRegister(event) {
  event.preventDefault();
  setLoading(true);
  setMessage("");

  try {
    await registerUser({ name, email, password });

    setMessage("Account created successfully. Please log in.");
    setAuthMode("login");
    setName("");
    setPassword("");
  } catch (error) {
    setMessage(error.message);
  } finally {
    setLoading(false);
  }
}

async function handleLogin(event) {
  event.preventDefault();
  setLoading(true);
  setMessage("");

  try {
    const data = await loginUser(email, password);

    const userRole = getRoleFromToken(data.access_token);

    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("user_role", userRole);

    setToken(data.access_token);
    setRole(userRole);
    setAuthMode("");
    setPassword("");
    setMessage("Welcome back! You are now logged in.");
    setActiveTab("events");
  } catch (error) {
    setMessage(error.message);
  } finally {
    setLoading(false);
  }
}

  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_role");

    setToken("");
    setRole("");
    setBookings([]);
    setActiveTab("events");
    setMessage("You have been logged out.");
  }

  function openAuth(mode) {
    setMessage("");
    setPassword("");
    setAuthMode(mode);
  }

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch =
        `${event.name} ${event.venue} ${event.category}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" ||
        event.category.toLowerCase() === selectedCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [events, search, selectedCategory]);

  function formatDate(dateValue) {
    return new Date(dateValue).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function formatTime(dateValue) {
    return new Date(dateValue).toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function getEventIcon(category) {
    const value = category?.toLowerCase() || "";

    if (value.includes("music")) return "♫";
    if (value.includes("tech")) return "⌘";
    if (value.includes("sport")) return "↗";
    if (value.includes("business")) return "◈";
    if (value.includes("workshop")) return "✳";

    return "✦";
  }

  const navigation = [
    { id: "events", label: "Discover" },
    { id: "bookings", label: "My bookings" },
    ...(role === "admin" ? [{ id: "admin", label: "Manage events" }] : []),
  ];

  return (
    <div className="app">
      <header className="navbar">
        <button
          className="brand"
          onClick={() => {
            setActiveTab("events");
            setAuthMode("");
          }}
        >
          <span className="brand-symbol">e.</span>
          <span>evently</span>
        </button>

        <nav className="nav-links">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={activeTab === item.id ? "nav-link active" : "nav-link"}
              onClick={() => {
                setActiveTab(item.id);
                setAuthMode("");
                setMessage("");
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          {token ? (
            <>
              <span className="user-status">
                <span className="status-dot"></span>
                Signed in
              </span>
              <button className="button button-outline" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <button
                className="button button-text"
                onClick={() => openAuth("login")}
              >
                Log in
              </button>
              <button
                className="button button-primary nav-signup"
                onClick={() => openAuth("register")}
              >
                Get started <span>↗</span>
              </button>
            </>
          )}
        </div>
      </header>

      <main>
        {authMode ? (
          <section className="auth-page">
            <div className="auth-decoration">
              <span className="decoration-circle circle-one"></span>
              <span className="decoration-circle circle-two"></span>
              <div className="auth-decoration-content">
                <span className="eyebrow light-eyebrow">MAKE IT MEMORABLE</span>
                <h2>Good things happen when we get together.</h2>
                <p>Discover experiences worth looking forward to.</p>
              </div>
            </div>

            <div className="auth-panel">
              <div className="auth-card">
                <span className="auth-kicker">
                  {authMode === "register" ? "JOIN EVENTLY" : "WELCOME BACK"}
                </span>
                <h1>
                  {authMode === "register"
                    ? "Create your account"
                    : "Good to see you."}
                </h1>
                <p className="auth-description">
                  {authMode === "register"
                    ? "Your next favourite experience is just around the corner."
                    : "Log in to discover events and manage your tickets."}
                </p>

                {message && <div className="notice">{message}</div>}

                <form
                  onSubmit={
                    authMode === "register" ? handleRegister : handleLogin
                  }
                >
                  {authMode === "register" && (
                    <label>
                      Full name
                      <input
                        type="text"
                        placeholder="Enter your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        minLength="2"
                        maxLength="100"
                        required
                      />
                    </label>
                  )}

                  <label>
                    Email address
                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </label>

                  <label>
                    Password
                    <input
                      type="password"
                      placeholder="At least 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength="8"
                      maxLength="128"
                      required
                    />
                  </label>

                  <button
                    className="button button-primary auth-submit"
                    disabled={loading}
                  >
                    {loading
                      ? "Please wait..."
                      : authMode === "register"
                        ? "Create account"
                        : "Log in"}
                    <span>↗</span>
                  </button>
                </form>

                <p className="auth-switch">
                  {authMode === "register"
                    ? "Already have an account?"
                    : "New to Evently?"}
                  <button
                    className="inline-link"
                    onClick={() =>
                      openAuth(authMode === "register" ? "login" : "register")
                    }
                  >
                    {authMode === "register" ? "Log in" : "Create account"}
                  </button>
                </p>

                <button
                  className="back-link"
                  onClick={() => {
                    setAuthMode("");
                    setMessage("");
                  }}
                >
                  ← Back to discover
                </button>
              </div>
            </div>
          </section>
        ) : (
          <>
            {message && (
              <div className="message-bar">
                <span>{message}</span>
                <button onClick={() => setMessage("")}>×</button>
              </div>
            )}

            {activeTab === "events" && (
              <>
                <section className="hero">
                  <div className="hero-copy">
                    <span className="eyebrow">
                      <span className="eyebrow-dot"></span>
                      YOUR NEXT EXPERIENCE STARTS HERE
                    </span>

                    <h1>
                      Life is better
                      <br />
                      <span>when it's lived</span>
                      <br />
                      together<span className="hero-period">.</span>
                    </h1>

                    <p className="hero-description">
                      From live music to new ideas, find the moments that
                      make life a little more exciting.
                    </p>

                    <button
                      className="button button-primary hero-button"
                      onClick={() =>
                        document
                          .getElementById("explore")
                          ?.scrollIntoView({ behavior: "smooth" })
                      }
                    >
                      Explore experiences <span>↓</span>
                    </button>

                    <div className="hero-note">
                      <span className="note-stars">✳ ✳ ✳</span>
                      <span>Discover. Book. Experience.</span>
                    </div>
                  </div>

                  <div className="hero-art">
                    <div className="hero-art-main">
                      <div className="art-topline">
                        <span>MAKE ROOM FOR</span>
                        <span>01 / 03</span>
                      </div>
                      <div className="art-shape shape-large"></div>
                      <div className="art-shape shape-small"></div>
                      <div className="art-spark">✳</div>
                      <div className="art-bottomline">
                        <span>NEW EXPERIENCES</span>
                        <span>ARE WAITING</span>
                      </div>
                    </div>
                    <div className="floating-note">
                      <span className="floating-note-icon">✦</span>
                      <div>
                        <strong>Find your people.</strong>
                        <small>Make new memories.</small>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="explore-section" id="explore">
                  <div className="section-heading">
                    <div>
                      <span className="eyebrow">EXPLORE WHAT'S OUT THERE</span>
                      <h2>Find your kind of event<span>.</span></h2>
                      <p>Good plans are just a few clicks away.</p>
                    </div>
                    <span className="event-count">
                      {events.length} {events.length === 1 ? "event" : "events"}
                    </span>
                  </div>

                  <div className="search-panel">
                    <span className="search-icon">⌕</span>
                    <input
                      type="search"
                      placeholder="Search events, venues or experiences..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                      <button
                        className="clear-search"
                        onClick={() => setSearch("")}
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <div className="category-list">
                    {categories.map((category) => (
                      <button
                        key={category}
                        className={
                          selectedCategory === category
                            ? "category-chip selected"
                            : "category-chip"
                        }
                        onClick={() => setSelectedCategory(category)}
                      >
                        {category}
                      </button>
                    ))}
                  </div>

                  {eventsLoading ? (
                    <div className="loading-state">
                      <div className="loader"></div>
                      <p>Finding experiences for you...</p>
                    </div>
                  ) : eventsError ? (
                    <div className="empty-state">
                      <span className="empty-icon">!</span>
                      <h3>Something went wrong</h3>
                      <p>{eventsError}</p>
                      <button
                        className="button button-primary"
                        onClick={fetchEvents}
                      >
                        Try again
                      </button>
                    </div>
                  ) : filteredEvents.length === 0 ? (
                    <div className="empty-state">
                      <span className="empty-icon">✳</span>
                      <h3>
                        {events.length === 0
                          ? "Something exciting is coming."
                          : "No matching events found."}
                      </h3>
                      <p>
                        {events.length === 0
                          ? "There are no upcoming events right now. Check back soon!"
                          : "Try another search or choose a different category."}
                      </p>
                      {search || selectedCategory !== "All" ? (
                        <button
                          className="button button-outline"
                          onClick={() => {
                            setSearch("");
                            setSelectedCategory("All");
                          }}
                        >
                          Clear filters
                        </button>
                      ) : null}
                    </div>
                  ) : (
                    <div className="events-grid">
                      {filteredEvents.map((event, index) => (
                        <article className="event-card" key={event.id}>
                          <div className={`event-cover cover-${index % 4}`}>
                            <span className="cover-category">
                              {event.category}
                            </span>
                            <span className="cover-symbol">
                              {getEventIcon(event.category)}
                            </span>
                            <span className="cover-number">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                          </div>

                          <div className="event-card-content">
                            <div className="event-date">
                              <span>◷</span>
                              {formatDate(event.start_date_time)} ·{" "}
                              {formatTime(event.start_date_time)}
                            </div>

                            <h3>{event.name}</h3>

                            <p className="event-description">
                              {event.description ||
                                "An experience worth looking forward to."}
                            </p>

                            <div className="event-venue">
                              <span>⌖</span> {event.venue}
                            </div>

                            <div className="event-card-bottom">
                              <div>
                                <small>Starting from</small>
                                <strong>
                                  ₹{Number(event.ticket_price).toFixed(2)}
                                </strong>
                              </div>
                              <span className="seats-label">
                                {event.available_seats} seats left
                              </span>
                            </div>

                            <button
                              className="button button-dark event-action"
                              onClick={() => {
                                if (!token) {
                                  openAuth("login");
                                  setMessage("Please log in to book your tickets.");
                                } else {
                                  setSelectedEvent(event);
                                  setTicketCount(1);
                                  setBookingError("");
                                }
                              }}
                              disabled={
                                event.available_seats < 1 ||
                                isEventStarted(event.start_date_time)
                              }
                            >
                              {event.available_seats < 1
                                ? "Sold out"
                                : isEventStarted(event.start_date_time)
                                  ? "Event started"
                                  : "Book tickets"}
                              <span>↗</span>
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            {activeTab === "bookings" && (
              <section className="dashboard-section">
                <span className="eyebrow">YOUR EVENTLY</span>
                <h1>My bookings<span>.</span></h1>
                <p className="dashboard-intro">
                  All your experiences, together in one place.
                </p>
                {!token ? (
                  <div className="empty-state">
                    <span className="empty-icon">✳</span>
                    <h3>Your next experience is waiting.</h3>
                    <p>Log in to view and manage your bookings.</p>
                    <button
                      className="button button-primary"
                      onClick={() => openAuth("login")}
                    >
                      Log in to continue
                    </button>
                  </div>
                ) : (
                  <>
                    {bookingError && <div className="notice booking-notice">{bookingError}</div>}
                    {bookingsLoading ? (
                      <div className="loading-state">
                        <div className="loader"></div>
                        <p>Loading your bookings...</p>
                      </div>
                    ) : bookings.length === 0 ? (
                      <div className="empty-state">
                        <span className="empty-icon">✳</span>
                        <h3>No bookings yet.</h3>
                        <p>Explore upcoming events and reserve your first experience.</p>
                        <button
                          className="button button-primary"
                          onClick={() => setActiveTab("events")}
                        >
                          Explore events
                        </button>
                      </div>
                    ) : (
                      <div className="booking-list">
                        {bookings.map((booking) => {
                          const event = events.find((item) => item.id === booking.event_id);
                          const canCancel =
                            booking.status === "confirmed" &&
                            event &&
                            !isEventStarted(event.start_date_time);

                          return (
                            <article className="booking-card" key={booking.id}>
                              <div className="booking-card-main">
                                <span className="eyebrow">BOOKING REFERENCE</span>
                                <h3>{event?.name || "Event booking"}</h3>
                                <p>
                                  {event
                                    ? `${formatDate(event.start_date_time)} · ${event.venue}`
                                    : `Event ID: ${booking.event_id}`}
                                </p>
                                <div className="booking-meta">
                                  <span>{booking.ticket_count} ticket(s)</span>
                                  <span>₹{Number(booking.total_price).toFixed(2)}</span>
                                  <span className={`booking-status ${booking.status}`}>
                                    {booking.status}
                                  </span>
                                </div>
                                <small>
                                  Booked on {formatDate(booking.booking_time)}
                                </small>
                              </div>
                              {canCancel && (
                                <button
                                  className="button button-outline cancel-button"
                                  onClick={() => handleCancelBooking(booking.id)}
                                  disabled={cancellingId === booking.id}
                                >
                                  {cancellingId === booking.id ? "Cancelling..." : "Cancel booking"}
                                </button>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </section>
            )}

            {activeTab === "admin" && role === "admin" && (
              <section className="dashboard-section admin-dashboard">
                <span className="eyebrow">EVENTLY ADMIN</span>
                <h1>Manage events<span>.</span></h1>
                <p className="dashboard-intro">Create experiences, update event details and manage ticket capacity.</p>

                  <div className="admin-form-card" id="admin-event-form">                  <div className="admin-form-heading">
                    <div>
                      <h2>{editingEventId ? "Update event" : "Create a new event"}</h2>
                      <p>{editingEventId ? "Edit the event information below." : "Add an event to make it visible to your audience."}</p>
                    </div>
                    {editingEventId && <button type="button" className="button button-outline" onClick={resetAdminForm}>Cancel edit</button>}
                  </div>
                  {adminError && <div className="notice booking-notice">{adminError}</div>}
                  <form className="admin-event-form" onSubmit={handleAdminSubmit}>
                    {!editingEventId && <label>Event code<input required maxLength="50" value={adminForm.event_code} placeholder="EVT-2026-001" onChange={e => setAdminForm({...adminForm, event_code: e.target.value})} /></label>}
                    <label>Event name<input required maxLength="200" value={adminForm.name} placeholder="Event name" onChange={e => setAdminForm({...adminForm, name: e.target.value})} /></label>
                    <label>Category<input required maxLength="50" value={adminForm.category} placeholder="Technology" onChange={e => setAdminForm({...adminForm, category: e.target.value})} /></label>
                    <label>Venue<input required maxLength="200" value={adminForm.venue} placeholder="Venue and city" onChange={e => setAdminForm({...adminForm, venue: e.target.value})} /></label>
                    <label>Start date and time<input type="datetime-local" required value={adminForm.start_date_time} onChange={e => setAdminForm({...adminForm, start_date_time: e.target.value})} /></label>
                    <label>End date and time<input type="datetime-local" required value={adminForm.end_date_time} onChange={e => setAdminForm({...adminForm, end_date_time: e.target.value})} /></label>
                    <label>Ticket price (₹)<input type="number" min="0" step="0.01" required value={adminForm.ticket_price} placeholder="499" onChange={e => setAdminForm({...adminForm, ticket_price: e.target.value})} /></label>
                    {!editingEventId && <label>Total seats<input type="number" min="0" step="1" required value={adminForm.total_seats} placeholder="100" onChange={e => setAdminForm({...adminForm, total_seats: e.target.value})} /></label>}
                    <label className="admin-description-field">Description<textarea rows="3" value={adminForm.description} placeholder="Tell people what makes this event special..." onChange={e => setAdminForm({...adminForm, description: e.target.value})} /></label>
                    <div className="admin-form-actions"><button className="button button-primary" type="submit" disabled={adminLoading}>{adminLoading ? "Saving..." : editingEventId ? "Save changes" : "Create event"}</button></div>
                  </form>
                </div>

                <div className="admin-events-heading"><div><h2>Existing events</h2><p>Manage your upcoming events and ticket availability.</p></div><button className="button button-outline" onClick={fetchEvents} disabled={eventsLoading}>Refresh</button></div>
                {eventsLoading ? <div className="loading-state"><div className="loader"/><p>Loading events...</p></div> : events.length === 0 ? <div className="empty-state">
                  <h3>No upcoming events</h3>
                  <p>Create your first event using the form above.</p>
                  </div> : 
                    <div className="admin-event-list">{events.map(event => <article className="admin-event-row" key={event.id}>
                    <div className="admin-event-info">
                      <span className="eyebrow">{event.event_code} · {event.category}</span>
                    <h3>{event.name}</h3>
                    <p>{formatDate(event.start_date_time)} · {formatTime(event.start_date_time)} · {event.venue}</p>
                    <small>{event.available_seats} available of {event.total_seats} seats · ₹{Number(event.ticket_price).toFixed(2)} per ticket</small>
                    </div>
                    <div className="admin-event-actions">
                      <button className="button button-outline" onClick={() => startEditingEvent(event)} disabled={adminLoading}>Edit</button>
                      <button className="button button-outline" onClick={() => handleAddSeats(event)} disabled={adminLoading}>Add seats</button>
                      <button 
                        onClick={() => handleRemoveSeats(event)}
                        disabled={adminLoading}
                      >
                        Remove seats
                      </button>
                      <button className="button button-danger" onClick={() => handleDeleteEvent(event)} disabled={adminLoading}>Delete</button>
                      </div></article>)}</div>}
              </section>
            )}
          </>
        )}
        {selectedEvent && (
          <div
            className="booking-modal-backdrop"
            role="presentation"
            onClick={(event) => {
              if (event.target === event.currentTarget) setSelectedEvent(null);
            }}
          >
            <section
              className="booking-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-modal-title"
            >
              <button
                className="booking-modal-close"
                aria-label="Close booking"
                onClick={() => setSelectedEvent(null)}
              >
                ×
              </button>
              <span className="eyebrow">RESERVE YOUR PLACE</span>
              <h2 id="booking-modal-title">Book your tickets<span>.</span></h2>
              <h3>{selectedEvent.name}</h3>
              <p className="booking-event-details">
                {formatDate(selectedEvent.start_date_time)} ·{" "}
                {formatTime(selectedEvent.start_date_time)} · {selectedEvent.venue}
              </p>

              <form onSubmit={handleBookTickets}>
                <label className="ticket-count-label" htmlFor="ticket-count">
                  Number of tickets
                </label>
                <input
                  id="ticket-count"
                  type="number"
                  min="1"
                  max={selectedEvent.available_seats}
                  value={ticketCount}
                  onChange={(event) => {
                    const nextValue = Number(event.target.value);
                    setTicketCount(
                      Math.min(
                        selectedEvent.available_seats,
                        Math.max(1, nextValue || 1)
                      )
                    );
                  }}
                  required
                />
                <div className="booking-price-row">
                  <span>Price per ticket</span>
                  <strong>₹{Number(selectedEvent.ticket_price).toFixed(2)}</strong>
                </div>
                <div className="booking-price-row">
                  <span>Available seats</span>
                  <strong>{selectedEvent.available_seats}</strong>
                </div>
                <div className="booking-total">
                  <span>Total amount</span>
                  <strong>
                    ₹{(Number(selectedEvent.ticket_price) * Number(ticketCount)).toFixed(2)}
                  </strong>
                </div>
                {bookingError && <div className="notice booking-notice">{bookingError}</div>}
                <button
                  className="button button-primary booking-confirm"
                  type="submit"
                  disabled={
                    bookingLoading ||
                    ticketCount < 1 ||
                    ticketCount > selectedEvent.available_seats
                  }
                >
                  {bookingLoading ? "Confirming..." : "Confirm booking"}
                  <span>↗</span>
                </button>
              </form>
              <p className="booking-disclaimer">
                Your booking will be confirmed once the server accepts the request.
              </p>
            </section>
          </div>
        )}
      </main>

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
