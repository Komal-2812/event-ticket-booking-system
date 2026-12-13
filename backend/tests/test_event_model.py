
from app.models.event import Event


def test_event_model_uses_events_table():
    assert Event.__tablename__ == "events"


def test_event_model_has_required_columns():
    expected_columns = {
        "id",
        "event_code",
        "name",
        "description",
        "category",
        "venue",
        "start_date_time",
        "end_date_time",
        "ticket_price",
        "total_seats",
        "available_seats",
        "created_by",
    }

    actual_columns = set(Event.__table__.columns.keys())

    assert expected_columns.issubset(actual_columns)


def test_event_code_is_unique():
    event_code_column = Event.__table__.columns["event_code"]

    assert event_code_column.unique is True
