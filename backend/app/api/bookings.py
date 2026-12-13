
from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.database.dependencies import get_db
from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User
from app.schemas.booking import BookingCreate, BookingResponse

def make_aware_utc(value: datetime) -> datetime:
    """Treat a naive database datetime as UTC."""
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)

router = APIRouter(
    prefix="/api",
    tags=["Bookings"],
)


@router.post(
    "/events/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def book_tickets(
    event_id: UUID,
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Find the event.
    event = db.query(Event).filter(Event.id == event_id).first()

    if event is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found",
        )

    # Check that the event has not started.
    current_time = datetime.now(timezone.utc)

    event_start = make_aware_utc(event.start_date_time)

    if event_start <= current_time:
      raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot book tickets for an event that has already started",
        )

    # Check available seats.
    if booking_data.ticket_count > event.available_seats:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Not enough seats available",
        )

    # Calculate the total booking price.
    total_price = event.ticket_price * booking_data.ticket_count

    # Create the booking.
    new_booking = Booking(
        user_id=current_user.id,
        event_id=event.id,
        ticket_count=booking_data.ticket_count,
        total_price=total_price,
        status="confirmed",
    )

    # Reduce available seats.
    event.available_seats -= booking_data.ticket_count

    db.add(new_booking)
    db.commit()
    db.refresh(new_booking)

    return new_booking


@router.get(
    "/bookings/me",
    response_model=list[BookingResponse],
)
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    bookings = (
        db.query(Booking)
        .filter(Booking.user_id == current_user.id)
        .order_by(Booking.booking_time.desc())
        .all()
    )

    return bookings

@router.post(
    "/bookings/{booking_id}/cancel",
    response_model=BookingResponse,
)
def cancel_booking(
    booking_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()

    if booking is None:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    if booking.user_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only cancel your own bookings",
        )

    if booking.status != "confirmed":
        raise HTTPException(
            status_code=409,
            detail="Booking is already cancelled",
        )

    event = db.query(Event).filter(Event.id == booking.event_id).first()

    current_time = datetime.now(timezone.utc)
    event_start = make_aware_utc(event.start_date_time)

    if event_start <= current_time:
        raise HTTPException(
            status_code=400,
            detail="Cannot cancel a booking after the event has started",
        )

    booking.status = "cancelled"
    event.available_seats += booking.ticket_count

    db.commit()
    db.refresh(booking)

    return booking