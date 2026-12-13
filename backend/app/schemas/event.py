from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator


class EventCreate(BaseModel):
    event_code: str = Field(min_length=1, max_length=50)
    name: str = Field(min_length=1, max_length=200)
    description: str | None = None
    category: str = Field(min_length=1, max_length=50)
    venue: str = Field(min_length=1, max_length=200)

    start_date_time: datetime
    end_date_time: datetime

    ticket_price: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    total_seats: int = Field(ge=0)

    @model_validator(mode="after")
    def validate_event_dates(self):
        if self.end_date_time <= self.start_date_time:
            raise ValueError("Event end time must be after start time")

        return self

class EventUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    category: str | None = Field(default=None, min_length=1, max_length=50)
    venue: str | None = Field(default=None, min_length=1, max_length=200)
    start_date_time: datetime | None = None
    end_date_time: datetime | None = None
    ticket_price: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=10,
        decimal_places=2,
    )
    total_seats: int | None = Field(default=None, ge=0)

    @model_validator(mode="after")
    def validate_event_dates(self):
        if (
            self.start_date_time is not None
            and self.end_date_time is not None
            and self.end_date_time <= self.start_date_time
        ):
            raise ValueError("Event end time must be after start time")

        return self

class EventResponse(BaseModel):
    id: UUID
    event_code: str
    name: str
    description: str | None
    category: str
    venue: str
    start_date_time: datetime
    end_date_time: datetime
    ticket_price: Decimal
    total_seats: int
    available_seats: int
    created_by: UUID

    model_config = ConfigDict(from_attributes=True)

class AddSeatsRequest(BaseModel):
    seats: int = Field(ge=1)