
from app.models.base import Base
from app.models.booking import Booking


def test_booking_table_name():
    assert Booking.__tablename__ == "bookings"


def test_booking_has_required_columns():
    expected_columns = {
        "id",
        "user_id",
        "event_id",
        "ticket_count",
        "total_price",
        "booking_time",
        "status",
    }

    actual_columns = set(Booking.__table__.columns.keys())

    assert expected_columns.issubset(actual_columns)


def test_booking_has_user_and_event_foreign_keys():
    user_foreign_keys = {
        foreign_key.target_fullname
        for foreign_key in Booking.__table__.c.user_id.foreign_keys
    }

    event_foreign_keys = {
        foreign_key.target_fullname
        for foreign_key in Booking.__table__.c.event_id.foreign_keys
    }

    assert "users.id" in user_foreign_keys
    assert "events.id" in event_foreign_keys

