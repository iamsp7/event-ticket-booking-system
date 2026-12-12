
from uuid import UUID
from decimal import Decimal
from pydantic import model_validator
from pydantic import (
    BaseModel,
    Field,
    ConfigDict,
    AwareDatetime
)
from datetime import date

from datetime import datetime
class EventCreate(BaseModel):

    model_config = ConfigDict(
    extra="forbid",
    str_strip_whitespace=True,
    json_schema_extra={
        "examples": [
            {
                "event_code": "EVT001",
                "name": "Music Festival",
                "venue": "Pune",
                "category": "Music",
                "event_datetime": "2026-12-25T18:00:00+05:30",
                "ticket_price": "499.00",
                "seats_available": 100
            }
        ]
    }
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


# class EventResponse(EventCreate):
#     id: UUID

#     model_config = ConfigDict(
#         from_attributes=True
#     )


class EventResponse(BaseModel):

    id: UUID
    event_code: str
    name: str
    category: str
    venue: str
    event_datetime: datetime
    ticket_price: Decimal
    seats_available: int

    model_config = ConfigDict(from_attributes=True)

class AddSeatsRequest(BaseModel):

    model_config = ConfigDict(
        extra="forbid"
    )

    seats: int = Field(
        gt=0,
        le=2147483647,
        strict=True
    )
class EventSearch(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid"
    )

    name: str | None = Field(
        default=None, max_length=150
    )

    venue: str | None = Field(
        default=None, max_length=200
    )

    category: str | None = Field(
        default=None, max_length=50
    )

    start_date: date | None = None
    end_date: date | None = None

    min_price: Decimal | None = Field(
        default=None, ge=0
    )

    max_price: Decimal | None = Field(
        default=None, ge=0
    )

    @model_validator(mode="after")
    def validate_ranges(self):

        if (
            self.min_price is not None
            and self.max_price is not None
            and self.min_price > self.max_price
        ):
            raise ValueError(
                "Minimum price cannot exceed maximum price"
            )

        if (
            self.start_date is not None
            and self.end_date is not None
            and self.start_date > self.end_date
        ):
            raise ValueError(
                "Start date cannot be after end date"
            )

        return self