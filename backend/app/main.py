from fastapi import FastAPI
from app.api.auth import router as auth_router

app = FastAPI(
    title="Event Ticket Booking System",
    description="API for managing events and ticket bookings.",
    version="1.0.0",
)

app.include_router(auth_router)

@app.get("/api/health")
def health_check():
    return{
        "status": "healthy",
        "message": "Event Ticket Booking API is running",
    }