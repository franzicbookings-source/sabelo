
import React, { useState } from 'react';

const ComparisonSlider: React.FC = () => {
  const [sliderPos, setSliderPos] = useState(50);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderPos(Number(e.target.value));
  };

  return (
    <section className="py-20 md:py-32 px-6 md:px-12 bg-white max-w-7xl mx-auto overflow-hidden">
      <div className="text-center mb-12 md:mb-16">
        <p className="text-gray-400 uppercase tracking-[0.3em] text-[10px] mb-2">The Magic of Transformation</p>
        <h2 className="text-3xl md:text-5xl font-light">Vision to Reality</h2>
      </div>

      <div className="relative w-full h-[350px] sm:h-[450px] md:h-[600px] select-none group border border-gray-100 rounded-sm overflow-hidden shadow-2xl">
        {/* Before Image (Bottom) */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1541123437800-1bb1317badc2?auto=format&fit=crop&q=80&w=1600" 
            alt="Venue Before" 
            className="w-full h-full object-cover filter grayscale sepia-[0.2]"
          />
          <div className="absolute top-4 left-4 md:top-8 md:left-8 bg-black/40 text-white px-3 py-1 text-[8px] md:text-[10px] tracking-[0.3em] uppercase backdrop-blur-sm">
            Raw Potential
          </div>
        </div>

        {/* After Image (Top with clipping) */}
        <div 
          className="absolute inset-0 overflow-hidden" 
          style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
        >
          <img 
            src="https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&q=80&w=1600" 
            alt="Venue After" 
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 right-4 md:top-8 md:right-8 bg-white/40 text-gray-900 px-3 py-1 text-[8px] md:text-[10px] tracking-[0.3em] uppercase backdrop-blur-sm">
            Elegant Reality
          </div>
        </div>

        {/* Slider Line */}
        <div 
          className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)] z-20 pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full bg-white flex items-center justify-center shadow-lg">
            <div className="flex space-x-1">
              <div className="w-[1px] h-3 md:h-4 bg-gray-300"></div>
              <div className="w-[1px] h-3 md:h-4 bg-gray-300"></div>
            </div>
          </div>
        </div>

        {/* Range Input Overlay */}
        <input 
          type="range" 
          min="0" 
          max="100" 
          value={sliderPos} 
          onChange={handleSliderChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30 touch-none"
        />
      </div>
      <div className="mt-6 flex justify-between text-[9px] uppercase tracking-[0.2em] text-gray-400 md:hidden">
        <span>Slide to Reveal</span>
        <span>Reality</span>
      </div>
    </section>
  );
};

export default ComparisonSlider;
