
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const navLinks = [
    { name: 'Sanctuary', path: '/' },
    { name: 'Visionary', path: '/about' },
    { name: 'Atelier', path: '/services' },
    { name: 'Legacy', path: '/gallery' },
    { name: 'Connection', path: '/contact' },
  ];

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 px-6 md:px-12 py-4 ${
        scrolled ? 'bg-white/80 backdrop-blur-md shadow-sm py-3' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="group">
          <h1 className="text-2xl md:text-3xl font-light tracking-[0.3em] group-hover:opacity-70 transition-opacity">
            SKNOWHITE
          </h1>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex space-x-12">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.path}
              className={`text-xs uppercase tracking-[0.2em] hover:opacity-50 transition-opacity font-medium ${
                location.pathname === link.path ? 'border-b border-gray-900 pb-1' : ''
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden p-2" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      <div 
        className={`fixed inset-0 bg-white z-[60] transition-transform duration-500 md:hidden ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col items-center justify-center h-full space-y-8 p-12">
          <button 
            className="absolute top-6 right-6 p-2"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={32} />
          </button>
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              to={link.path}
              className="text-2xl serif italic tracking-wider hover:text-gray-400 transition-colors"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-12 flex flex-col items-center text-center space-y-2">
            <span className="text-[10px] uppercase tracking-[0.4em] text-gray-400">South Africa</span>
            <span className="text-sm">+27 76 724 4492</span>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
