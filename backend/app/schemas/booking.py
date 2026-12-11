from uuid import UUID
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, ConfigDict

from app.models.booking import BookingStatus


class BookingCreate(BaseModel):

    model_config = ConfigDict(extra="forbid")

    tickets: int = Field(
        ge=1,
        le=2147483647,
        strict=True
    )


class BookingResponse(BaseModel):

    id: UUID
    user_id: UUID
    event_id: UUID
    tickets: int
    total_price: Decimal
    booked_at: datetime
    status: BookingStatus

    model_config = ConfigDict(
        from_attributes=True
    )