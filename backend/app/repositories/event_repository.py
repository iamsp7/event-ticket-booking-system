from uuid import UUID
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.event import Event


class EventRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, event_id: UUID):
        return self.db.get(Event, event_id)

    def get_by_code(self, event_code: str):
        statement = select(Event).where(
            Event.event_code == event_code
        )

        return self.db.scalar(statement)

    def get_upcoming(self):
        statement = (
            select(Event)
            .where(
                Event.event_datetime
                > datetime.now(timezone.utc)
            )
            .order_by(Event.event_datetime.asc())
        )

        return self.db.scalars(statement).all()

    def create(self, event: Event):
        self.db.add(event)
        self.db.flush()

        return event

    def update(self, event: Event, data: dict):
        for key, value in data.items():
            setattr(event, key, value)

        self.db.flush()

        return event

    def delete(self, event: Event):
        self.db.delete(event)
        self.db.flush()