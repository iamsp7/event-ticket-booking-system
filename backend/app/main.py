from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers.auth import router as auth_router
from app.routers.event import router as event_router

from app.routers.booking import router as booking_router
app = FastAPI(
    title="Event Ticket Booking System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(event_router)
app.include_router(booking_router)

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}

