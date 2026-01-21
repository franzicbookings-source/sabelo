
import React from 'react';
import { Sparkles, Calendar, GlassWater, Heart } from 'lucide-react';

const Services: React.FC = () => {
  const services = [
    {
      title: "Weddings",
      icon: <Heart size={24} strokeWidth={1} />,
      desc: "Creating timeless sanctuaries for eternal promises. Our all-white wedding concepts focus on purity, romance, and grand scale transformation.",
      features: ["Custom Floral Sculptures", "Mood Lighting Design", "Textural Drapery", "Ceremony & Reception Styling"],
      img: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200"
    },
    {
      title: "Corporate Galas",
      icon: <GlassWater size={24} strokeWidth={1} />,
      desc: "Sophisticated branding through architectural decor. We transform corporate identity into physical elegance.",
      features: ["Brand Integration", "Stage Design", "Executive Lounges", "Gala TableScapes"],
      img: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=1200"
    },
    {
      title: "Product Launches",
      icon: <Sparkles size={24} strokeWidth={1} />,
      desc: "Highlighting innovation with high-impact visuals. We ensure your product is the hero in a space designed for impact.",
      features: ["Immersive Pathways", "Reveal Mechanisms", "Themed Installations", "Digital Displays Integration"],
      img: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=1200"
    },
    {
      title: "Social Parties",
      icon: <Calendar size={24} strokeWidth={1} />,
      desc: "From baby showers to milestones. We bring a touch of luxury to your personal legacy.",
      features: ["Thematic Backdrops", "Personalized Favors", "Dessert Table Artistry", "Intimate Layouts"],
      img: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&q=80&w=1200"
    }
  ];

  return (
    <div className="pt-32 pb-24 bg-white">
      <section className="px-6 md:px-12 mb-24 max-w-7xl mx-auto text-center">
        <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400 mb-4">The Atelier</p>
        <h1 className="text-5xl md:text-7xl font-light leading-tight mb-8">Service of <span className="serif italic">Distinction</span></h1>
        <p className="text-gray-500 max-w-2xl mx-auto leading-relaxed">
          Explore our range of bespoke event design services. Each category is a dedicated exploration of elegance, meticulously crafted to your specific needs.
        </p>
      </section>

      <div className="space-y-32">
        {services.map((service, idx) => (
          <section key={idx} className="px-6 md:px-12 max-w-7xl mx-auto">
            <div className={`flex flex-col md:flex-row gap-16 items-center ${idx % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}>
              <div className="md:w-1/2 group overflow-hidden rounded-sm shadow-xl">
                <img src={service.img} alt={service.title} className="w-full h-[500px] object-cover grayscale-[0.2] transition-transform duration-[2s] group-hover:scale-110" />
              </div>
              <div className="md:w-1/2 space-y-8">
                <div className="flex items-center space-x-4">
                  <div className="p-4 bg-gray-50 rounded-full">{service.icon}</div>
                  <h2 className="text-4xl font-light serif italic">{service.title}</h2>
                </div>
                <p className="text-gray-500 text-lg font-light leading-relaxed">
                  {service.desc}
                </p>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                  {service.features.map((f, i) => (
                    <div key={i} className="flex items-center space-x-2 text-xs uppercase tracking-widest text-gray-400">
                      <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-8">
                  <button className="px-12 py-4 border border-gray-900 text-xs uppercase tracking-[0.3em] hover:bg-gray-900 hover:text-white transition-all duration-500">
                    Enquire for {service.title}
                  </button>
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default Services;
