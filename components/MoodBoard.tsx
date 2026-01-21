
import React, { useState } from 'react';

type PaletteVibe = 'Romantic' | 'Minimalist' | 'Bold';

const MoodBoard: React.FC = () => {
  const [vibe, setVibe] = useState<PaletteVibe>('Minimalist');

  const configs = {
    Romantic: {
      bg: 'bg-[#FFFBFA]',
      accent: 'border-pink-50',
      shadow: 'shadow-[0_10px_40px_rgba(255,192,203,0.1)]',
      desc: 'Soft textures, delicate draping, and layers of pearl white.'
    },
    Minimalist: {
      bg: 'bg-[#F9F9F9]',
      accent: 'border-gray-100',
      shadow: 'shadow-[0_10px_40px_rgba(0,0,0,0.03)]',
      desc: 'Architectural lines, stark contrasts, and clarity of form.'
    },
    Bold: {
      bg: 'bg-[#F2F2F2]',
      accent: 'border-gray-200',
      shadow: 'shadow-[0_20px_60px_rgba(0,0,0,0.05)]',
      desc: 'High-impact crystal accents and geometric precision.'
    }
  };

  const activeConfig = configs[vibe];

  return (
    <section className={`py-20 md:py-24 px-6 transition-colors duration-1000 ${activeConfig.bg}`}>
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 md:mb-16 space-y-6 md:space-y-0">
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400 mb-2">The White Palette</p>
            <h2 className="text-3xl md:text-5xl font-light">Interactive Mood Board</h2>
          </div>
          <div className="flex space-x-2 md:space-x-4 w-full md:w-auto overflow-x-auto no-scrollbar py-2">
            {(['Romantic', 'Minimalist', 'Bold'] as PaletteVibe[]).map((v) => (
              <button
                key={v}
                onClick={() => setVibe(v)}
                className={`px-6 py-2.5 text-[10px] uppercase tracking-[0.2em] border transition-all duration-500 rounded-full flex-shrink-0 ${
                  vibe === v ? 'bg-gray-900 text-white border-gray-900 shadow-lg' : 'bg-white border-gray-200 text-gray-500 hover:border-gray-400'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 h-auto">
          {/* Main Visual */}
          <div className={`md:col-span-8 aspect-[4/3] md:aspect-auto md:h-[600px] overflow-hidden rounded-sm transition-all duration-700 ${activeConfig.shadow}`}>
            <img 
              src={
                vibe === 'Romantic' ? "https://images.unsplash.com/photo-1544592732-83bb662a2ad7?auto=format&fit=crop&q=80&w=1200" :
                vibe === 'Minimalist' ? "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=1200" :
                "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&q=80&w=1200"
              }
              alt={vibe}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-[2s]"
            />
          </div>

          {/* Details */}
          <div className="md:col-span-4 flex flex-col space-y-6">
            <div className={`p-8 bg-white flex-1 flex flex-col justify-center border transition-all ${activeConfig.accent} rounded-sm shadow-sm`}>
              <span className="text-[9px] uppercase tracking-[0.3em] text-gray-300 mb-4 font-bold">Concept</span>
              <p className="serif italic text-2xl md:text-3xl mb-4">"{vibe} Sanctuary"</p>
              <p className="text-sm md:text-base leading-relaxed text-gray-500 font-light">
                {activeConfig.desc}
              </p>
            </div>
            {/* Gallery Row - Hidden on very small screens for vertical space */}
            <div className="grid grid-cols-2 gap-4 h-32 md:h-48">
              <div className="bg-white border border-gray-100 p-1 md:p-2 overflow-hidden rounded-sm shadow-sm">
                <img src={`https://picsum.photos/401/401?v=${vibe}-1`} className="w-full h-full object-cover filter contrast-[0.8] brightness-110" loading="lazy" />
              </div>
              <div className="bg-white border border-gray-100 p-1 md:p-2 overflow-hidden rounded-sm shadow-sm">
                <img src={`https://picsum.photos/402/402?v=${vibe}-2`} className="w-full h-full object-cover filter contrast-[0.8] brightness-110" loading="lazy" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MoodBoard;
