
import {
  formatDate,
  formatTime,
} from "../utils/dateUtils";

function BookingModal({
  selectedEvent,
  ticketCount,
  bookingLoading,
  bookingError,
  onClose,
  onTicketCountChange,
  onSubmit,
}) {
  if (!selectedEvent) return null;

  return (
    <div
      className="booking-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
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
          onClick={onClose}
        >
          ×
        </button>

        <span className="eyebrow">RESERVE YOUR PLACE</span>

        <h2 id="booking-modal-title">
          Book your tickets<span>.</span>
        </h2>

        <h3>{selectedEvent.name}</h3>

        <p className="booking-event-details">
          {formatDate(selectedEvent.start_date_time)} ·{" "}
          {formatTime(selectedEvent.start_date_time)} ·{" "}
          {selectedEvent.venue}
        </p>

        <form onSubmit={onSubmit}>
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

              onTicketCountChange(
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
            <strong>
              ₹{Number(selectedEvent.ticket_price).toFixed(2)}
            </strong>
          </div>

          <div className="booking-price-row">
            <span>Available seats</span>
            <strong>{selectedEvent.available_seats}</strong>
          </div>

          <div className="booking-total">
            <span>Total amount</span>
            <strong>
              ₹
              {(
                Number(selectedEvent.ticket_price) *
                Number(ticketCount)
              ).toFixed(2)}
            </strong>
          </div>

          {bookingError && (
            <div className="notice booking-notice">
              {bookingError}
            </div>
          )}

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
  );
}

export default BookingModal;
