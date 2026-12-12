from uuid import UUID
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.booking import Booking, BookingStatus

from app.schemas.booking import BookingCreate

from app.repositories.event_repository import EventRepository
from app.repositories.booking_repository import BookingRepository

# from app.services.event_service import EventNotFoundError

from app.services.event_service import (
    EventNotFoundError,
    SeatLimitError
)

class InsufficientSeatsError(Exception):
    pass


class EventStartedError(Exception):
    pass

class BookingNotFoundError(Exception):
    pass


class BookingOwnershipError(Exception):
    pass


class BookingAlreadyCancelledError(Exception):
    pass
class BookingService:

    def __init__(self, db: Session):

        self.db = db
        self.event_repository = EventRepository(db)
        self.booking_repository = BookingRepository(db)

    def book_event(
        self,
        event_id: UUID,
        user_id: UUID,
        data: BookingCreate
    ):

        try:
            event = self.event_repository.get_by_id_for_update(
                event_id
            )

            if event is None:
                raise EventNotFoundError("Event not found")

            if event.event_datetime <= datetime.now(timezone.utc):
                raise EventStartedError(
                    "Cannot book an event that has already started"
                )

            if data.tickets > event.seats_available:
                raise InsufficientSeatsError(
                    "Not enough seats available"
                )

            total_price = event.ticket_price * data.tickets

            event.seats_available -= data.tickets

            booking = Booking(
                user_id=user_id,
                event_id=event_id,
                tickets=data.tickets,
                total_price=total_price,
                status=BookingStatus.CONFIRMED
            )

            self.booking_repository.create(booking)

            self.db.commit()

        except Exception:
            self.db.rollback()
            raise

        self.db.refresh(booking)

        return booking

    def get_my_bookings(self, user_id: UUID):

        return self.booking_repository.get_by_user(user_id)
    
    def cancel_booking(
        self,
        booking_id: UUID,
        user_id: UUID
    ):

        try:
            booking = (
                self.booking_repository.get_by_id_for_update(
                    booking_id
                )
            )

            if booking is None:
                raise BookingNotFoundError(
                    "Booking not found"
                )

            if booking.user_id != user_id:
                raise BookingOwnershipError(
                    "You can only cancel your own bookings"
                )

            if booking.status == BookingStatus.CANCELLED:
                raise BookingAlreadyCancelledError(
                    "Booking is already cancelled"
                )

            event = (
                self.event_repository.get_by_id_for_update(
                    booking.event_id
                )
            )

            if event is None:
                raise EventNotFoundError(
                    "Event not found"
                )

            if event.event_datetime <= datetime.now(timezone.utc):
                raise EventStartedError(
                    "Cannot cancel a booking after the event starts"
                )

            if event.seats_available + booking.tickets > 2147483647:
                raise SeatLimitError(
                    "Available seats exceed the maximum limit"
                )

            event.seats_available += booking.tickets

            booking.status = BookingStatus.CANCELLED

            self.db.commit()

        except Exception:
            self.db.rollback()
            raise

        self.db.refresh(booking)

        return booking