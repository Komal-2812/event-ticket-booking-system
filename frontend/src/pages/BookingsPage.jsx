
import {
  formatDate,
  isEventStarted,
} from "../utils/dateUtils";

function BookingsPage({
  token,
  bookings,
  events,
  bookingsLoading,
  bookingError,
  cancellingId,
  onLogin,
  onExplore,
  onCancelBooking,
}) {
  return (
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
            onClick={onLogin}
          >
            Log in to continue
          </button>
        </div>
      ) : (
        <>
          {bookingError && (
            <div className="notice booking-notice">
              {bookingError}
            </div>
          )}

          {bookingsLoading ? (
            <div className="loading-state">
              <div className="loader"></div>
              <p>Loading your bookings...</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">✳</span>
              <h3>No bookings yet.</h3>
              <p>
                Explore upcoming events and reserve your first experience.
              </p>
              <button
                className="button button-primary"
                onClick={onExplore}
              >
                Explore events
              </button>
            </div>
          ) : (
            <div className="booking-list">
              {bookings.map((booking) => {
                const event = events.find(
                  (item) => item.id === booking.event_id
                );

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
                        <span>
                          ₹{Number(booking.total_price).toFixed(2)}
                        </span>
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
                        onClick={() => onCancelBooking(booking.id)}
                        disabled={cancellingId === booking.id}
                      >
                        {cancellingId === booking.id
                          ? "Cancelling..."
                          : "Cancel booking"}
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
  );
}

export default BookingsPage;
