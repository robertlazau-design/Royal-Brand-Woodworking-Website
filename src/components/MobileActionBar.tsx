import { Link, useLocation } from 'react-router-dom';
import { Phone, CalendarCheck } from 'lucide-react';
import { BUSINESS } from '../data/business';

// Pages that already have their own main action.
const HIDDEN_ON = ['/booking', '/order'];

export function useShowMobileActionBar() {
  const { pathname } = useLocation();
  return !HIDDEN_ON.includes(pathname);
}

// Phones only: call or book is always one tap away.
export function MobileActionBar() {
  if (!useShowMobileActionBar()) return null;
  return (
    <div data-spot="mobile-bar" className="md:hidden print:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-2 gap-2 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] bg-royal-bg border-t border-royal-border">
      <a href={BUSINESS.phoneHref} className="flex items-center justify-center gap-2 min-h-12 border border-royal-gold/60 text-royal-gold font-semibold text-base">
        <Phone className="w-4 h-4" /> Call
      </a>
      <Link to="/booking" className="flex items-center justify-center gap-2 min-h-12 bg-royal-gold text-[#17130e] font-semibold text-base">
        <CalendarCheck className="w-4 h-4" /> Book Estimate
      </Link>
    </div>
  );
}
