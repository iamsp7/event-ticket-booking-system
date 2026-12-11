from uuid import UUID

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.event import Event
from app.schemas.event import EventCreate, EventUpdate
from app.repositories.event_repository import EventRepository
from app.schemas.event import EventSearch

class EventNotFoundError(Exception):
    pass


class DuplicateEventCodeError(Exception):
    pass

class SeatLimitError(Exception):
    pass

class EventService:

    def __init__(self, db: Session):
        self.db = db
        self.repository = EventRepository(db)

    def create_event(self, data: EventCreate):

        existing = self.repository.get_by_code(
            data.event_code
        )

        if existing:
            raise DuplicateEventCodeError(
                "Event code already exists"
            )

        event = Event(**data.model_dump())

        try:
            self.repository.create(event)
            self.db.commit()

        except IntegrityError as exc:
            self.db.rollback()

            if getattr(exc.orig, "sqlstate", None) == "23505":
                raise DuplicateEventCodeError(
                    "Event code already exists"
                ) from exc

            raise

        self.db.refresh(event)

        return event

    def get_events(self):
        return self.repository.get_upcoming()

    def update_event(
        self,
        event_id: UUID,
        data: EventUpdate
    ):
        event = self.repository.get_by_id(event_id)

        if event is None:
            raise EventNotFoundError("Event not found")

        existing = self.repository.get_by_code(
            data.event_code
        )

        if existing and existing.id != event_id:
            raise DuplicateEventCodeError(
                "Event code already exists"
            )

        try:
            self.repository.update(
                event,
                data.model_dump()
            )

            self.db.commit()

        except IntegrityError as exc:
            self.db.rollback()

            if getattr(exc.orig, "sqlstate", None) == "23505":
                raise DuplicateEventCodeError(
                    "Event code already exists"
                ) from exc

            raise

        self.db.refresh(event)

        return event

    def delete_event(self, event_id: UUID):

        event = self.repository.get_by_id(event_id)

        if event is None:
            raise EventNotFoundError("Event not found")

        self.repository.delete(event)
        self.db.commit()
    
    def search_events(self, filters: EventSearch):

        return self.repository.search(filters)
    
    def add_seats(
        self,
        event_id: UUID,
        seats: int
    ):

        try:
            event = self.repository.get_by_id_for_update(
                event_id
            )

            if event is None:
                raise EventNotFoundError("Event not found")

            if event.seats_available + seats > 2147483647:
                raise SeatLimitError(
                    "Maximum seat limit exceeded"
                )

            event.seats_available += seats

            self.db.commit()

        except Exception:
            self.db.rollback()
            raise

        self.db.refresh(event)

        return event