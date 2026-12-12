
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class BookingCreate(BaseModel):
    ticket_count: int = Field(ge=1)


class BookingResponse(BaseModel):
    id: UUID
    user_id: UUID
    event_id: UUID
    ticket_count: int
    total_price: Decimal
    booking_time: datetime
    status: str

    model_config = ConfigDict(from_attributes=True)
