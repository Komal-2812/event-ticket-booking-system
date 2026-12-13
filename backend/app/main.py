
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.auth import router as auth_router
from app.api.events import router as events_router
from app.api.bookings import router as bookings_router

app = FastAPI(
    title="Event Ticket Booking System",
    description="API for managing events and ticket bookings.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    aallow_origins=[
    "http://localhost:5173",
    "https://event-ticket-booking-system-ten-hazel.vercel.app",  # no slash at the end 
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(events_router)
app.include_router(bookings_router)


@app.get("/")
def root():
    return {
        "message": "Event Ticket Booking System API",
        "status": "running",
        "docs": "/docs"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "message": "Event Ticket Booking API is running",
    }
