from datetime import datetime, timedelta, timezone
from decimal import Decimal
from uuid import uuid4

def test_customer_can_book_tickets(client, customer_token, admin_token):
    # Arrange: Create an event as admin
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "MUSIC001",
            "name": "Music Concert",
            "description": "Live music event",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 100,
            "available_seats": 100,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    event_id = event_response.json()["id"]

    # Act: Customer books 2 tickets
    booking_response = client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 2},
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    # Assert: Booking is confirmed
    assert booking_response.status_code == 201
    assert booking_response.json()["ticket_count"] == 2
    assert booking_response.json()["total_price"] == "1000.00"
    assert booking_response.json()["status"] == "confirmed"

    # Assert: Available seats decrease
    updated_event = client.get("/api/events").json()[0]
    assert updated_event["available_seats"] == 98

def test_customer_cannot_book_more_tickets_than_available(
    client, customer_token, admin_token
):
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "LIMIT001",
            "name": "Limited Event",
            "description": "Limited seats",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 5,
            "available_seats": 5,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    event_id = event_response.json()["id"]

    booking_response = client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 6},
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    assert booking_response.status_code == 400

    # Verify that rejected booking does not change available seats.
    events = client.get("/api/events").json()
    event = next(item for item in events if item["id"] == event_id)

    assert event["available_seats"] == 5


def test_customer_cannot_book_zero_tickets(
    client, customer_token, admin_token
):
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "ZERO001",
            "name": "Zero Test Event",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 10,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    event_id = event_response.json()["id"]

    response = client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 0},
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    assert response.status_code == 422


def test_customer_cannot_book_negative_tickets(
    client, customer_token, admin_token
):
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "NEG001",
            "name": "Negative Test Event",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 10,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    event_id = event_response.json()["id"]

    response = client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": -2},
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    assert response.status_code == 422


def test_unauthenticated_user_cannot_book_tickets(
    client, admin_token
):
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "AUTH001",
            "name": "Authentication Test Event",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 10,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    event_id = event_response.json()["id"]

    response = client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 2},
    )

    assert response.status_code == 401


def test_customer_cannot_book_past_event(
    client, customer_token, admin_token
):
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "PAST001",
            "name": "Past Event",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) - timedelta(days=2)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) - timedelta(days=2)
                + timedelta(hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 10,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    event_id = event_response.json()["id"]

    response = client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 2},
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Cannot book tickets for an event that has already started"
    )

def test_customer_cannot_book_nonexistent_event(
    client, customer_token
):
    response = client.post(
        f"/api/events/{uuid4()}/book",
        json={"ticket_count": 2},
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"


def test_customer_can_view_own_bookings(
    client, customer_token, admin_token
):
    # Create an event.
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "MYBOOK001",
            "name": "My Booking Event",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 20,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    event_id = event_response.json()["id"]

    # Book two tickets.
    client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 2},
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    # View my bookings.
    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["ticket_count"] == 2
    assert response.json()[0]["total_price"] == "1000.00"
    assert response.json()[0]["status"] == "confirmed"


def test_customer_cannot_view_other_users_bookings(
    client, customer_token, admin_token
):
    # Create an event.
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "PRIVATE001",
            "name": "Private Booking Test",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 20,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    event_id = event_response.json()["id"]

    # Customer books one ticket.
    client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 1},
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    # Admin books two tickets (a different user).
    client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 2},
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    # Customer should see only their own booking.
    response = client.get(
        "/api/bookings/me",
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["ticket_count"] == 1


def test_customer_can_cancel_own_booking(
    client, customer_token, admin_token
):
    # Create an event.
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "CANCEL001",
            "name": "Cancellation Test Event",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 20,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    event_id = event_response.json()["id"]

    # Book two tickets.
    booking_response = client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 2},
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    booking_id = booking_response.json()["id"]

    # Cancel the booking.
    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"

    # Verify the two seats are returned.
    updated_event = client.get("/api/events").json()[0]
    assert updated_event["available_seats"] == 20

def test_customer_cannot_cancel_another_users_booking(
    client, customer_token, admin_token
):
    # Create an event.
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "CANCEL002",
            "name": "Ownership Cancellation Test",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 20,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    event_id = event_response.json()["id"]

    # Admin books tickets (admin is the booking owner here).
    booking_response = client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 2},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    booking_id = booking_response.json()["id"]

    # Customer tries to cancel the admin's booking.
    response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "You can only cancel your own bookings"

    # Verify seats have not been returned.
    updated_event = client.get("/api/events").json()[0]
    assert updated_event["available_seats"] == 18

def test_customer_cannot_cancel_booking_twice(
    client, customer_token, admin_token
):
    # Create an event.
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "CANCEL003",
            "name": "Duplicate Cancellation Test",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 20,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    event_id = event_response.json()["id"]

    # Book two tickets.
    booking_response = client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 2},
        headers={"Authorization": f"Bearer {customer_token}"},
    )
    booking_id = booking_response.json()["id"]

    # First cancellation should succeed.
    first_response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {customer_token}"},
    )
    assert first_response.status_code == 200

    # Second cancellation should be rejected.
    second_response = client.post(
        f"/api/bookings/{booking_id}/cancel",
        headers={"Authorization": f"Bearer {customer_token}"},
    )
    assert second_response.status_code == 409
    assert second_response.json()["detail"] == "Booking is already cancelled"

    # Seats should be returned only once.
    updated_event = client.get("/api/events").json()[0]
    assert updated_event["available_seats"] == 20

def test_customer_cannot_cancel_booking_after_event_starts(
    client, customer_token, admin_token
):
    # Create an event that starts tomorrow.
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "CANCEL004",
            "name": "Started Event Cancellation Test",
            "category": "Music",
            "venue": "Ahmedabad",
            "start_date_time": (
                datetime.now(timezone.utc) - timedelta(hours=1)
            ).isoformat(),
            "end_date_time": (
                datetime.now(timezone.utc) + timedelta(hours=2)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 20,
        },
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    event_id = event_response.json()["id"]

    # Book two tickets.
    booking_response = client.post(
        f"/api/events/{event_id}/book",
        json={"ticket_count": 2},
        headers={"Authorization": f"Bearer {customer_token}"},
    )