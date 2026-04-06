"""
SQLite cache for weather API responses to avoid rate-limiting.
"""

import aiosqlite
import json
import time
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "cache.db")
CACHE_TTL = 1800  # 30 minutes


async def init_db():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS weather_cache (
                city TEXT PRIMARY KEY,
                data TEXT NOT NULL,
                timestamp REAL NOT NULL
            )
        """)
        await db.commit()


async def get_cached_weather(city: str) -> dict | None:
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute(
            "SELECT data, timestamp FROM weather_cache WHERE city = ?",
            (city.lower(),),
        )
        row = await cursor.fetchone()
        if row and (time.time() - row[1]) < CACHE_TTL:
            return json.loads(row[0])
        if row:
            await db.execute("DELETE FROM weather_cache WHERE city = ?", (city.lower(),))
            await db.commit()
        return None


async def cache_weather(city: str, data: dict):
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            "INSERT OR REPLACE INTO weather_cache (city, data, timestamp) VALUES (?, ?, ?)",
            (city.lower(), json.dumps(data), time.time()),
        )
        await db.commit()
