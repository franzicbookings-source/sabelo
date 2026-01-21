
import React from 'react';
import { Link } from 'react-router-dom';

const Hero: React.FC = () => {
  return (
    <section className="relative min-h-[90vh] md:h-screen flex items-center justify-center overflow-hidden bg-white px-6">
      {/* Cinematic Background Layer */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&q=80&w=2000" 
          alt="Luxury Wedding Decor" 
          className="w-full h-full object-cover opacity-15 md:opacity-25 transition-transform duration-[12s] scale-110 md:scale-100"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white via-white/50 to-white"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center max-w-4xl animate-fadeIn pt-12 md:pt-0">
        <p className="text-[9px] md:text-xs uppercase tracking-[0.5em] text-gray-400 mb-6 block">
          Curating Moments of Purity
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-8xl font-light mb-8 leading-[1.1] md:leading-tight tracking-tight">
          Transforming Space <br />
          <span className="serif italic">into Masterpieces</span>
        </h1>
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 mt-12 w-full">
          <Link 
            to="/contact" 
            className="px-10 py-5 bg-gray-900 text-white text-[10px] uppercase tracking-[0.3em] hover:bg-white hover:text-gray-900 border border-gray-900 transition-all duration-500 w-full sm:w-auto text-center"
          >
            Realize Your Dream
          </Link>
          <Link 
            to="/gallery" 
            className="px-10 py-5 border border-gray-200 text-gray-900 text-[10px] uppercase tracking-[0.3em] hover:bg-gray-50 transition-all duration-500 w-full sm:w-auto text-center"
          >
            Explore Portfolio
          </Link>
        </div>
      </div>

      {/* Scroll indicator - Hidden on small mobile heights */}
      <div className="hidden sm:block absolute bottom-12 left-1/2 -translate-x-1/2">
        <div className="w-[1px] h-12 bg-gray-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1/2 bg-gray-400 animate-[scroll_2s_infinite]"></div>
        </div>
      </div>
      <style>{`
        @keyframes scroll {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(200%); }
        }
      `}</style>
    </section>
  );
};

export default Hero;
