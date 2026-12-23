import { Link } from 'react-router-dom';
import { BUSINESS, HOURS } from '../data/business';
import { srcSetFor } from '../lib/images';

// The last thing on a page: Robert checking a cut list, and his number big enough to tap.
export function ClosingCall() {
  return (
    <section data-spot="bottom" className="relative overflow-hidden">
      <picture>
        <source type="image/webp" srcSet="/photos/web/measuring-cutlist-1000.webp 1000w, /photos/web/measuring-cutlist-1920.webp 1920w" sizes="100vw" />
        <img
          src="/photos/web/measuring-cutlist.jpg"
          srcSet={srcSetFor('/photos/web/measuring-cutlist.jpg')}
          sizes="100vw"
          alt="Robert checking cut parts against his list on the bench"
          loading="lazy"
          className="w-full aspect-[5/4] object-cover object-[62%_50%] md:aspect-auto md:absolute md:inset-y-0 md:right-0 md:w-[82%] md:h-full"
        />
      </picture>
      <div className="absolute inset-x-0 top-0 h-24 bg-[linear-gradient(#131313,rgb(19_19_19/0))]" />
      <div className="hidden md:block absolute inset-y-0 left-[18%] w-[42%] bg-[linear-gradient(to_right,#131313,rgb(19_19_19/0))]" />
      <div className="hidden md:block absolute inset-x-0 bottom-0 h-56 bg-[linear-gradient(to_top,#131313_10%,rgb(19_19_19/0))]" />

      <div className="relative max-w-[1440px] mx-auto px-6 md:px-12 pt-8 pb-20 md:py-0 md:min-h-[760px] flex flex-col justify-center">
        <h2 className="font-serif text-[2.6rem] md:text-6xl uppercase leading-[0.98]">Ready to <span className="text-royal-gold">Get Started?</span></h2>
        <p className="mt-5 text-lg md:text-xl text-gray-200 leading-relaxed max-w-sm">Give Robert a call, or book a time for him to come take a look.</p>
        <a href={BUSINESS.phoneHref} className="mt-7 -ml-0.5 font-serif text-white hover:text-royal-gold transition-colors whitespace-nowrap leading-none text-[clamp(2.5rem,11.6vw,3.9rem)] md:text-[clamp(4rem,7.4vw,7.2rem)]">{BUSINESS.phoneDisplay}</a>
        <div className="mt-9"><Link to="/booking" className="btn btn-gold w-full sm:w-auto">Book an Estimate</Link></div>
        <p className="mt-7 text-gray-200">{HOURS.short}. {HOURS.evenings}.</p>
      </div>
    </section>
  );
}
