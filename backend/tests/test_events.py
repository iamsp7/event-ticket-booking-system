from datetime import datetime, timedelta, timezone

import pytest

from app.models.event import Event


def event_data():
    return {
        "event_code": "EVT001",
        "name": "Music Festival",
        "venue": "Pune",
        "category": "Concert",
        "event_datetime": (
            datetime.now(timezone.utc)
            + timedelta(days=10)
        ).isoformat(),
        "ticket_price": "500.00",
        "seats_available": 100
    }


@pytest.fixture
def sample_event(db_session):
    event = Event(
        event_code="EVT001",
        name="Music Festival",
        venue="Pune",
        category="Concert",
        event_datetime=(
            datetime.now(timezone.utc)
            + timedelta(days=10)
        ),
        ticket_price=500,
        seats_available=100
    )

    db_session.add(event)
    db_session.commit()
    db_session.refresh(event)

    return event


def test_admin_can_create_event(client, admin_headers):
    response = client.post(
        "/api/events",
        json=event_data(),
        headers=admin_headers
    )

    assert response.status_code == 201

    data = response.json()

    assert data["event_code"] == "EVT001"
    assert data["name"] == "Music Festival"
    assert data["seats_available"] == 100
    assert "id" in data


def test_user_cannot_create_event(client, user_headers):
    response = client.post(
        "/api/events",
        json=event_data(),
        headers=user_headers
    )

    assert response.status_code == 403


def test_unauthenticated_cannot_create_event(client):
    response = client.post(
        "/api/events",
        json=event_data()
    )

    assert response.status_code == 401


def test_duplicate_event_code(
    client, admin_headers, sample_event
):
    response = client.post(
        "/api/events",
        json=event_data(),
        headers=admin_headers
    )

    assert response.status_code == 409


@pytest.mark.parametrize("field,value", [
    ("ticket_price", "-100"),
    ("seats_available", -10),
    ("seats_available", 2.5),
    ("event_code", ""),
    ("name", "")
])
def test_invalid_event(
    client, admin_headers, field, value
):
    data = event_data()
    data[field] = value

    response = client.post(
        "/api/events",
        json=data,
        headers=admin_headers
    )

    assert response.status_code == 422


def test_get_upcoming_events(
    client, user_headers, sample_event
):
    response = client.get(
        "/api/events",
        headers=user_headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["event_code"] == "EVT001"


def test_past_events_not_listed(
    client, user_headers, db_session, sample_event
):
    sample_event.event_datetime = (
        datetime.now(timezone.utc)
        - timedelta(days=1)
    )

    db_session.commit()

    response = client.get(
        "/api/events",
        headers=user_headers
    )

    assert response.status_code == 200
    assert response.json() == []


def test_unauthenticated_cannot_view_events(client):
    response = client.get("/api/events")

    assert response.status_code == 401


def test_admin_can_update_event(
    client, admin_headers, sample_event
):
    data = event_data()
    data["name"] = "Updated Music Festival"

    response = client.put(
        f"/api/events/{sample_event.id}",
        json=data,
        headers=admin_headers
    )

    assert response.status_code == 200
    assert response.json()["name"] == data["name"]


def test_user_cannot_update_event(
    client, user_headers, sample_event
):
    response = client.put(
        f"/api/events/{sample_event.id}",
        json=event_data(),
        headers=user_headers
    )

    assert response.status_code == 403


def test_update_duplicate_event_code(
    client, admin_headers, sample_event
):
    data = event_data()
    data["event_code"] = "EVT002"

    created = client.post(
        "/api/events",
        json=data,
        headers=admin_headers
    )

    assert created.status_code == 201

    data["event_code"] = "EVT001"

    response = client.put(
        f"/api/events/{created.json()['id']}",
        json=data,
        headers=admin_headers
    )

    assert response.status_code == 409


def test_admin_can_delete_event(
    client, admin_headers, sample_event
):
    response = client.delete(
        f"/api/events/{sample_event.id}",
        headers=admin_headers
    )

    assert response.status_code == 204

    response = client.get(
        "/api/events",
        headers=admin_headers
    )

    assert response.json() == []


def test_user_cannot_delete_event(
    client, user_headers, sample_event
):
    response = client.delete(
        f"/api/events/{sample_event.id}",
        headers=user_headers
    )

    assert response.status_code == 403


def test_update_nonexistent_event(client, admin_headers):
    response = client.put(
        "/api/events/00000000-0000-0000-0000-000000000000",
        json=event_data(),
        headers=admin_headers
    )

    assert response.status_code == 404


def test_delete_nonexistent_event(client, admin_headers):
    response = client.delete(
        "/api/events/00000000-0000-0000-0000-000000000000",
        headers=admin_headers
    )

    assert response.status_code == 404