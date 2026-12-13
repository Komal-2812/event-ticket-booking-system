
import {
  formatDate,
  formatTime,
} from "../utils/dateUtils";

function AdminPage({
  events,
  eventsLoading,
  adminForm,
  editingEventId,
  adminLoading,
  adminError,
  onFormChange,
  onSubmit,
  onReset,
  onEdit,
  onDelete,
  onAddSeats,
  onRemoveSeats,
  onRefresh,
}) {
  return (
    <section className="dashboard-section admin-dashboard">
      <span className="eyebrow">EVENTLY ADMIN</span>
      <h1>Manage events<span>.</span></h1>
      <p className="dashboard-intro">
        Create experiences, update event details and manage ticket capacity.
      </p>

      <div className="admin-form-card" id="admin-event-form">
        <div className="admin-form-heading">
          <div>
            <h2>
              {editingEventId ? "Update event" : "Create a new event"}
            </h2>
            <p>
              {editingEventId
                ? "Edit the event information below."
                : "Add an event to make it visible to your audience."}
            </p>
          </div>

          {editingEventId && (
            <button
              type="button"
              className="button button-outline"
              onClick={onReset}
            >
              Cancel edit
            </button>
          )}
        </div>

        {adminError && (
          <div className="notice booking-notice">{adminError}</div>
        )}

        <form className="admin-event-form" onSubmit={onSubmit}>
          {!editingEventId && (
            <label>
              Event code
              <input
                required
                maxLength="50"
                value={adminForm.event_code}
                placeholder="EVT-2026-001"
                onChange={(e) => onFormChange("event_code", e.target.value)}
              />
            </label>
          )}

          <label>
            Event name
            <input
              required
              maxLength="200"
              value={adminForm.name}
              placeholder="Event name"
              onChange={(e) => onFormChange("name", e.target.value)}
            />
          </label>

          <label>
            Category
            <input
              required
              maxLength="50"
              value={adminForm.category}
              placeholder="Technology"
              onChange={(e) => onFormChange("category", e.target.value)}
            />
          </label>

          <label>
            Venue
            <input
              required
              maxLength="200"
              value={adminForm.venue}
              placeholder="Venue and city"
              onChange={(e) => onFormChange("venue", e.target.value)}
            />
          </label>

          <label>
            Start date and time
            <input
              type="datetime-local"
              required
              value={adminForm.start_date_time}
              onChange={(e) =>
                onFormChange("start_date_time", e.target.value)
              }
            />
          </label>

          <label>
            End date and time
            <input
              type="datetime-local"
              required
              value={adminForm.end_date_time}
              onChange={(e) =>
                onFormChange("end_date_time", e.target.value)
              }
            />
          </label>

          <label>
            Ticket price (₹)
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={adminForm.ticket_price}
              placeholder="499"
              onChange={(e) =>
                onFormChange("ticket_price", e.target.value)
              }
            />
          </label>

          {!editingEventId && (
            <label>
              Total seats
              <input
                type="number"
                min="0"
                step="1"
                required
                value={adminForm.total_seats}
                placeholder="100"
                onChange={(e) =>
                  onFormChange("total_seats", e.target.value)
                }
              />
            </label>
          )}

          <label className="admin-description-field">
            Description
            <textarea
              rows="3"
              value={adminForm.description}
              placeholder="Tell people what makes this event special..."
              onChange={(e) =>
                onFormChange("description", e.target.value)
              }
            />
          </label>

          <div className="admin-form-actions">
            <button
              className="button button-primary"
              type="submit"
              disabled={adminLoading}
            >
              {adminLoading
                ? "Saving..."
                : editingEventId
                  ? "Save changes"
                  : "Create event"}
            </button>
          </div>
        </form>
      </div>

      <div className="admin-events-heading">
        <div>
          <h2>Existing events</h2>
          <p>Manage your upcoming events and ticket availability.</p>
        </div>

        <button
          className="button button-outline"
          onClick={onRefresh}
          disabled={eventsLoading}
        >
          Refresh
        </button>
      </div>

      {eventsLoading ? (
        <div className="loading-state">
          <div className="loader"></div>
          <p>Loading events...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <h3>No upcoming events</h3>
          <p>Create your first event using the form above.</p>
        </div>
      ) : (
        <div className="admin-event-list">
          {events.map((event) => (
            <article className="admin-event-row" key={event.id}>
              <div className="admin-event-info">
                <span className="eyebrow">
                  {event.event_code} · {event.category}
                </span>

                <h3>{event.name}</h3>

                <p>
                  {formatDate(event.start_date_time)} ·{" "}
                  {formatTime(event.start_date_time)} · {event.venue}
                </p>

                <small>
                  {event.available_seats} available of {event.total_seats} seats
                  · ₹{Number(event.ticket_price).toFixed(2)} per ticket
                </small>
              </div>

              <div className="admin-event-actions">
                <button
                  className="button button-outline"
                  onClick={() => onEdit(event)}
                  disabled={adminLoading}
                >
                  Edit
                </button>

                <button
                  className="button button-outline"
                  onClick={() => onAddSeats(event)}
                  disabled={adminLoading}
                >
                  Add seats
                </button>

                <button
                  className="button button-outline"
                  onClick={() => onRemoveSeats(event)}
                  disabled={adminLoading}
                >
                  Remove seats
                </button>

                <button
                  className="button button-danger"
                  onClick={() => onDelete(event)}
                  disabled={adminLoading}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default AdminPage;
