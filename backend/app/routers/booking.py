from fastapi import APIRouter, Depends

from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.user import User
from app.dependencies.auth import get_current_user
from app.schemas.booking import BookingResponse
from app.services.booking_service import BookingService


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