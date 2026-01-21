
import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send } from 'lucide-react';

const Contact: React.FC = () => {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    date: '',
    type: 'Wedding',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Thank you for your enquiry. Nolwazi will connect with you shortly.");
  };

  return (
    <div className="pt-32 pb-24 bg-white">
      <section className="px-6 md:px-12 mb-24 max-w-7xl mx-auto text-center">
        <p className="text-[10px] uppercase tracking-[0.4em] text-gray-400 mb-4">The Connection</p>
        <h1 className="text-5xl md:text-7xl font-light leading-tight mb-8">Let's Make <span className="serif italic">Magic</span></h1>
        <p className="text-gray-500 max-w-2xl mx-auto leading-relaxed font-light">
          Your journey to a sanctuary of serenity begins with a single conversation. Share your vision, and we'll craft the reality.
        </p>
      </section>

      <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-16">
        {/* Info Sidebar */}
        <div className="md:col-span-4 space-y-12">
          <div className="space-y-8">
            <h3 className="text-xs uppercase tracking-[0.4em] font-semibold text-gray-900 border-b border-gray-100 pb-4">Direct Contact</h3>
            <div className="space-y-6">
              <div className="flex items-start space-x-4 group cursor-pointer">
                <div className="mt-1 p-2 bg-gray-50 rounded-full group-hover:bg-gray-900 group-hover:text-white transition-all">
                  <Phone size={16} />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1">Call Us</p>
                  <p className="text-sm font-medium">076 724 4492</p>
                </div>
              </div>
              <div className="flex items-start space-x-4 group cursor-pointer">
                <div className="mt-1 p-2 bg-gray-50 rounded-full group-hover:bg-gray-900 group-hover:text-white transition-all">
                  <Mail size={16} />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1">Email Us</p>
                  <p className="text-sm font-medium">musicskw26@gmail.com</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="mt-1 p-2 bg-gray-50 rounded-full">
                  <MapPin size={16} />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1">Office</p>
                  <p className="text-sm font-medium">Johannesburg, South Africa</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="text-xs uppercase tracking-[0.4em] font-semibold text-gray-900 border-b border-gray-100 pb-4">Social Presence</h3>
            <div className="flex space-x-4">
              {['Instagram', 'Facebook', 'TikTok', 'X'].map((s) => (
                <a key={s} href="#" className="text-[10px] uppercase tracking-[0.2em] text-gray-400 hover:text-gray-900 transition-colors">
                  {s}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Lead Capture Form */}
        <div className="md:col-span-8 bg-gray-50 p-8 md:p-16 rounded-sm shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-gray-500">Your Full Name</label>
                <input 
                  required
                  type="text" 
                  className="w-full bg-transparent border-b border-gray-200 py-3 text-sm focus:outline-none focus:border-gray-900 transition-colors"
                  placeholder="EX. SARAH SMITH"
                  value={formState.name}
                  onChange={(e) => setFormState({...formState, name: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-gray-500">Email Address</label>
                <input 
                  required
                  type="email" 
                  className="w-full bg-transparent border-b border-gray-200 py-3 text-sm focus:outline-none focus:border-gray-900 transition-colors"
                  placeholder="EX. SARAH@EMAIL.COM"
                  value={formState.email}
                  onChange={(e) => setFormState({...formState, email: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-gray-500">Event Date</label>
                <input 
                  type="date" 
                  className="w-full bg-transparent border-b border-gray-200 py-3 text-sm focus:outline-none focus:border-gray-900 transition-colors"
                  value={formState.date}
                  onChange={(e) => setFormState({...formState, date: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-gray-500">Event Type</label>
                <select 
                  className="w-full bg-transparent border-b border-gray-200 py-3 text-sm focus:outline-none focus:border-gray-900 transition-colors"
                  value={formState.type}
                  onChange={(e) => setFormState({...formState, type: e.target.value})}
                >
                  <option>Wedding</option>
                  <option>Corporate Gala</option>
                  <option>Product Launch</option>
                  <option>Social Party</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-gray-500">The Vision (Details)</label>
              <textarea 
                rows={4}
                className="w-full bg-transparent border-b border-gray-200 py-3 text-sm focus:outline-none focus:border-gray-900 transition-colors"
                placeholder="DESCRIBE THE SANCTUARY YOU WISH TO CREATE..."
                value={formState.message}
                onChange={(e) => setFormState({...formState, message: e.target.value})}
              ></textarea>
            </div>

            <button 
              type="submit"
              className="w-full py-6 bg-gray-900 text-white text-[10px] uppercase tracking-[0.4em] flex items-center justify-center space-x-3 hover:bg-black transition-all"
            >
              <span>Send Enquiry</span>
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
