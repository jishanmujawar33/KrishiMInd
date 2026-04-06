import React from 'react';

const WeatherCard = ({ weather, t }) => {
  if (!weather) {
    return (
      <div className="glass-card p-6 flex flex-col items-center justify-center text-center opacity-60 h-48 animate-fade-in">
        <span className="text-4xl mb-2">🌤️</span>
        <p className="text-sm font-medium text-gray-400 max-w-[140px] leading-tight">
          {t.weather.noData}
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 animate-fade-in relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
      {/* Background Icon Watermark */}
      <div className="absolute -bottom-6 -right-6 text-9xl opacity-5 pointer-events-none group-hover:scale-110 group-hover:rotate-6 transition-transform">
        <img 
          src={`https://openweathermap.org/img/wn/${weather.icon}@4x.png`} 
          alt="weather icon"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-krishi-green tracking-tight">{weather.city}</h3>
            <p className="text-xs text-gray-400 capitalize font-medium">{weather.description}</p>
          </div>
          <img 
            src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`} 
            alt="weather"
            className="w-12 h-12 drop-shadow-lg"
          />
        </div>

        <div className="flex items-end gap-1 mb-6">
          <span className="text-5xl font-black text-white leading-none">
            {Math.round(weather.temperature)}
          </span>
          <span className="text-2xl font-bold text-krishi-green mb-1">°C</span>
        </div>

        <div className="grid grid-cols-2 gap-y-4 gap-x-2 border-t border-krishi-border/20 pt-4">
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{t.weather.feelsLike}</span>
            <span className="text-sm font-bold text-white">{weather.feels_like}°C</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{t.weather.humidity}</span>
            <span className="text-sm font-bold text-white">{weather.humidity}%</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{t.weather.wind}</span>
            <span className="text-sm font-bold text-white">{weather.wind_speed} m/s</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{t.weather.pressure}</span>
            <span className="text-sm font-bold text-white">{weather.pressure} hPa</span>
          </div>
        </div>
      </div>

      {weather.cached && (
        <span className="absolute top-2 right-2 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-krishi-green opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-krishi-green"></span>
        </span>
      )}
    </div>
  );
};

export default WeatherCard;
