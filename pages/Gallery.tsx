
import React from 'react';

const Gallery: React.FC = () => {
  const images = [
    { src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=800", span: "row-span-2" },
    { src: "https://images.unsplash.com/photo-1544592732-83bb662a2ad7?auto=format&fit=crop&q=80&w=800", span: "" },
    { src: "https://images.unsplash.com/photo-1522673607200-1648482cee01?auto=format&fit=crop&q=80&w=800", span: "" },
    { src: "https://images.unsplash.com/photo-1549463599-242406bd1f43?auto=format&fit=crop&q=80&w=800", span: "row-span-2" },
    { src: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&q=80&w=800", span: "" },
    { src: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=800", span: "col-span-2" },
    { src: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=800", span: "" },
    { src: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&q=80&w=800", span: "" },
  ];

  return (
    <div className="pt-32 pb-24">
      <section className="px-6 md:px-12 mb-16 max-w-7xl mx-auto">
        <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400 mb-4">Legacy of Beauty</p>
        <h1 className="text-5xl md:text-7xl font-light leading-tight mb-4">The <span className="serif italic">Archive</span></h1>
        <p className="text-gray-500 max-w-2xl font-light italic">"Capturing the shimmer of silence and the weight of elegance."</p>
      </section>

      <div className="px-6 md:px-12 max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 auto-rows-[250px] md:auto-rows-[350px] gap-4">
        {images.map((img, idx) => (
          <div key={idx} className={`group relative overflow-hidden rounded-sm bg-gray-50 shadow-sm ${img.span}`}>
            <img 
              src={img.src} 
              alt="Gallery Item" 
              className="w-full h-full object-cover grayscale-[0.2] transition-all duration-[1.5s] group-hover:scale-110 group-hover:grayscale-0"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
              <span className="text-[10px] uppercase tracking-[0.4em] bg-white px-6 py-2 shadow-xl">Enlarge</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-24 text-center">
        <button className="px-16 py-5 border border-gray-100 text-gray-400 text-[10px] uppercase tracking-[0.4em] hover:border-gray-900 hover:text-gray-900 transition-all duration-500">
          Load More From The Legacy
        </button>
      </div>
    </div>
  );
};

export default Gallery;
