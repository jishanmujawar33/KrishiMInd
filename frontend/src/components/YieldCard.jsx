import React from 'react';

const YieldCard = ({ yieldData, t }) => {
  if (!yieldData) return null;

  return (
    <div className="glass-card p-6 animate-fade-in border-l-4 border-krishi-amber">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-krishi-amber tracking-tight">{t.yield.title}</h3>
          <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">{t.crops[yieldData.crop] || yieldData.crop}</p>
        </div>
        <span className="text-3xl">📊</span>
      </div>

      <div className="bg-krishi-darker/40 rounded-2xl p-4 border border-krishi-border/10">
        <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] mb-1">
          {t.yield.predicted}
        </p>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-black text-white italic">
            {yieldData.predicted_yield_quintals_per_hectare}
          </span>
          <span className="text-xs font-bold text-krishi-amber uppercase">
            {t.yield.quintals}
          </span>
        </div>
        
        {/* Visual progress bar representation (Max 1000 for visual scale) */}
        <div className="mt-4 w-full bg-krishi-darker h-2 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-krishi-amber to-orange-500 transition-all duration-1000 ease-out"
            style={{ width: `${Math.min((yieldData.predicted_yield_quintals_per_hectare / 800) * 100, 100)}%` }}
          />
        </div>
      </div>
      
      <p className="text-[10px] text-gray-500 mt-4 leading-relaxed italic">
        * Estimates are based on historical data and current soil parameters.
      </p>
    </div>
  );
};

export default YieldCard;
