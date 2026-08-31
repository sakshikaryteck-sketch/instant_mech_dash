"""Seed MongoDB with realistic demo operations data.

Run from the repository root: `python backend/seed.py`.
"""
import asyncio
import os
import random
from datetime import datetime, timedelta, timezone

from faker import Faker
from motor.motor_asyncio import AsyncIOMotorClient

fake = Faker()
services = ["Oil & Filter Change", "Brake Inspection", "Battery Replacement", "Full Service", "Tyre Repair"]
statuses = ["Pending", "Assigned", "Mechanic On The Way", "Completed", "Cancelled"]

async def seed() -> None:
    client = AsyncIOMotorClient(os.environ.get("MONGODB_URL", "mongodb://localhost:27017"))
    db = client[os.environ.get("MONGODB_DATABASE", "instant_mechanic")]
    random.seed(42)
    customers = [{"id": f"CUS-{index+1:03d}", "name": fake.name(), "email": fake.email()} for index in range(60)]
    mechanics = [{"id": f"MEC-{index+1:03d}", "name": fake.name(), "status": random.choice(["Available", "On-Job", "Offline"]), "jobs_completed": random.randint(40, 220), "current_booking": None} for index in range(24)]
    bookings = []
    for index in range(600):
        booking_date = datetime.now(timezone.utc) - timedelta(days=random.randint(0, 90))
        mechanic = random.choice(mechanics)
        bookings.append({"id": f"IM-{5000-index}", "customer": random.choice(customers)["name"], "vehicle": f"{random.choice(['BMW', 'Toyota', 'Tesla', 'Ford', 'Audi'])} {random.choice(['3 Series', 'Corolla', 'Model 3', 'Focus', 'A4'])}", "service": random.choice(services), "mechanic": mechanic["name"], "status": random.choice(statuses), "amount": random.randint(80, 420), "date": booking_date, "time": booking_date.strftime("%H:%M")})
    await db.bookings.delete_many({}); await db.customers.delete_many({}); await db.mechanics.delete_many({})
    await db.customers.insert_many(customers); await db.mechanics.insert_many(mechanics); await db.bookings.insert_many(bookings)
    print(f"Seeded {len(bookings)} bookings, {len(customers)} customers, and {len(mechanics)} mechanics")
    client.close()

if __name__ == "__main__": asyncio.run(seed())