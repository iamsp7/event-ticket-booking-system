from datetime import datetime, timedelta, timezone
from decimal import Decimal

import pytest

from sqlalchemy import select

from app.models.event import Event
from app.models.booking import Booking, BookingStatus


@pytest.fixture
def bookable_event(db_session):

    event = Event(
        event_code="BOOK001",
        name="Music Festival",
        venue="Pune",
        category="Concert",
        event_datetime=(
            datetime.now(timezone.utc)
            + timedelta(days=10)
        ),
        ticket_price=Decimal("500.00"),
        seats_available=100
    )

    db_session.add(event)
    db_session.commit()
    db_session.refresh(event)

    return event


def test_successful_booking(
    client, user_headers, bookable_event, db_session
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 2},
        headers=user_headers
    )

    assert response.status_code == 201

    data = response.json()

    assert data["tickets"] == 2
    assert Decimal(data["total_price"]) == Decimal("1000.00")
    assert data["status"] == "CONFIRMED"

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 98


def test_booking_persisted(
    client, user_headers, normal_user,
    bookable_event, db_session
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 3},
        headers=user_headers
    )

    assert response.status_code == 201

    booking = db_session.scalar(
        select(Booking).where(
            Booking.user_id == normal_user.id
        )
    )

    assert booking is not None
    assert booking.event_id == bookable_event.id
    assert booking.tickets == 3
    assert booking.total_price == Decimal("1500.00")
    assert booking.status == BookingStatus.CONFIRMED
    assert booking.booked_at is not None


def test_booking_all_available_seats(
    client, user_headers, bookable_event, db_session
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 100},
        headers=user_headers
    )

    assert response.status_code == 201

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 0


def test_insufficient_seats(
    client, user_headers, bookable_event, db_session
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 101},
        headers=user_headers
    )

    assert response.status_code == 409

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 100
    assert db_session.scalar(select(Booking)) is None


@pytest.mark.parametrize("tickets", [
    0, -1, 2.5, "2", True
])
def test_invalid_ticket_quantity(
    client, user_headers, bookable_event,
    db_session, tickets
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": tickets},
        headers=user_headers
    )

    assert response.status_code == 422

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 100
    assert db_session.scalar(select(Booking)) is None


def test_cannot_book_sold_out_event(
    client, user_headers, bookable_event, db_session
):
    bookable_event.seats_available = 0
    db_session.commit()

    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 1},
        headers=user_headers
    )

    assert response.status_code == 409
    assert db_session.scalar(select(Booking)) is None


def test_cannot_book_past_event(
    client, user_headers, bookable_event, db_session
):
    bookable_event.event_datetime = (
        datetime.now(timezone.utc)
        - timedelta(days=1)
    )

    db_session.commit()

    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 2},
        headers=user_headers
    )

    assert response.status_code == 409

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 100
    assert db_session.scalar(select(Booking)) is None


def test_book_nonexistent_event(client, user_headers):
    response = client.post(
        "/api/events/00000000-0000-0000-0000-000000000000/book",
        json={"tickets": 2},
        headers=user_headers
    )

    assert response.status_code == 404


def test_booking_requires_authentication(
    client, bookable_event
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 2}
    )

    assert response.status_code == 401


def test_multiple_bookings_reduce_seats(
    client, user_headers, bookable_event, db_session
):
    for quantity in [3, 5]:

        response = client.post(
            f"/api/events/{bookable_event.id}/book",
            json={"tickets": quantity},
            headers=user_headers
        )

        assert response.status_code == 201

    db_session.refresh(bookable_event)

    assert bookable_event.seats_available == 92


def test_booking_price_remains_unchanged(
    client, user_headers, bookable_event, db_session
):
    response = client.post(
        f"/api/events/{bookable_event.id}/book",
        json={"tickets": 2},
        headers=user_headers
    )

    assert response.status_code == 201

    bookable_event.ticket_price = Decimal("900.00")
    db_session.commit()

    booking = db_session.scalar(select(Booking))

    assert booking.total_price == Decimal("1000.00")    