from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    Response
)

from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User

from app.dependencies.auth import (
    get_current_user,
    require_admin
)

from app.schemas.event import (
    EventCreate,
    EventUpdate,
    EventResponse
)

from app.services.event_service import (
    EventService,
    EventNotFoundError,
    DuplicateEventCodeError
)


router = APIRouter(
    prefix="/api/events",
    tags=["Events"]
)


@router.post(
    "",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED
)
def create_event(
    data: EventCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    try:
        return EventService(db).create_event(data)

    except DuplicateEventCodeError as exc:
        raise HTTPException(
            status_code=409,
            detail=str(exc)
        ) from exc


@router.get(
    "",
    response_model=list[EventResponse]
)
def get_events(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    return EventService(db).get_events()


@router.put(
    "/{event_id}",
    response_model=EventResponse
)
def update_event(
    event_id: UUID,
    data: EventUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    try:
        return EventService(db).update_event(
            event_id, data
        )

    except EventNotFoundError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc)
        ) from exc

    except DuplicateEventCodeError as exc:
        raise HTTPException(
            status_code=409,
            detail=str(exc)
        ) from exc


@router.delete(
    "/{event_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_event(
    event_id: UUID,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    try:
        EventService(db).delete_event(event_id)

        return Response(status_code=204)

    except EventNotFoundError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc)
        ) from exc