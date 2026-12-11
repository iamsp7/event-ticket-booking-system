from uuid import UUID
from datetime import datetime, timezone, time, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.event import Event
from app.schemas.event import EventSearch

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
        

    def get_by_id_for_update(self, event_id: UUID):

        statement = (
            select(Event)
            .where(Event.id == event_id)
            .with_for_update()
            .execution_options(populate_existing=True)
        )

        return self.db.scalar(statement)

    def search(self, filters: EventSearch):

        statement = select(Event).where(
            Event.event_datetime > datetime.now(timezone.utc)
        )

        event_timezone = ZoneInfo("Asia/Kolkata")

        if filters.name:
            statement = statement.where(
                Event.name.icontains(
                    filters.name,
                    autoescape=True
                )
            )

        if filters.venue:
            statement = statement.where(
                Event.venue.icontains(
                    filters.venue,
                    autoescape=True
                )
            )

        if filters.category:
            statement = statement.where(
                Event.category.ilike(
                    filters.category.replace("\\", "\\\\")
                    .replace("%", "\\%")
                    .replace("_", "\\_"),
                    escape="\\"
                )
            )

        if filters.start_date is not None:
            start = datetime.combine(
                filters.start_date,
                time.min,
                tzinfo=event_timezone
            )

            statement = statement.where(
                Event.event_datetime >= start
            )

        if filters.end_date is not None:
            end = datetime.combine(
                filters.end_date + timedelta(days=1),
                time.min,
                tzinfo=event_timezone
            )

            statement = statement.where(
                Event.event_datetime < end
            )

        if filters.min_price is not None:
            statement = statement.where(
                Event.ticket_price >= filters.min_price
            )

        if filters.max_price is not None:
            statement = statement.where(
                Event.ticket_price <= filters.max_price
            )

        statement = statement.order_by(
            Event.event_datetime.asc()
        )

        return self.db.scalars(statement).all()