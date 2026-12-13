
import EventCard from "../components/EventCard";

function EventsPage({
  events,
  filteredEvents,
  eventsLoading,
  eventsError,
  search,
  selectedCategory,
  categories,
  startDate,
  endDate,
  minPrice,
  maxPrice,
  onSearchChange,
  onCategoryChange,
  onStartDateChange,
  onEndDateChange,
  onMinPriceChange,
  onMaxPriceChange,
  onClearFilters,
  onRetry,
  onBook,
}) {
  const hasActiveFilters =
    search ||
    selectedCategory !== "All" ||
    startDate ||
    endDate ||
    minPrice !== "" ||
    maxPrice !== "";

  return (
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
            <h2>
              Find your kind of event<span>.</span>
            </h2>
            <p>Good plans are just a few clicks away.</p>
          </div>

          <span className="event-count">
            {filteredEvents.length}{" "}
            {filteredEvents.length === 1 ? "event" : "events"}
          </span>
        </div>

        {/* Search by event name or venue */}
        <div className="search-panel">
          <span className="search-icon">⌕</span>

          <input
            type="search"
            placeholder="Search events, venues or experiences..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />

          {search && (
            <button
              className="clear-search"
              onClick={() => onSearchChange("")}
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter by event category */}
        <div className="category-list">
          {categories.map((category) => (
            <button
              key={category}
              className={
                selectedCategory === category
                  ? "category-chip selected"
                  : "category-chip"
              }
              onClick={() => onCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Filter by date and ticket price */}
        <div className="advanced-filters">
          <div className="filter-heading">
            <h3>More filters</h3>

            {hasActiveFilters && (
              <button
                className="clear-search"
                onClick={onClearFilters}
              >
                Clear all filters
              </button>
            )}
          </div>

          <div className="filter-fields">
            <div className="filter-field">
              <label htmlFor="start-date">From date</label>
              <input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => onStartDateChange(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="end-date">To date</label>
              <input
                id="end-date"
                type="date"
                min={startDate || undefined}
                value={endDate}
                onChange={(e) => onEndDateChange(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="min-price">Minimum price (₹)</label>
              <input
                id="min-price"
                type="number"
                min="0"
                placeholder="Any"
                value={minPrice}
                onChange={(e) => onMinPriceChange(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="max-price">Maximum price (₹)</label>
              <input
                id="max-price"
                type="number"
                min="0"
                placeholder="Any"
                value={maxPrice}
                onChange={(e) => onMaxPriceChange(e.target.value)}
              />
            </div>
          </div>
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
              onClick={onRetry}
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
                : "Try changing your search or filters to find other events."}
            </p>

            {hasActiveFilters && (
              <button
                className="button button-outline"
                onClick={onClearFilters}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="events-grid">
            {filteredEvents.map((event, index) => (
              <EventCard
                key={event.id}
                event={event}
                index={index}
                onBook={onBook}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default EventsPage;
