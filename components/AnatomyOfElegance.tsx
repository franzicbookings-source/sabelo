
import React, { useEffect, useState, useRef } from 'react';

const AnatomyOfElegance: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const steps = [
    {
      title: "The Architectural Foundation",
      desc: "Every transformation begins with structural clarity. We map the geometry of the venue, ensuring sightlines flow with effortless grace.",
      img: "https://images.unsplash.com/photo-1544592732-83bb662a2ad7?auto=format&fit=crop&q=80&w=800"
    },
    {
      title: "Textural Layering",
      desc: "We weave layers of silk, chiffon, and velvet. Depth is found through the interplay of touch and monochromatic sheen.",
      img: "https://images.unsplash.com/photo-1522673607200-1648482cee01?auto=format&fit=crop&q=80&w=800"
    },
    {
      title: "Crystal Clarity",
      desc: "Accents of glass and crystal act as diamonds. They capture the 'Ambient Glow' and redirect it to create a shimmering aura.",
      img: "https://images.unsplash.com/photo-1549463599-242406bd1f43?auto=format&fit=crop&q=80&w=800"
    },
    {
      title: "Botanical Cascades",
      desc: "Fresh, all-white florals bring a pulse. Grand installations orchestrated to breathe and grow within the sanctuary.",
      img: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&q=80&w=800"
    }
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const { top, height } = containerRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      if (top < viewportHeight && top + height > 0) {
        // More sensitive progress for mobile
        const progress = Math.max(0, Math.min(1, (viewportHeight - top) / (viewportHeight + height)));
        const index = Math.min(steps.length - 1, Math.floor(progress * steps.length * 1.3));
        setActiveStep(index);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [steps.length]);

  return (
    <section ref={containerRef} className="py-24 md:py-32 px-6 md:px-12 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-10 md:gap-16 items-start">
        {/* Left: Sticky Text */}
        <div className="w-full md:w-1/2 md:sticky md:top-32 space-y-8 md:space-y-12">
          <div className="space-y-4">
            <p className="text-[10px] uppercase tracking-[0.5em] text-gray-400">The Process</p>
            <h2 className="text-4xl md:text-6xl font-light leading-tight">Anatomy of <br/><span className="serif italic">Elegance</span></h2>
          </div>
          
          <div className="relative min-h-[220px] md:min-h-[300px]">
            {steps.map((step, idx) => (
              <div 
                key={idx}
                className={`absolute inset-0 transition-all duration-700 md:duration-1000 transform ${
                  idx === activeStep ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'
                }`}
              >
                <span className="text-4xl md:text-6xl font-light text-gray-100 mb-4 md:mb-6 block leading-none">0{idx + 1}</span>
                <h3 className="text-xl md:text-2xl font-light mb-3 md:mb-4">{step.title}</h3>
                <p className="text-gray-500 text-sm md:text-base leading-relaxed max-w-md">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="flex space-x-3">
            {steps.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-[1px] transition-all duration-500 ${idx === activeStep ? 'w-10 md:w-12 bg-gray-900' : 'w-3 md:w-4 bg-gray-200'}`}
              ></div>
            ))}
          </div>
        </div>

        {/* Right: Changing Visuals */}
        <div className="w-full md:w-1/2">
          <div className="aspect-[4/5] relative bg-gray-50 overflow-hidden shadow-2xl rounded-sm">
            {steps.map((step, idx) => (
              <img 
                key={idx}
                src={step.img}
                alt={step.title}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                  idx === activeStep ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}
            {/* Visual indicator for mobile */}
            <div className="absolute bottom-4 right-4 md:hidden flex space-x-1">
              {steps.map((_, i) => (
                <div key={i} className={`w-1 h-1 rounded-full ${i === activeStep ? 'bg-white' : 'bg-white/30'}`}></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AnatomyOfElegance;
