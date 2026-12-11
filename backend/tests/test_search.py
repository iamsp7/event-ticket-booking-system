from datetime import datetime, timedelta, timezone

import pytest

from app.models.event import Event
from zoneinfo import ZoneInfo

@pytest.fixture
def search_events(db_session):

    now = datetime.now(timezone.utc)

    events = [
        Event(
            event_code="SEARCH001",
            name="Music Festival",
            venue="Pune",
            category="Concert",
            event_datetime=now + timedelta(days=10),
            ticket_price=500,
            seats_available=100
        ),
        Event(
            event_code="SEARCH002",
            name="Tech Conference",
            venue="Mumbai",
            category="Conference",
            event_datetime=now + timedelta(days=20),
            ticket_price=1500,
            seats_available=50
        ),
        Event(
            event_code="SEARCH003",
            name="Rock Music Night",
            venue="Pune",
            category="Concert",
            event_datetime=now + timedelta(days=30),
            ticket_price=800,
            seats_available=75
        ),
        Event(
            event_code="SEARCH004",
            name="Past Music Event",
            venue="Pune",
            category="Concert",
            event_datetime=now - timedelta(days=5),
            ticket_price=300,
            seats_available=20
        )
    ]

    db_session.add_all(events)
    db_session.commit()

    return events


def test_search_by_name(
    client, user_headers, search_events
):
    response = client.get(
        "/api/events/search",
        params={"name": "music"},
        headers=user_headers
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2
    assert all(
        "music" in event["name"].lower()
        for event in data
    )


def test_search_by_venue(
    client, user_headers, search_events
):
    response = client.get(
        "/api/events/search",
        params={"venue": "pune"},
        headers=user_headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_search_by_category(
    client, user_headers, search_events
):
    response = client.get(
        "/api/events/search",
        params={"category": "concert"},
        headers=user_headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_search_by_price_range(
    client, user_headers, search_events
):
    response = client.get(
        "/api/events/search",
        params={
            "min_price": 500,
            "max_price": 1000
        },
        headers=user_headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_search_by_date_range(
    client, user_headers, search_events
):
    now = datetime.now(ZoneInfo("Asia/Kolkata"))

    response = client.get(
        "/api/events/search",
        params={
            "start_date": (
                now + timedelta(days=5)
            ).date().isoformat(),
            "end_date": (
                now + timedelta(days=15)
            ).date().isoformat()
        },
        headers=user_headers
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 1
    assert data[0]["event_code"] == "SEARCH001"


def test_search_multiple_filters(
    client, user_headers, search_events
):
    response = client.get(
        "/api/events/search",
        params={
            "venue": "Pune",
            "category": "Concert",
            "max_price": 600
        },
        headers=user_headers
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 1
    assert data[0]["event_code"] == "SEARCH001"


def test_search_no_results(
    client, user_headers, search_events
):
    response = client.get(
        "/api/events/search",
        params={"name": "Nonexistent Event"},
        headers=user_headers
    )

    assert response.status_code == 200
    assert response.json() == []


def test_search_without_filters(
    client, user_headers, search_events
):
    response = client.get(
        "/api/events/search",
        headers=user_headers
    )

    assert response.status_code == 200
    assert len(response.json()) == 3


def test_search_excludes_past_events(
    client, user_headers, search_events
):
    response = client.get(
        "/api/events/search",
        params={"name": "Past Music Event"},
        headers=user_headers
    )

    assert response.status_code == 200
    assert response.json() == []


def test_invalid_price_range(client, user_headers):
    response = client.get(
        "/api/events/search",
        params={
            "min_price": 1000,
            "max_price": 500
        },
        headers=user_headers
    )

    assert response.status_code == 422


def test_negative_price_filter(client, user_headers):
    response = client.get(
        "/api/events/search",
        params={"min_price": -100},
        headers=user_headers
    )

    assert response.status_code == 422


def test_invalid_date_range(client, user_headers):
    now = datetime.now(timezone.utc)

    response = client.get(
        "/api/events/search",
        params={
            "start_date": (
                now + timedelta(days=20)
            ).isoformat(),
            "end_date": (
                now + timedelta(days=10)
            ).isoformat()
        },
        headers=user_headers
    )

    assert response.status_code == 422


def test_search_requires_authentication(client):
    response = client.get("/api/events/search")

    assert response.status_code == 401