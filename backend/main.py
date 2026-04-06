"""
KrishiMind — FastAPI Backend
Endpoints: /predict, /yield, /weather, /health
"""

import os
import numpy as np
import joblib
import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from database import init_db, get_cached_weather, cache_weather

load_dotenv()

OPENWEATHER_KEY = os.getenv("OPENWEATHER_API_KEY", "")
MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")

# Global model holders
crop_model_data = None
yield_model_data = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global crop_model_data, yield_model_data
    await init_db()
    crop_path = os.path.join(MODELS_DIR, "crop_model.pkl")
    yield_path = os.path.join(MODELS_DIR, "yield_model.pkl")
    if os.path.exists(crop_path):
        crop_model_data = joblib.load(crop_path)
        print("✅ Crop model loaded")
    else:
        print("⚠️  crop_model.pkl not found — run train_model.py first")
    if os.path.exists(yield_path):
        yield_model_data = joblib.load(yield_path)
        print("✅ Yield model loaded")
    else:
        print("⚠️  yield_model.pkl not found — run train_model.py first")
    yield


app = FastAPI(title="KrishiMind API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Schemas ──────────────────────────────────────────────────────
class SoilInput(BaseModel):
    N: float = Field(..., ge=0, le=200, description="Nitrogen content")
    P: float = Field(..., ge=0, le=200, description="Phosphorus content")
    K: float = Field(..., ge=0, le=300, description="Potassium content")
    temperature: float = Field(..., ge=-10, le=60, description="Temperature °C")
    humidity: float = Field(..., ge=0, le=100, description="Humidity %")
    ph: float = Field(..., ge=0, le=14, description="Soil pH")
    rainfall: float = Field(..., ge=0, le=500, description="Rainfall mm")


class YieldInput(SoilInput):
    crop: str = Field(..., description="Crop name for yield prediction")


# ── Endpoints ────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "crop_model": crop_model_data is not None,
        "yield_model": yield_model_data is not None,
    }


@app.post("/predict")
async def predict_crop(data: SoilInput):
    if crop_model_data is None:
        raise HTTPException(status_code=503, detail="Crop model not loaded. Run train_model.py first.")

    model = crop_model_data["model"]
    scaler = crop_model_data["scaler"]
    le = crop_model_data["label_encoder"]

    features = np.array([[data.N, data.P, data.K, data.temperature,
                          data.humidity, data.ph, data.rainfall]])
    features_scaled = scaler.transform(features)

    probabilities = model.predict_proba(features_scaled)[0]
    top_indices = np.argsort(probabilities)[::-1][:3]

    recommendations = []
    for idx in top_indices:
        recommendations.append({
            "crop": le.inverse_transform([idx])[0],
            "confidence": round(float(probabilities[idx]) * 100, 2),
        })

    return {"recommendations": recommendations, "input": data.model_dump()}


@app.post("/yield")
async def predict_yield(data: YieldInput):
    if yield_model_data is None:
        raise HTTPException(status_code=503, detail="Yield model not loaded. Run train_model.py first.")

    model = yield_model_data["model"]
    scaler = yield_model_data["scaler"]
    le = yield_model_data["label_encoder"]

    try:
        crop_encoded = le.transform([data.crop.lower()])[0]
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Unknown crop: {data.crop}")

    soil_features = np.array([[data.N, data.P, data.K, data.temperature,
                               data.humidity, data.ph, data.rainfall]])
    soil_scaled = scaler.transform(soil_features)
    full_features = np.column_stack([soil_scaled, [[crop_encoded]]])

    predicted_yield = float(model.predict(full_features)[0])

    return {
        "crop": data.crop,
        "predicted_yield_quintals_per_hectare": round(predicted_yield, 2),
        "input": data.model_dump(),
    }


@app.get("/weather")
async def get_weather(city: str = Query(..., min_length=1, description="City name")):
    if not OPENWEATHER_KEY or OPENWEATHER_KEY == "your_key_here":
        raise HTTPException(status_code=500, detail="OpenWeatherMap API key not configured. Set OPENWEATHER_API_KEY in .env")

    cached = await get_cached_weather(city)
    if cached:
        return {**cached, "cached": True}

    url = "https://api.openweathermap.org/data/2.5/weather"
    params = {"q": city, "appid": OPENWEATHER_KEY, "units": "metric"}

    async with httpx.AsyncClient() as client:
        try:
            resp = await client.get(url, params=params, timeout=10)
            if resp.status_code != 200:
                error_data = resp.json()
                raise HTTPException(status_code=resp.status_code,
                                    detail=error_data.get("message", "Weather API error"))
            raw = resp.json()
        except httpx.RequestError as e:
            raise HTTPException(status_code=502, detail=f"Weather API unreachable: {str(e)}")

    weather_data = {
        "city": raw.get("name", city),
        "temperature": raw["main"]["temp"],
        "feels_like": raw["main"]["feels_like"],
        "humidity": raw["main"]["humidity"],
        "pressure": raw["main"]["pressure"],
        "wind_speed": raw["wind"]["speed"],
        "description": raw["weather"][0]["description"],
        "icon": raw["weather"][0]["icon"],
        "rainfall": raw.get("rain", {}).get("1h", 0),
    }

    await cache_weather(city, weather_data)
    return {**weather_data, "cached": False}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
