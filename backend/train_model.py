"""
KrishiMind — ML Model Training Script
Trains Random Forest (crop recommendation) + XGBoost (yield prediction)
"""

import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import classification_report, r2_score
from xgboost import XGBRegressor
import joblib

DATA_PATH = os.path.join(os.path.dirname(__file__), "data", "crop_data.csv")
MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")


def generate_yield(row):
    """Simulate yield (quintals/hectare) based on soil & weather features."""
    base = {
        "rice": 45, "wheat": 35, "maize": 55, "chickpea": 18, "kidneybeans": 15,
        "pigeonpeas": 14, "mothbeans": 10, "mungbean": 12, "blackgram": 13,
        "lentil": 11, "sugarcane": 700, "cotton": 20, "jute": 25, "coffee": 22,
        "banana": 400, "mango": 80, "grapes": 200, "watermelon": 300,
        "apple": 120, "orange": 150, "papaya": 350, "coconut": 100,
    }
    b = base.get(row["crop"], 30)
    noise = np.random.normal(0, b * 0.1)
    factor = 1.0
    if 5.5 <= row["ph"] <= 7.5:
        factor += 0.05
    if row["humidity"] > 60:
        factor += 0.03
    return round(max(b * factor + noise, b * 0.5), 2)


def train():
    os.makedirs(MODELS_DIR, exist_ok=True)

    print("📂 Loading dataset...")
    df = pd.read_csv(DATA_PATH)
    print(f"   Rows: {len(df)}, Crops: {df['crop'].nunique()}")

    # --- Crop Recommendation (Random Forest) ---
    print("\n🌱 Training Crop Recommendation Model (Random Forest)...")
    features = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]
    X = df[features].values
    le = LabelEncoder()
    y = le.fit_transform(df["crop"])

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y
    )

    rf = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
    rf.fit(X_train, y_train)

    y_pred = rf.predict(X_test)
    print("\n📊 Classification Report:")
    print(classification_report(y_test, y_pred, target_names=le.classes_))

    crop_model = {"model": rf, "scaler": scaler, "label_encoder": le, "features": features}
    joblib.dump(crop_model, os.path.join(MODELS_DIR, "crop_model.pkl"))
    print("✅ Saved crop_model.pkl")

    # --- Yield Prediction (XGBoost) ---
    print("\n📈 Training Yield Prediction Model (XGBoost)...")
    df["yield_qty"] = df.apply(generate_yield, axis=1)
    df["crop_encoded"] = le.transform(df["crop"])

    yield_features = features + ["crop_encoded"]
    X_yield = df[yield_features].values
    y_yield = df["yield_qty"].values

    X_yield_scaled = scaler.fit_transform(X_yield[:, :len(features)])
    X_yield_full = np.column_stack([X_yield_scaled, X_yield[:, -1]])

    Xt, Xv, yt, yv = train_test_split(X_yield_full, y_yield, test_size=0.2, random_state=42)

    xgb = XGBRegressor(n_estimators=200, max_depth=6, learning_rate=0.1, random_state=42)
    xgb.fit(Xt, yt)

    yp = xgb.predict(Xv)
    r2 = r2_score(yv, yp)
    print(f"   R² Score: {r2:.4f}")

    yield_scaler = StandardScaler()
    yield_scaler.fit(df[features].values)

    yield_model = {
        "model": xgb, "scaler": yield_scaler,
        "label_encoder": le, "features": yield_features,
    }
    joblib.dump(yield_model, os.path.join(MODELS_DIR, "yield_model.pkl"))
    print("✅ Saved yield_model.pkl")

    print("\n🎉 All models trained and saved to /models/")


if __name__ == "__main__":
    train()
