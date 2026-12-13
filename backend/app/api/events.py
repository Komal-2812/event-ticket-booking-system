from datetime import datetime, timezone
from decimal import Decimal
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_admin
from app.database.dependencies import get_db
from app.models.event import Event
from app.models.booking import Booking
from app.models.user import User
from app.schemas.event import (
    EventCreate,
    EventUpdate,
    EventResponse,
    AddSeatsRequest,
)

router = APIRouter(
    prefix="/api/events",
    tags=["Events"],
)


@router.post(
    "",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    existing_event = (
        db.query(Event)
        .filter(Event.event_code == event_data.event_code)
        .first()
    )

    if existing_event:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Event code already exists",
        )

    new_event = Event(
        **event_data.model_dump(),
        available_seats=event_data.total_seats,
        created_by=current_admin.id,
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


@router.get(
    "",
    response_model=list[EventResponse],
)
def get_upcoming_events(
    db: Session = Depends(get_db),
):
    current_time = datetime.now(timezone.utc)

    events = (
        db.query(Event)
        .filter(Event.start_date_time > current_time)
        .order_by(Event.start_date_time.asc())
        .all()
    )

    return events


@router.get(
    "/search",
    response_model=list[EventResponse],
)
def search_events(
    search: str | None = None,
    category: str | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    min_price: Decimal | None = None,
    max_price: Decimal | None = None,
    db: Session = Depends(get_db),
):
    current_time = datetime.now(timezone.utc)

    query = (
        db.query(Event)
        .filter(Event.start_date_time > current_time)
    )

    # Search by event name or venue.
    if search and search.strip():
        search_pattern = f"%{search.strip()}%"

        query = query.filter(
            or_(
                Event.name.ilike(search_pattern),
                Event.venue.ilike(search_pattern),
            )
        )

    # Filter by event category.
    if category and category.strip():
        query = query.filter(
            Event.category.ilike(category.strip())
        )

    # Filter events starting on or after the given date.
    if start_date:
        query = query.filter(
            Event.start_date_time >= start_date
        )

    # Filter events starting on or before the given date.
    if end_date:
        query = query.filter(
            Event.start_date_time <= end_date
        )

   # Filter by minimum ticket price.
    if min_price is not None:
        query = query.filter(
            Event.ticket_price >= min_price
        )

    # Filter by maximum ticket price.
    if max_price is not None:
        query = query.filter(
            Event.ticket_price <= max_price
        )

    events = (
        query
        .order_by(Event.start_date_time.asc())
        .all()
    )

    return events


@router.put(
    "/{event_id}",
    response_model=EventResponse,
)
def update_event(
    event_id: UUID,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    update_data = event_data.model_dump(exclude_unset=True)

    # Validate the final event date and time.
    new_start = update_data.get(
        "start_date_time",
        event.start_date_time,
    )
    new_end = update_data.get(
        "end_date_time",
        event.end_date_time,
    )

    if new_end <= new_start:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Event end time must be after start time",
        )

    # Update only the fields provided by the Admin.
    for field, value in update_data.items():
        setattr(event, field, value)

    db.commit()
    db.refresh(event)

    return event

@router.delete(
        "/{event_id}", 
        status_code=status.HTTP_204_NO_CONTENT,
)
def delete_event(
    event_id: UUID,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    # Check whether this event has any booking records
    booking_exists = (
        db.query(Booking)
        .filter(Booking.event_id == event_id)
        .first()
    )

    if booking_exists:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This event cannot be deleted because booking records exist.",        )

    db.delete(event)
    db.commit()

    return None


@router.post(
    "/{event_id}/add-seats",
    response_model=EventResponse,
)
def add_event_seats(
    event_id: UUID,
    seat_data: AddSeatsRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    event.total_seats += seat_data.seats
    event.available_seats += seat_data.seats

    db.commit()
    db.refresh(event)

    return event

@router.post(
    "/{event_id}/remove-seats",
    response_model=EventResponse,
)

def remove_event_seats(
    event_id: UUID,
    seat_data: AddSeatsRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    if seat_data.seats > event.available_seats:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot remove more seats than are currently available.",
        )

    event.total_seats -= seat_data.seats
    event.available_seats -= seat_data.seats

    db.commit()
    db.refresh(event)

    return event