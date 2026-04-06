import React from 'react';

const ResultCard = ({ recommendations, t }) => {
  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="glass-card p-8 flex flex-col items-center justify-center text-center opacity-70 animate-fade-in">
        <span className="text-6xl mb-4" role="img" aria-label="shrug">🤷‍♂️</span>
        <h3 className="text-xl font-medium text-gray-400">{t.result.noCrops}</h3>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 md:p-8 animate-fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-krishi-amber mb-2 truncate">
          {t.result.title}
        </h2>
        <p className="text-gray-400 text-sm">{t.result.subtitle}</p>
      </div>

      <div className="space-y-8">
        {recommendations.map((rec, index) => (
          <div key={rec.crop} className={`group relative p-4 rounded-xl transition-all duration-300 ${index === 0 ? 'bg-krishi-green/5 ring-1 ring-krishi-green/30' : 'hover:bg-white/5'}`}>
            {index === 0 && (
              <span className="absolute -top-3 left-4 bg-krishi-green text-white text-[10px] uppercase font-black px-2 py-1 rounded shadow-lg">
                {t.result.topPick}
              </span>
            )}
            
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <span className="text-4xl filter drop-shadow hover:scale-110 transition-transform cursor-default">
                  {getCropEmoji(rec.crop)}
                </span>
                <span className="text-xl font-bold text-white capitalize group-hover:text-krishi-green transition-colors">
                  {t.crops[rec.crop] || rec.crop}
                </span>
              </div>
              <span className="text-sm font-bold text-krishi-amber tabular-nums">
                {rec.confidence}%
              </span>
            </div>

            <div className="w-full bg-krishi-darker/50 rounded-full h-3 overflow-hidden">
              <div 
                className="confidence-bar" 
                style={{ width: `${rec.confidence}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-2 text-right uppercase tracking-wider font-bold">
              {t.result.confidence}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

// Helper function for crop emojis
const getCropEmoji = (crop) => {
  const emojis = {
    rice: '🌾', wheat: '🍞', maize: '🌽', chickpea: '🌰', kidneybeans: '🥘',
    pigeonpeas: '🌿', mothbeans: '🌱', mungbean: '🟢', blackgram: '🌑',
    lentil: '🍲', sugarcane: '🎋', cotton: '☁️', jute: '🧵', coffee: '☕',
    banana: '🍌', mango: '🥭', grapes: '🍇', watermelon: '🍉', apple: '🍎',
    orange: '🍊', papaya: '🍈', coconut: '🥥'
  };
  return emojis[crop.toLowerCase()] || '🌱';
};

export default ResultCard;
