
import {
  isEventStarted,
  formatDate,
  formatTime,
} from "../utils/dateUtils";

import { getEventIcon } from "../utils/formatters";

function EventCard({ event, index, onBook }) {
  const eventStarted = isEventStarted(event.start_date_time);
  const soldOut = event.available_seats < 1;

  return (
    <article className="event-card">
      <div className={`event-cover cover-${index % 4}`}>
        <span className="cover-category">{event.category}</span>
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
            <strong>₹{Number(event.ticket_price).toFixed(2)}</strong>
          </div>

          <span className="seats-label">
            {event.available_seats} seats left
          </span>
        </div>

        <button
          className="button button-dark event-action"
          onClick={() => onBook(event)}
          disabled={soldOut || eventStarted}
        >
          {soldOut
            ? "Sold out"
            : eventStarted
              ? "Event started"
              : "Book tickets"}
          <span>↗</span>
        </button>
      </div>
    </article>
  );
}

export default EventCard;
