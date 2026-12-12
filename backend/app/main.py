from fastapi import FastAPI
from app.api.auth import router as auth_router
from app.api.events import router as events_router
from app.api.bookings import router as bookings_router

app = FastAPI(
    title="Event Ticket Booking System",
    description="API for managing events and ticket bookings.",
    version="1.0.0",
)

app.include_router(auth_router)
app.include_router(events_router)
app.include_router(bookings_router)

@app.get("/api/health")
def health_check():
    return{
        "status": "healthy",
        "message": "Event Ticket Booking API is running",
    }