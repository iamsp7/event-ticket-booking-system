from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.booking import Booking


class BookingRepository:

    def __init__(self, db: Session):
        self.db = db

    def create(self, booking: Booking):

        self.db.add(booking)
        self.db.flush()

        return booking

    def get_by_id(self, booking_id: UUID):

        return self.db.get(Booking, booking_id)

    def get_by_user(self, user_id: UUID):

        statement = (
            select(Booking)
            .where(Booking.user_id == user_id)
            .order_by(Booking.booked_at.desc())
        )

        return self.db.scalars(statement).all()
    
    def get_by_id_for_update(self, booking_id: UUID):

        statement = (
            select(Booking)
            .where(Booking.id == booking_id)
            .with_for_update()
            .execution_options(populate_existing=True)
        )

        return self.db.scalar(statement)