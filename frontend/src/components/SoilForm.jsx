import React, { useState } from 'react';

const SoilForm = ({ t, onSubmit, onFetchWeather, loading, weatherLoading }) => {
  const [formData, setFormData] = useState({
    city: '',
    N: '',
    P: '',
    K: '',
    ph: '',
    temperature: '',
    humidity: '',
    rainfall: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAutoFill = async () => {
    if (!formData.city) {
      alert(t.errors.fillAllFields);
      return;
    }
    const weather = await onFetchWeather(formData.city);
    if (weather) {
      setFormData((prev) => ({
        ...prev,
        temperature: weather.temperature,
        humidity: weather.humidity,
        rainfall: weather.rainfall || 100, // Default for rainfall if not present
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { city, ...soilData } = formData;
    if (Object.values(soilData).some(v => v === '')) {
      alert(t.errors.fillAllFields);
      return;
    }
    onSubmit(soilData);
  };

  return (
    <div className="glass-card p-6 md:p-8 animate-slide-up">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-krishi-green mb-2">{t.form.title}</h2>
        <p className="text-gray-400 text-sm">{t.form.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* City Input & Auto-fill */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end mb-8 pt-4 border-t border-krishi-border/30">
          <div className="md:col-span-3">
            <label className="block text-sm font-medium text-gray-400 mb-2">{t.form.city}</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="e.g. Mumbai"
              className="input-field"
            />
          </div>
          <button
            type="button"
            onClick={handleAutoFill}
            disabled={weatherLoading}
            className="btn-secondary whitespace-nowrap h-[50px] flex items-center justify-center gap-2"
          >
            {weatherLoading ? (
              <div className="w-5 h-5 border-2 border-krishi-green border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="text-lg">🌤️</span>
            )}
            {t.form.autoFill}
          </button>
        </div>

        {/* Soil NPK */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">{t.form.nitrogen}</label>
            <input type="number" name="N" value={formData.N} onChange={handleChange} className="input-field" placeholder="0-140" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">{t.form.phosphorus}</label>
            <input type="number" name="P" value={formData.P} onChange={handleChange} className="input-field" placeholder="0-145" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">{t.form.potassium}</label>
            <input type="number" name="K" value={formData.K} onChange={handleChange} className="input-field" placeholder="0-205" />
          </div>
        </div>

        {/* Other factors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">{t.form.ph}</label>
            <input type="number" step="0.1" name="ph" value={formData.ph} onChange={handleChange} className="input-field" placeholder="0-14" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">{t.form.rainfall}</label>
            <input type="number" name="rainfall" value={formData.rainfall} onChange={handleChange} className="input-field" placeholder="mm" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">{t.form.temperature}</label>
            <input type="number" step="0.1" name="temperature" value={formData.temperature} onChange={handleChange} className="input-field" placeholder="°C" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">{t.form.humidity}</label>
            <input type="number" step="0.1" name="humidity" value={formData.humidity} onChange={handleChange} className="input-field" placeholder="%" />
          </div>
        </div>

        <div className="pt-6">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="text-xl">🌿</span>
            )}
            {t.form.submit}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SoilForm;
