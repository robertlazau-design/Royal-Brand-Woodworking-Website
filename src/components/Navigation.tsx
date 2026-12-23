import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone } from 'lucide-react';
import { BUSINESS } from '../data/business';
import { RoyalLogo } from './RoyalLogo';
import { useDialog } from '../lib/useDialog';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Custom Doors', href: '/order' },
  { label: 'Contact', href: '/contact' },
];

export function Navigation() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  // Keyboard: Tab cycles through the bar and the open menu, Escape closes it.
  const navRef = useRef<HTMLElement>(null);
  useDialog(mobileOpen, navRef, () => setMobileOpen(false));

  // Phone menu: close on any navigation, and stop the page scrolling underneath while it's open.
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav ref={navRef} className={`print:hidden sticky top-0 z-50 w-full border-b transition-colors duration-300 h-20 px-6 md:px-12 flex items-center ${
      scrolled
        ? 'bg-royal-bg border-royal-border'
        : 'bg-royal-bg border-transparent'
    }`}>
      <div className="w-full max-w-[1344px] mx-auto flex items-center justify-between">
        
        {/* Logo */}
        <div className="flex-shrink-0">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <RoyalLogo />
          </Link>
        </div>

        {/* Desktop Links */}
        <div className="hidden lg:flex items-center justify-center gap-6 xl:gap-9 flex-1 px-4">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.href;
            return (
              <Link
                key={link.href}
                to={link.href}
                className={`nav-link-underline whitespace-nowrap text-base font-medium transition-colors relative py-2 ${
                  isActive
                    ? 'text-white'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1px] bg-royal-gold" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Desktop CTA */}
        <div className="hidden lg:flex flex-shrink-0 items-center gap-5">
          <a href={BUSINESS.phoneHref} className="hidden xl:block py-2 text-white text-base font-semibold hover:text-royal-gold transition-colors">
            {BUSINESS.phoneDisplay}
          </a>
          <Link to="/booking" className="btn btn-gold !min-h-12 !px-6 !text-base">
            Book an Estimate
          </Link>
        </div>

        {/* Mobile: call + menu */}
        <div className="lg:hidden flex items-center gap-1">
        <a href={BUSINESS.phoneHref} aria-label={`Call ${BUSINESS.phoneDisplay}`} className="w-12 h-12 inline-flex items-center justify-center text-royal-gold">
          <Phone className="w-6 h-6" strokeWidth={1.75} />
        </a>
        <button 
          className="flex-shrink-0 w-12 h-12 inline-flex items-center justify-center -mr-3"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X className="w-7 h-7 text-white" strokeWidth={1.75} /> : <Menu className="w-7 h-7 text-white" strokeWidth={1.75} />}
        </button>
        </div>

      </div>

      {/* Tap outside the phone menu to close it */}
      {/* (Rendered on <body>: the nav's blur effect would otherwise shrink a fixed overlay to the nav's size.) */}
      {mobileOpen && createPortal(
        <div className="lg:hidden fixed inset-0 bg-black/60 z-40" onClick={() => setMobileOpen(false)} aria-hidden />,
        document.body,
      )}

      {/* Mobile Nav Menu */}
      {/* Closed: inert so its links drop out of the Tab order. */}
      <div id="mobile-menu" inert={!mobileOpen} className={`lg:hidden absolute top-full left-0 w-full bg-royal-bg border-b border-royal-border overflow-hidden transition-all duration-300 ease-out ${
        mobileOpen ? 'max-h-[620px] opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="px-6 pt-2 pb-7">
          {navLinks.map((link, idx) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => setMobileOpen(false)}
              data-autofocus={idx === 0 ? true : undefined}
              className={`flex items-center justify-between py-3.5 border-b border-royal-border-light font-serif text-2xl transition-colors ${
                location.pathname === link.href
                  ? 'text-royal-gold'
                  : 'text-white hover:text-royal-gold'
              }`}
            >
              <span>{link.label}</span>
            </Link>
          ))}
          <div className="pt-6">
            <Link to="/booking" onClick={() => setMobileOpen(false)} className="btn btn-gold w-full">
              Book an Estimate
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
