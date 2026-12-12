from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException

from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.dependencies.auth import get_current_user
from app.schemas.booking import BookingResponse

from app.services.booking_service import (
    BookingService,
    BookingNotFoundError,
    BookingOwnershipError,
    BookingAlreadyCancelledError,
    EventStartedError
)

from app.services.event_service import (
    EventNotFoundError,
    SeatLimitError
)


router = APIRouter(
    prefix="/api/bookings",
    tags=["Bookings"]
)


@router.get(
    "/me",
    response_model=list[BookingResponse]
)
def get_my_bookings(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    return BookingService(db).get_my_bookings(
        user.id
    )


@router.post(
    "/{booking_id}/cancel",
    response_model=BookingResponse,
    status_code=200
)
def cancel_booking(
    booking_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):

    try:
        return BookingService(db).cancel_booking(
            booking_id,
            user.id
        )

    except (BookingNotFoundError, EventNotFoundError) as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc)
        ) from exc

    except BookingOwnershipError as exc:
        raise HTTPException(
            status_code=403,
            detail=str(exc)
        ) from exc

    except (
        BookingAlreadyCancelledError,
        EventStartedError,
        SeatLimitError
    ) as exc:
        raise HTTPException(
            status_code=409,
            detail=str(exc)
        ) from exc