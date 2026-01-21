
import React from 'react';

const About: React.FC = () => {
  return (
    <div className="pt-32 pb-24">
      {/* Header */}
      <section className="px-6 md:px-12 mb-24 max-w-7xl mx-auto">
        <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400 mb-4">The Visionary</p>
        <h1 className="text-5xl md:text-8xl font-light leading-tight mb-8">Nolwazi <span className="serif italic">Zuma</span></h1>
        <p className="text-2xl font-light text-gray-400 max-w-2xl serif">
          Passionate Female Entrepreneur & Decor Specialist crafting bespoke, high-impact designs in Johannesburg.
        </p>
      </section>

      {/* Founder's Note Section */}
      <section className="bg-gray-50 py-24 px-6 md:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="relative aspect-[3/4] overflow-hidden shadow-2xl rounded-sm">
            <img 
              src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=800" 
              alt="Nolwazi Zuma" 
              className="w-full h-full object-cover grayscale"
            />
            <div className="absolute inset-0 bg-white/10 mix-blend-overlay"></div>
          </div>
          <div className="space-y-8">
            <h2 className="text-3xl font-light serif italic">"A Letter from Nolwazi"</h2>
            <div className="space-y-6 text-gray-500 leading-relaxed text-lg font-light">
              <p>
                My journey into the world of luxury events was born from a simple belief: that beauty should be uncompromising and elegance should feel like home.
              </p>
              <p>
                I founded Sknowhite Events to bring a unique perspective to the South African event scene—one that celebrates feminine power through meticulous design and a refined monochromatic lens. For me, every venue is a canvas, and every client's dream is a masterpiece waiting to be realized.
              </p>
              <p>
                We specialize in "Portfolio of Purity"—an approach where we strip away the noise to let the true elegance of the moment shine. It's about more than just decor; it's about the atmosphere we build from the ground up.
              </p>
            </div>
            <div className="pt-8">
              <p className="text-sm uppercase tracking-[0.3em] font-medium text-gray-900">Nolwazi Zuma</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400">Founder & Creative Director</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            { 
              title: "Meticulous Detail", 
              desc: "From the tension of a drape to the angle of a crystal, we believe perfection is found in the smallest measurements." 
            },
            { 
              title: "Feminine Power", 
              desc: "A female-led boutique that understands the strength in softness and the authority of refined aesthetics." 
            },
            { 
              title: "Digital Atelier", 
              desc: "We blend traditional craftsmanship with modern innovation to ensure your experience is seamless from screen to sanctuary." 
            }
          ].map((v, i) => (
            <div key={i} className="space-y-4">
              <span className="text-4xl text-gray-100 font-light block">0{i+1}</span>
              <h3 className="text-xl font-medium tracking-wide uppercase">{v.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default About;
