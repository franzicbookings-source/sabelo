
import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Phone, Mail, MessageCircle } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <>
      <footer className="bg-[#111111] text-white pt-20 md:pt-32 pb-32 md:pb-12 px-6 md:px-12 mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-white/10 pb-20">
          <div className="md:col-span-1">
            <h2 className="text-2xl font-light tracking-[0.3em] mb-6">SKNOWHITE</h2>
            <p className="text-xs text-gray-500 tracking-wider leading-relaxed font-light">
              Crafting bespoke, high-impact designs in Johannesburg and beyond. A sanctuary of elegance and a testament to feminine power.
            </p>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.4em] text-gray-600 mb-6 font-bold">The Studio</h4>
            <ul className="space-y-4 text-[10px] tracking-widest text-gray-400">
              <li><Link to="/about" className="hover:text-white transition-colors">Visionary</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Atelier</Link></li>
              <li><Link to="/gallery" className="hover:text-white transition-colors">Legacy</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Connect</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.4em] text-gray-600 mb-6 font-bold">Connection</h4>
            <ul className="space-y-4 text-[10px] tracking-widest text-gray-400">
              <li><a href="tel:0767244492" className="hover:text-white transition-colors flex items-center space-x-2">
                <Phone size={12} strokeWidth={1.5} />
                <span>076 724 4492</span>
              </a></li>
              <li><a href="mailto:musicskw26@gmail.com" className="hover:text-white transition-colors flex items-center space-x-2">
                <Mail size={12} strokeWidth={1.5} />
                <span>musicskw26@gmail.com</span>
              </a></li>
              <li className="pt-2 text-[8px] text-gray-600">JOHANNESBURG, ZA</li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] uppercase tracking-[0.4em] text-gray-600 mb-6 font-bold">Follow</h4>
            <div className="flex space-x-6 text-gray-400">
              <a href="#" className="hover:text-white transition-colors"><Instagram size={18} strokeWidth={1.5} /></a>
              <a href="#" className="hover:text-white transition-colors"><Facebook size={18} strokeWidth={1.5} /></a>
              <a href="#" className="hover:text-white transition-colors"><Twitter size={18} strokeWidth={1.5} /></a>
            </div>
            <div className="mt-8">
              <p className="text-[9px] uppercase tracking-[0.2em] text-gray-600 mb-2 font-bold">Join The List</p>
              <div className="flex border-b border-white/10">
                <input 
                  type="email" 
                  placeholder="EMAIL ADDRESS" 
                  className="bg-transparent py-2 text-[10px] w-full focus:outline-none focus:border-white transition-colors text-white uppercase tracking-widest"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-10 flex flex-col md:flex-row justify-between items-center text-[8px] md:text-[10px] uppercase tracking-[0.3em] text-gray-700">
          <p>© 2024 SKNOWHITE EVENTS. ALL RIGHTS RESERVED.</p>
          <p className="mt-4 md:mt-0">MADE WITH ELEGANCE IN SOUTH AFRICA</p>
        </div>
      </footer>

      {/* Refined Floating Mobile Contact Bar */}
      <div className="md:hidden fixed bottom-6 left-6 right-6 z-[100] flex justify-center">
        <div className="glass px-6 py-4 flex items-center justify-between w-full max-w-sm rounded-full shadow-[0_20px_40px_rgba(0,0,0,0.15)] border border-white/60">
          <div className="flex items-center space-x-6">
            <a 
              href="tel:0767244492" 
              aria-label="Call Sknowhite"
              className="flex flex-col items-center group"
            >
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-white/40 group-active:scale-95 transition-all">
                <Phone size={18} strokeWidth={1.5} className="text-gray-900" />
              </div>
              <span className="text-[7px] uppercase tracking-[0.2em] mt-1 text-gray-500 font-bold">Call</span>
            </a>
            
            <a 
              href="mailto:musicskw26@gmail.com" 
              aria-label="Email Sknowhite"
              className="flex flex-col items-center group"
            >
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-white/40 group-active:scale-95 transition-all">
                <Mail size={18} strokeWidth={1.5} className="text-gray-900" />
              </div>
              <span className="text-[7px] uppercase tracking-[0.2em] mt-1 text-gray-500 font-bold">Email</span>
            </a>

            <a 
              href="https://wa.me/27767244492" 
              target="_blank" 
              rel="noopener noreferrer"
              aria-label="WhatsApp Sknowhite"
              className="flex flex-col items-center group"
            >
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-white/40 group-active:scale-95 transition-all">
                <MessageCircle size={18} strokeWidth={1.5} className="text-gray-900" />
              </div>
              <span className="text-[7px] uppercase tracking-[0.2em] mt-1 text-gray-500 font-bold">WhatsApp</span>
            </a>
          </div>

          <div className="h-8 w-[1px] bg-gray-200/50"></div>

          <Link 
            to="/contact" 
            className="bg-gray-900 text-white px-5 py-2.5 rounded-full text-[9px] uppercase tracking-[0.2em] font-bold shadow-lg active:scale-95 transition-all"
          >
            Enquire
          </Link>
        </div>
      </div>
    </>
  );
};

export default Footer;
