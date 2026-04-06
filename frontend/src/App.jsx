import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import SoilForm from './components/SoilForm';
import ResultCard from './components/ResultCard';
import WeatherCard from './components/WeatherCard';
import YieldCard from './components/YieldCard';
import translations from './i18n/translations';

const API_BASE = "http://localhost:8000";

function App() {
  const [lang, setLang] = useState('en');
  const [t, setT] = useState(translations.en);
  const [loading, setLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weather, setWeather] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [yieldData, setYieldData] = useState(null);

  useEffect(() => {
    setT(translations[lang]);
  }, [lang]);

  const fetchWeather = async (city) => {
    setWeatherLoading(true);
    try {
      const response = await fetch(`${API_BASE}/weather?city=${encodeURIComponent(city)}`);
      if (!response.ok) throw new Error(t.errors.fetchWeather);
      const data = await response.json();
      setWeather(data);
      return data;
    } catch (err) {
      console.error(err);
      alert(t.errors.fetchWeather + ": " + err.message);
      return null;
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleSoilSubmit = async (soilData) => {
    setLoading(true);
    try {
      // 1. Predict Crop
      const predRes = await fetch(`${API_BASE}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(soilData),
      });
      if (!predRes.ok) throw new Error(t.errors.fetchPrediction);
      const predData = await predRes.json();
      setRecommendations(predData.recommendations);

      // 2. Predict Yield for Top Pick
      if (predData.recommendations.length > 0) {
        const topCrop = predData.recommendations[0].crop;
        const yieldRes = await fetch(`${API_BASE}/yield`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...soilData, crop: topCrop }),
        });
        if (yieldRes.ok) {
          const yData = await yieldRes.json();
          setYieldData(yData);
        }
      }
    } catch (err) {
      console.error(err);
      alert(t.errors.fetchPrediction);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-animated flex flex-col">
      <Navbar currentLang={lang} setLang={setLang} t={t} />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tighter">
            {t.tagline.split(",")[0]}
            <span className="gradient-text">, {t.tagline.split(",")[1]}</span>
          </h2>
          <div className="w-24 h-1.5 bg-krishi-green mx-auto rounded-full shadow-lg shadow-krishi-green/50" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Form (Span 2) */}
          <div className="lg:col-span-2 space-y-8">
            <SoilForm 
              t={t} 
              onSubmit={handleSoilSubmit} 
              onFetchWeather={fetchWeather} 
              loading={loading}
              weatherLoading={weatherLoading}
            />
          </div>

          {/* Right Column: Widgets */}
          <div className="space-y-8">
            <WeatherCard weather={weather} t={t} />
            <YieldCard yieldData={yieldData} t={t} />
            <ResultCard recommendations={recommendations} t={t} />
          </div>
        </div>
      </main>

      <footer className="border-t border-krishi-border/20 py-8 bg-krishi-darker/50 text-center">
        <p className="text-gray-500 text-sm font-medium">
          Built with ❤️ for the Hackathon • 🌾 {t.appName}
        </p>
      </footer>
    </div>
  );
}

export default App;
