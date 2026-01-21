
import React from 'react';
import Hero from '../components/Hero';
import ComparisonSlider from '../components/ComparisonSlider';
import MoodBoard from '../components/MoodBoard';
import AnatomyOfElegance from '../components/AnatomyOfElegance';
import Centerpiece3D from '../components/Centerpiece3D';
import { ArrowRight, HelpCircle, CheckCircle, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  return (
    <div className="overflow-x-hidden">
      <Hero />
      
      {/* Intro Section */}
      <section className="py-24 px-6 md:px-12 bg-white flex flex-col items-center text-center">
        <div className="max-w-3xl">
          <span className="text-[10px] uppercase tracking-[0.4em] text-gray-400 mb-6 block font-medium">The Philosophy</span>
          <h2 className="text-3xl md:text-5xl font-light mb-8 serif italic leading-snug">"Clarity is the ultimate luxury."</h2>
          <p className="text-gray-500 leading-relaxed mb-12 text-base md:text-lg font-light">
            At Sknowhite, we don't just decorate; we curate experiences of purity. Every element is selected with meticulous attention to detail, creating a sanctuary of serenity for your most high-impact moments.
          </p>
          <Link to="/about" className="group flex items-center justify-center space-x-2 text-[10px] uppercase tracking-[0.3em] font-bold">
            <span>Our Origin Story</span>
            <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>
      </section>

      <ComparisonSlider />

      {/* SIMPLIFIED 3D SECTION */}
      <section className="py-20 md:py-32 bg-white px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <Centerpiece3D />
          </div>
          
          <div className="order-1 lg:order-2 space-y-12">
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400 font-medium">Technology Meets Art</p>
              <h2 className="text-4xl md:text-6xl font-light leading-tight">Your Event, <br/><span className="serif italic">Digitally Sculpted</span></h2>
            </div>

            <div className="grid grid-cols-1 gap-10">
              <div className="flex gap-6">
                <div className="flex-shrink-0 w-10 h-10 bg-gray-900 text-white rounded-full flex items-center justify-center font-serif italic text-lg shadow-xl">?</div>
                <div>
                  <h4 className="text-xs uppercase tracking-widest font-bold mb-2">What is this?</h4>
                  <p className="text-sm text-gray-500 leading-relaxed font-light">It is a 3D "Digital Twin" of your venue. We build your entire event inside a computer first—every chair, every flower, and every light bulb.</p>
                </div>
              </div>

              <div className="flex gap-6">
                <div className="flex-shrink-0 w-10 h-10 bg-gray-900 text-white rounded-full flex items-center justify-center font-serif italic text-lg shadow-xl">!</div>
                <div>
                  <h4 className="text-xs uppercase tracking-widest font-bold mb-2">How does it help me?</h4>
                  <p className="text-sm text-gray-500 leading-relaxed font-light">It stops the "I hope it looks good" anxiety. You get to walk through your venue virtually months before the event to approve every single detail.</p>
                </div>
              </div>

              <div className="flex gap-6">
                <div className="flex-shrink-0 w-10 h-10 bg-gray-900 text-white rounded-full flex items-center justify-center font-serif italic text-lg shadow-xl">✓</div>
                <div>
                  <h4 className="text-xs uppercase tracking-widest font-bold mb-2">The Result</h4>
                  <p className="text-sm text-gray-500 leading-relaxed font-light">On the day of your event, there are zero surprises. What you saw on your screen is exactly what we build in the room. 100% precision.</p>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Link 
                to="/contact" 
                className="inline-flex items-center space-x-4 bg-gray-900 text-white px-10 py-5 text-[10px] uppercase tracking-[0.3em] font-bold shadow-2xl hover:bg-white hover:text-black border border-gray-900 transition-all duration-500"
              >
                <span>Request Your 3D Prototype</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <AnatomyOfElegance />

      {/* FOUNDER GLIMPSE SECTION */}
      <section className="py-24 md:py-40 bg-gray-50 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16 lg:gap-32">
          {/* Portrait with Soft Glow */}
          <div className="w-full md:w-1/2 relative group">
            <div className="absolute -inset-4 bg-white opacity-50 blur-3xl group-hover:opacity-100 transition-opacity duration-1000"></div>
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)]">
              <img 
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=800" 
                alt="Nolwazi Zuma" 
                className="w-full h-full object-cover grayscale contrast-125 transition-transform duration-[3s] group-hover:scale-105"
              />
            </div>
            {/* Overlay Info for Desktop */}
            <div className="absolute bottom-10 -right-10 bg-white p-8 hidden lg:block shadow-2xl border border-gray-100">
               <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400 font-bold mb-1">Founder</p>
               <p className="text-xl serif italic">Nolwazi Zuma</p>
            </div>
          </div>

          {/* Text Content */}
          <div className="w-full md:w-1/2 space-y-8">
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400 font-medium">The Visionary</p>
              <h2 className="text-4xl md:text-6xl font-light leading-tight">The Soul of the <br/><span className="serif italic">Atelier</span></h2>
            </div>
            
            <div className="space-y-6">
              <p className="text-gray-500 text-lg md:text-xl leading-relaxed serif italic">
                "I founded Sknowhite to bring uncompromising beauty to the South African event scene. For me, every venue is a canvas for a masterpiece."
              </p>
              <p className="text-gray-500 text-sm md:text-base leading-relaxed font-light">
                Nolwazi Zuma's approach is defined by 'Feminine Power'—a blend of architectural strength and delicate, monochromatic grace. Her meticulous eye for detail ensures that every event isn't just a party, but a sanctuary of serenity.
              </p>
            </div>

            <div className="pt-6">
              <Link 
                to="/about" 
                className="group inline-flex items-center space-x-3 text-[10px] uppercase tracking-[0.3em] font-bold border-b border-gray-900 pb-2 hover:opacity-50 transition-all"
              >
                <span>Discover Her Story</span>
                <ArrowRight size={14} className="group-hover:translate-x-2 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* Services Preview */}
      <section className="py-24 bg-white px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-16 gap-6">
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400 font-medium">The Atelier</p>
              <h2 className="text-4xl md:text-5xl font-light leading-none">Crafting Excellence</h2>
            </div>
            <Link to="/services" className="text-[10px] uppercase tracking-[0.3em] border-b border-gray-900 pb-1 font-bold">Discover All</Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
            {[
              { title: "Weddings", img: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800" },
              { title: "Corporate Galas", img: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=800" },
              { title: "Product Launches", img: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=800" }
            ].map((s, i) => (
              <Link to="/services" key={i} className="group relative aspect-[3/4] md:aspect-[3/4] overflow-hidden rounded-sm cursor-pointer shadow-lg">
                <img src={s.img} className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110 grayscale-[0.3] group-hover:grayscale-0" alt={s.title} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6 md:p-8">
                  <h3 className="text-white text-xl md:text-2xl font-light mb-1">{s.title}</h3>
                  <span className="text-white/60 text-[8px] uppercase tracking-[0.4em] font-bold">View Service Atelier</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <MoodBoard />

      {/* Final CTA */}
      <section className="py-24 md:py-32 bg-white text-center px-6">
        <div className="max-w-4xl mx-auto border-y border-gray-100 py-20 md:py-24">
          <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400 mb-6 font-medium">Your Sanctuary Awaits</p>
          <h2 className="text-4xl md:text-6xl font-light mb-12">Ready to Make <br/><span className="serif italic">Magic?</span></h2>
          <Link 
            to="/contact" 
            className="inline-block px-12 md:px-16 py-5 bg-gray-900 text-white text-[10px] uppercase tracking-[0.4em] hover:bg-white hover:text-gray-900 border border-gray-900 transition-all duration-700 font-bold shadow-xl"
          >
            Start Your Journey
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
