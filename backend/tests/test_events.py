
from datetime import datetime, timedelta, timezone


def test_admin_can_create_event(client, admin_token):
    start_time = datetime.now(timezone.utc) + timedelta(days=10)
    end_time = start_time + timedelta(hours=3)

    event_data = {
        "event_code": "EVT001",
        "name": "Python Developer Conference",
        "description": "A technology conference",
        "category": "Technology",
        "venue": "Ahmedabad Convention Centre",
        "start_date_time": start_time.isoformat(),
        "end_date_time": end_time.isoformat(),
        "ticket_price": "499.00",
        "total_seats": 100,
    }

    response = client.post(
        "/api/events",
        json=event_data,
        headers={
            "Authorization": f"Bearer {admin_token}"
        },
    )

    assert response.status_code == 201

    response_data = response.json()

    assert response_data["event_code"] == "EVT001"
    assert response_data["name"] == "Python Developer Conference"
    assert response_data["available_seats"] == 100
    assert response_data["total_seats"] == 100
    assert response_data["ticket_price"] == "499.00"


def test_customer_cannot_create_event(client, customer_token):
    response = client.post(
        "/api/events",
        json={},
        headers={
            "Authorization": f"Bearer {customer_token}"
        },
    )

    assert response.status_code == 403


def test_unauthenticated_user_cannot_create_event(client):
    response = client.post(
        "/api/events",
        json={},
    )

    assert response.status_code == 401


def test_event_with_invalid_ticket_price_is_rejected(
    client,
    admin_token,
):
    event_data = {
        "event_code": "EVT002",
        "name": "Python Conference",
        "category": "Technology",
        "venue": "Ahmedabad",
        "start_date_time": "2027-01-10T10:00:00+00:00",
        "end_date_time": "2027-01-10T13:00:00+00:00",
        "ticket_price": "-100",
        "total_seats": 100,
    }

    response = client.post(
        "/api/events",
        json=event_data,
        headers={
            "Authorization": f"Bearer {admin_token}"
        },
    )

    assert response.status_code == 422


def test_admin_cannot_create_event_with_duplicate_event_code(
    client,
    admin_token,
):
    start_time = datetime.now(timezone.utc) + timedelta(days=15)

    event_data = {
        "event_code": "EVT003",
        "name": "Python Conference",
        "category": "Technology",
        "venue": "Ahmedabad",
        "start_date_time": start_time.isoformat(),
        "end_date_time": (
            start_time + timedelta(hours=3)
        ).isoformat(),
        "ticket_price": "499.00",
        "total_seats": 100,
    }

    headers = {
        "Authorization": f"Bearer {admin_token}"
    }

    first_response = client.post(
        "/api/events",
        json=event_data,
        headers=headers,
    )

    assert first_response.status_code == 201

    second_response = client.post(
        "/api/events",
        json=event_data,
        headers=headers,
    )

    assert second_response.status_code == 409


def test_anyone_can_view_upcoming_events(client):
    response = client.get("/api/events")

    assert response.status_code == 200


def test_upcoming_events_are_sorted_by_start_time(
    client,
    admin_token,
):
    headers = {"Authorization": f"Bearer {admin_token}"}
    base_time = datetime.now(timezone.utc)

    events = [
        {
            "event_code": "EVT010",
            "name": "Later Conference",
            "category": "Technology",
            "venue": "Ahmedabad",
            "start_date_time": (
                base_time + timedelta(days=20)
            ).isoformat(),
            "end_date_time": (
                base_time + timedelta(days=20, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 100,
        },
        {
            "event_code": "EVT011",
            "name": "Earlier Conference",
            "category": "Technology",
            "venue": "Rajkot",
            "start_date_time": (
                base_time + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                base_time + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "300.00",
            "total_seats": 50,
        },
    ]

    for event in events:
        response = client.post(
            "/api/events",
            json=event,
            headers=headers,
        )
        assert response.status_code == 201

    response = client.get("/api/events")

    assert response.status_code == 200

    event_names = [
        event["name"] for event in response.json()
    ]

    assert event_names == [
        "Earlier Conference",
        "Later Conference",
    ]



def test_search_events_by_name(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    start_time = datetime.now(timezone.utc) + timedelta(days=10)

    events_to_create = [
        {
            "event_code": "EVT020",
            "name": "Python Developer Conference",
            "category": "Technology",
            "venue": "Ahmedabad Convention Centre",
            "start_date_time": start_time.isoformat(),
            "end_date_time": (
                start_time + timedelta(hours=3)
            ).isoformat(),
            "ticket_price": "499.00",
            "total_seats": 100,
        },
        {
            "event_code": "EVT022",
            "name": "Java Developer Meetup",
            "category": "Technology",
            "venue": "Rajkot Convention Centre",
            "start_date_time": start_time.isoformat(),
            "end_date_time": (
                start_time + timedelta(hours=3)
            ).isoformat(),
            "ticket_price": "299.00",
            "total_seats": 50,
        },
    ]

    for event in events_to_create:
        response = client.post(
            "/api/events",
            json=event,
            headers=headers,
        )
        assert response.status_code == 201

    response = client.get(
        "/api/events/search",
        params={"search": "Python"},
    )

    assert response.status_code == 200

    events = response.json()

    assert len(events) == 1
    assert events[0]["name"] == "Python Developer Conference"


def test_search_events_by_venue(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    start_time = datetime.now(timezone.utc) + timedelta(days=10)

    events_to_create = [
        {
            "event_code": "EVT021",
            "name": "Technology Meetup",
            "category": "Technology",
            "venue": "Ahmedabad Convention Centre",
            "start_date_time": start_time.isoformat(),
            "end_date_time": (
                start_time + timedelta(hours=3)
            ).isoformat(),
            "ticket_price": "299.00",
            "total_seats": 50,
        },
        {
            "event_code": "EVT023",
            "name": "Music Festival",
            "category": "Music",
            "venue": "Rajkot Convention Centre",
            "start_date_time": start_time.isoformat(),
            "end_date_time": (
                start_time + timedelta(hours=3)
            ).isoformat(),
            "ticket_price": "599.00",
            "total_seats": 200,
        },
    ]

    for event in events_to_create:
        response = client.post(
            "/api/events",
            json=event,
            headers=headers,
        )
        assert response.status_code == 201

    response = client.get(
        "/api/events/search",
        params={"search": "Ahmedabad"},
    )

    assert response.status_code == 200

    events = response.json()

    assert len(events) == 1
    assert events[0]["venue"] == "Ahmedabad Convention Centre"

def test_search_events_by_category(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}
    start_time = datetime.now(timezone.utc) + timedelta(days=10)

    events_to_create = [
        {
            "event_code": "EVT030",
            "name": "Python Conference",
            "category": "Technology",
            "venue": "Ahmedabad",
            "start_date_time": start_time.isoformat(),
            "end_date_time": (
                start_time + timedelta(hours=3)
            ).isoformat(),
            "ticket_price": "499.00",
            "total_seats": 100,
        },
        {
            "event_code": "EVT031",
            "name": "Music Festival",
            "category": "Music",
            "venue": "Rajkot",
            "start_date_time": start_time.isoformat(),
            "end_date_time": (
                start_time + timedelta(hours=3)
            ).isoformat(),
            "ticket_price": "599.00",
            "total_seats": 200,
        },
    ]

    for event in events_to_create:
        response = client.post(
            "/api/events",
            json=event,
            headers=headers,
        )
        assert response.status_code == 201

    response = client.get(
        "/api/events/search",
        params={"category": "Technology"},
    )

    assert response.status_code == 200

    events = response.json()

    assert len(events) == 1
    assert events[0]["category"] == "Technology"


def test_search_events_by_date_range(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}

    base_time = datetime.now(timezone.utc)

    events_to_create = [
        {
            "event_code": "EVT040",
            "name": "Early Conference",
            "category": "Technology",
            "venue": "Ahmedabad",
            "start_date_time": (
                base_time + timedelta(days=10)
            ).isoformat(),
            "end_date_time": (
                base_time + timedelta(days=10, hours=3)
            ).isoformat(),
            "ticket_price": "300.00",
            "total_seats": 100,
        },
        {
            "event_code": "EVT041",
            "name": "Middle Conference",
            "category": "Technology",
            "venue": "Rajkot",
            "start_date_time": (
                base_time + timedelta(days=20)
            ).isoformat(),
            "end_date_time": (
                base_time + timedelta(days=20, hours=3)
            ).isoformat(),
            "ticket_price": "400.00",
            "total_seats": 100,
        },
        {
            "event_code": "EVT042",
            "name": "Late Conference",
            "category": "Technology",
            "venue": "Surat",
            "start_date_time": (
                base_time + timedelta(days=30)
            ).isoformat(),
            "end_date_time": (
                base_time + timedelta(days=30, hours=3)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 100,
        },
    ]

    for event in events_to_create:
        response = client.post(
            "/api/events",
            json=event,
            headers=headers,
        )
        assert response.status_code == 201

    response = client.get(
        "/api/events/search",
        params={
            "start_date": (
                base_time + timedelta(days=15)
            ).isoformat(),
            "end_date": (
                base_time + timedelta(days=25)
            ).isoformat(),
        },
    )

    assert response.status_code == 200

    events = response.json()

    assert len(events) == 1
    assert events[0]["name"] == "Middle Conference"



def test_search_events_by_price_range(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}

    event_date = datetime.now(timezone.utc) + timedelta(days=20)

    events_to_create = [
        {
            "event_code": "PRICE001",
            "name": "Low Price Event",
            "category": "Technology",
            "venue": "Venue A",
            "start_date_time": event_date.isoformat(),
            "end_date_time": (
                event_date + timedelta(hours=2)
            ).isoformat(),
            "ticket_price": "300.00",
            "total_seats": 100,
        },
        {
            "event_code": "PRICE002",
            "name": "Mid Price Event",
            "category": "Technology",
            "venue": "Venue B",
            "start_date_time": event_date.isoformat(),
            "end_date_time": (
                event_date + timedelta(hours=2)
            ).isoformat(),
            "ticket_price": "400.00",
            "total_seats": 100,
        },
        {
            "event_code": "PRICE003",
            "name": "High Price Event",
            "category": "Technology",
            "venue": "Venue C",
            "start_date_time": event_date.isoformat(),
            "end_date_time": (
                event_date + timedelta(hours=2)
            ).isoformat(),
            "ticket_price": "500.00",
            "total_seats": 100,
        },
    ]

    for event in events_to_create:
        response = client.post(
            "/api/events",
            json=event,
            headers=headers,
        )
        assert response.status_code == 201

    response = client.get(
        "/api/events/search",
        params={
            "min_price": 350,
            "max_price": 450,
        },
    )

    assert response.status_code == 200

    events = response.json()

    assert len(events) == 1
    assert events[0]["event_code"] == "PRICE002"


def test_admin_can_update_event(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}

    start_time = datetime.now(timezone.utc) + timedelta(days=20)

    event_data = {
        "event_code": "UPDATE001",
        "name": "Python Conference",
        "category": "Technology",
        "venue": "Ahmedabad",
        "start_date_time": start_time.isoformat(),
        "end_date_time": (
            start_time + timedelta(hours=3)
        ).isoformat(),
        "ticket_price": "300.00",
        "total_seats": 100,
    }

    # First, create an event.
    create_response = client.post(
        "/api/events",
        json=event_data,
        headers=headers,
    )

    assert create_response.status_code == 201

    event_id = create_response.json()["id"]

    # Then, update the event.
    update_data = {
        "name": "Advanced Python Conference",
        "venue": "Rajkot Convention Centre",
        "ticket_price": "500.00",
    }

    response = client.put(
        f"/api/events/{event_id}",
        json=update_data,
        headers=headers,
    )

    assert response.status_code == 200

    updated_event = response.json()

    assert updated_event["id"] == event_id
    assert updated_event["name"] == "Advanced Python Conference"
    assert updated_event["venue"] == "Rajkot Convention Centre"
    assert updated_event["ticket_price"] == "500.00"


def test_customer_cannot_update_event(client, admin_token, customer_token):
    headers = {"Authorization": f"Bearer {admin_token}"}

    start_time = datetime.now(timezone.utc) + timedelta(days=20)

    event_data = {
        "event_code": "UPDATE002",
        "name": "Python Conference",
        "category": "Technology",
        "venue": "Ahmedabad",
        "start_date_time": start_time.isoformat(),
        "end_date_time": (
            start_time + timedelta(hours=3)
        ).isoformat(),
        "ticket_price": "300.00",
        "total_seats": 100,
    }

    create_response = client.post(
        "/api/events",
        json=event_data,
        headers=headers,
    )

    event_id = create_response.json()["id"]

    response = client.put(
        f"/api/events/{event_id}",
        json={"name": "Updated Conference"},
        headers={
            "Authorization": f"Bearer {customer_token}"
        },
    )

    assert response.status_code == 403


def test_unauthenticated_user_cannot_update_event(client):
    response = client.put(
        "/api/events/00000000-0000-0000-0000-000000000001",
        json={"name": "Updated Conference"},
    )

    assert response.status_code == 401


def test_admin_cannot_update_nonexistent_event(client, admin_token):
    response = client.put(
        "/api/events/00000000-0000-0000-0000-000000000001",
        json={"name": "Updated Conference"},
        headers={
            "Authorization": f"Bearer {admin_token}"
        },
    )

    assert response.status_code == 404


def test_admin_can_delete_event(client, admin_token):
    headers = {"Authorization": f"Bearer {admin_token}"}

    start_time = datetime.now(timezone.utc) + timedelta(days=20)

    event_data = {
        "event_code": "DELETE001",
        "name": "Python Conference",
        "category": "Technology",
        "venue": "Ahmedabad",
        "start_date_time": start_time.isoformat(),
        "end_date_time": (
            start_time + timedelta(hours=3)
        ).isoformat(),
        "ticket_price": "300.00",
        "total_seats": 100,
    }

    create_response = client.post(
        "/api/events",
        json=event_data,
        headers=headers,
    )

    assert create_response.status_code == 201

    event_id = create_response.json()["id"]

    response = client.delete(
        f"/api/events/{event_id}",
        headers=headers,
    )

    assert response.status_code == 204

def test_admin_can_add_seats_to_event(client, admin_token):
    # Create an event with 20 seats.
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "ADDSEATS001",
            "name": "Seat Addition Test",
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

    # Admin adds 5 seats.
    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 5},
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 200

    # Verify both total and available seats increased.
    updated_event = client.get("/api/events").json()[0]

    assert updated_event["total_seats"] == 25
    assert updated_event["available_seats"] == 25

def test_customer_cannot_add_seats_to_event(
    client, admin_token, customer_token
):
    # Admin creates an event.
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "ADDSEATS002",
            "name": "Customer Access Test",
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

    # Customer attempts to add seats.
    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 5},
        headers={"Authorization": f"Bearer {customer_token}"},
    )

    assert response.status_code == 403

    # Verify seat counts remain unchanged.
    updated_event = client.get("/api/events").json()[0]
    assert updated_event["total_seats"] == 20
    assert updated_event["available_seats"] == 20

def test_admin_cannot_add_zero_seats(client, admin_token):
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "ADDSEATS003",
            "name": "Invalid Seats Test",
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

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": 0},
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 422

def test_admin_cannot_add_negative_seats(client, admin_token):
    event_response = client.post(
        "/api/events",
        json={
            "event_code": "ADDSEATS004",
            "name": "Negative Seats Test",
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

    response = client.post(
        f"/api/events/{event_id}/add-seats",
        json={"seats": -5},
        headers={"Authorization": f"Bearer {admin_token}"},
    )

    assert response.status_code == 422

