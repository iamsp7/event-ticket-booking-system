
from uuid import UUID
from decimal import Decimal

from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    AwareDatetime
)


class EventCreate(BaseModel):

    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    event_code: str = Field(
        min_length=1, max_length=50
    )

    name: str = Field(
        min_length=1, max_length=150
    )

    venue: str = Field(
        min_length=1, max_length=200
    )

    category: str = Field(
        min_length=1, max_length=50
    )

    event_datetime: AwareDatetime

    ticket_price: Decimal = Field(
        ge=0,
        max_digits=12,
        decimal_places=2
    )

    seats_available: int = Field(
        ge=0,
        le=2147483647,
        strict=True
    )


class EventUpdate(EventCreate):
    pass


class EventResponse(EventCreate):
    id: UUID

    model_config = ConfigDict(
        from_attributes=True
    )