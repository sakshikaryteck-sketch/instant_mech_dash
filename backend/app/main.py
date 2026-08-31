"""Live operations API for Instant Mechanic.

MongoDB is the system of record in production. The small in-memory repository keeps
local UI development useful when MongoDB is not available.
"""
import asyncio
import os
import random
from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sse_starlette.sse import EventSourceResponse

try:
    from motor.motor_asyncio import AsyncIOMotorClient
except ImportError:  # pragma: no cover - dependency is installed in deployment
    AsyncIOMotorClient = None

STATUSES = ["Pending", "Assigned", "Mechanic On The Way", "Completed", "Cancelled"]
SERVICES = ["Oil & Filter Change", "Brake Inspection", "Battery Replacement", "Full Service", "Tyre Repair"]
MECHANICS = ["Maya Chen", "Ethan Brooks", "Noah Williams", "Sofia Patel", "Liam Garcia", "Ava Thompson"]
CUSTOMERS = ["Olivia Martin", "James Wilson", "Amelia Davis", "Lucas Moore", "Isla Taylor", "Evelyn Anderson"]

class BookingUpdate(BaseModel):
    status: str = Field(pattern="^(Pending|Assigned|Mechanic On The Way|Completed|Cancelled)$")


def make_booking(index: int) -> dict[str, Any]:
    return {"id": f"IM-{4821-index}", "customer": CUSTOMERS[index % len(CUSTOMERS)], "vehicle": ["BMW 3 Series", "Toyota Corolla", "Tesla Model 3", "Ford Focus"][index % 4], "service": SERVICES[index % len(SERVICES)], "mechanic": MECHANICS[index % len(MECHANICS)], "status": STATUSES[index % len(STATUSES)], "amount": [189, 245, 129, 320, 89][index % 5], "date": datetime.now(timezone.utc) - timedelta(days=index % 30), "time": f"{8 + index % 9:02d}:{'30' if index % 2 else '00'}"}

bookings = [make_booking(index) for index in range(600)]
clients = [{"id": f"CUS-{index+1:03d}", "name": CUSTOMERS[index % len(CUSTOMERS)], "email": f"customer{index+1}@example.com"} for index in range(60)]
mechanics = [{"id": f"MEC-{index+1:03d}", "name": MECHANICS[index % len(MECHANICS)], "status": ["Available", "On-Job", "Offline"][index % 3], "jobs_completed": 70 + index * 4, "current_booking": f"IM-{4821-index}" if index % 3 else None} for index in range(24)]

app = FastAPI(title="Instant Mechanic Operations API", version="1.0.0", description="Bookings, workforce, metrics, and live status events.")
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:3000").split(","), allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.on_event("startup")
async def load_mongo_data() -> None:
    """Load MongoDB collections at startup; local fallback remains available offline."""
    if AsyncIOMotorClient is None or not os.getenv("MONGODB_URL"):
        return
    try:
        client = AsyncIOMotorClient(os.environ["MONGODB_URL"], serverSelectionTimeoutMS=1500)
        database = client[os.getenv("MONGODB_DATABASE", "instant_mechanic")]
        await database.command("ping")
        stored_bookings = await database.bookings.find({}, {"_id": 0}).to_list(length=5000)
        stored_mechanics = await database.mechanics.find({}, {"_id": 0}).to_list(length=1000)
        stored_customers = await database.customers.find({}, {"_id": 0}).to_list(length=1000)
        if stored_bookings: bookings[:] = stored_bookings
        if stored_mechanics: mechanics[:] = stored_mechanics
        if stored_customers: clients[:] = stored_customers
    except Exception:
        # A dashboard should still boot for local development if Mongo is down.
        return


def clean_booking(booking: dict[str, Any]) -> dict[str, Any]:
    result = dict(booking)
    if isinstance(result.get("date"), datetime): result["date"] = result["date"].isoformat()
    return result

@app.get("/api/health")
async def health() -> dict[str, str]: return {"status": "ok"}

@app.get("/api/dashboard")
async def dashboard() -> dict[str, Any]:
    completed = [item for item in bookings if item["status"] == "Completed"]
    return {"metrics": {"total_bookings": len(bookings), "today_bookings": 86, "completed": len(completed), "pending": sum(item["status"] == "Pending" for item in bookings), "cancelled": sum(item["status"] == "Cancelled" for item in bookings), "total_revenue": sum(item["amount"] for item in completed), "active_mechanics": sum(item["status"] != "Offline" for item in mechanics), "new_customers": 12}, "bookings_over_time": [{"day": day, "bookings": 42 + index * 7, "revenue": 4200 + index * 700} for index, day in enumerate(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"])], "status_distribution": [{"status": status, "count": sum(item["status"] == status for item in bookings)} for status in STATUSES], "service_breakdown": [{"service": service, "count": sum(item["service"] == service for item in bookings)} for service in SERVICES]}

@app.get("/api/bookings")
async def list_bookings(page: int = Query(1, ge=1), limit: int = Query(20, ge=1, le=100), search: str = "", status: str | None = None, category: str | None = None, sort: str = "date") -> dict[str, Any]:
    items = bookings
    if search: items = [item for item in items if search.lower() in " ".join(str(item[field]) for field in ["id", "customer", "vehicle"]).lower()]
    if status: items = [item for item in items if item["status"] == status]
    if category: items = [item for item in items if item["service"] == category]
    if sort == "amount": items = sorted(items, key=lambda item: item["amount"], reverse=True)
    start = (page - 1) * limit
    return {"items": [clean_booking(item) for item in items[start:start+limit]], "page": page, "limit": limit, "total": len(items), "pages": (len(items) + limit - 1) // limit}

@app.get("/api/bookings/{booking_id}")
async def get_booking(booking_id: str) -> dict[str, Any]:
    booking = next((item for item in bookings if item["id"] == booking_id), None)
    if not booking: raise HTTPException(status_code=404, detail="Booking not found")
    return clean_booking(booking)

@app.patch("/api/bookings/{booking_id}/status")
async def update_status(booking_id: str, update: BookingUpdate) -> dict[str, Any]:
    booking = next((item for item in bookings if item["id"] == booking_id), None)
    if not booking: raise HTTPException(status_code=404, detail="Booking not found")
    booking["status"] = update.status
    return clean_booking(booking)

@app.get("/api/mechanics")
async def list_mechanics() -> dict[str, Any]: return {"items": mechanics, "total": len(mechanics)}

@app.get("/api/customers")
async def list_customers(page: int = Query(1, ge=1), limit: int = Query(20, ge=1, le=100)) -> dict[str, Any]:
    start = (page - 1) * limit
    return {"items": clients[start:start+limit], "page": page, "limit": limit, "total": len(clients)}

async def event_stream():
    while True:
        await asyncio.sleep(15)
        booking = random.choice(bookings)
        yield {"event": "booking.updated", "data": clean_booking(booking)}

@app.get("/api/events")
async def events() -> EventSourceResponse: return EventSourceResponse(event_stream())
