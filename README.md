# 🌾 KrishiMind — Smart Farming Assistant

> AI-powered crop recommendation & yield prediction for Indian farmers.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Tailwind CSS |
| Backend | FastAPI + SQLite |
| ML Models | Scikit-learn (Random Forest) + XGBoost |
| Weather | OpenWeatherMap API |

## Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt
python train_model.py        # Train ML models
uvicorn main:app --reload    # Start API server on :8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev                  # Start dev server on :5173
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/predict` | POST | Crop recommendation from soil data |
| `/yield` | POST | Yield prediction (quintals/hectare) |
| `/weather` | GET | Live weather by city name |
| `/health` | GET | Health check |

## Features
- 🌱 AI crop recommendation (22 Indian crops)
- 📊 Yield prediction with XGBoost
- 🌤️ Live weather integration
- 🌐 Multilingual: English, हिंदी, मराठी
- 📱 Mobile-responsive for farmers

## Team
Built with ❤️ for the hackathon.
