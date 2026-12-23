import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { BUSINESS } from '../data/business';

export function Hero() {
  return (
    <section id="overview" className="relative w-full overflow-hidden bg-royal-bg md:h-[calc(100svh-5rem)] md:min-h-[600px] md:max-h-[980px] flex flex-col md:justify-end">
      {/* Phones: the kitchen sits on top and fades into the page. Desktop: it fills the whole screen. */}
      <div className="relative h-[42svh] min-h-[280px] max-h-[460px] md:absolute md:inset-0 md:h-auto md:max-h-none overflow-hidden">
        <div className="lights-up absolute inset-0">
          {/* WebP first (a 1200 px size covers phones with sharp screens); the JPGs stay as the fallback. */}
          <picture className="block w-full h-full">
            <source
              type="image/webp"
              srcSet="/photos/web/kitchen-hero-800.webp 800w, /photos/web/kitchen-hero-1200.webp 1200w, /photos/web/kitchen-hero-1920.webp 1920w"
              sizes="100vw"
            />
            <img
              src="/photos/web/kitchen-hero.jpg"
              srcSet="/photos/web/kitchen-hero-sm.jpg 800w, /photos/web/kitchen-hero.jpg 1920w"
              sizes="100vw"
              alt="Custom kitchen by Royal Brand Woodworking: wood cabinetry, a long island with a white countertop and a panel-front fridge"
              className="w-full h-full object-cover object-[50%_62%]"
              loading="eager"
              fetchPriority="high"
            />
          </picture>
          {/* Optional hero video (set BUSINESS.heroVideo). The photo above stays as
              the poster and the fallback; people who prefer reduced motion keep the photo. */}
          {BUSINESS.heroVideo && (
            <video
              className="absolute inset-0 w-full h-full object-cover object-[50%_62%] motion-reduce:hidden"
              src={BUSINESS.heroVideo}
              poster="/photos/web/kitchen-hero.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
            />
          )}
        </div>
        {/* Shade only where the words sit, so the kitchen keeps its color. */}
        <div className="absolute inset-0 hidden md:block bg-[linear-gradient(to_top,#131313_0%,rgb(19_19_19/0.88)_20%,rgb(19_19_19/0.62)_38%,rgb(19_19_19/0.12)_58%,rgb(19_19_19/0)_68%),linear-gradient(to_right,rgb(19_19_19/0.42)_0%,rgb(19_19_19/0)_46%)]" />
        <div className="absolute inset-0 md:hidden bg-[linear-gradient(to_top,#131313_0%,rgb(19_19_19/0)_42%)]" />
      </div>

      <div className="relative w-full max-w-[1440px] mx-auto px-6 md:px-12 -mt-12 md:mt-0 pb-12 md:pb-14">
        {/* "Portland, Oregon" sits inside the h1 so the page's main heading names the city. */}
        <h1 className="font-serif text-white uppercase leading-[0.98] text-[clamp(2.55rem,11.2vw,3.6rem)] md:text-[clamp(3.5rem,min(6.6vw,12.4svh),7rem)]">
          <span className="block font-sans normal-case tracking-normal font-medium text-white text-lg md:text-xl leading-6 mb-4 md:mb-5">Portland, Oregon</span>
          <span className="block">Custom Cabinets</span>
          <span className="block">&amp; Furniture, <span className="text-royal-gold md:whitespace-nowrap">Built by Hand.</span></span>
        </h1>

        <div className="mt-6 md:mt-9 grid gap-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="max-w-xl">
            <p className="text-lg md:text-xl text-gray-200 leading-relaxed">
              Kitchens, bathrooms and furniture made by Robert Burlacu, a third-generation woodworker, in his Portland shop.
            </p>
            <p className="mt-4 flex items-center gap-3 text-base text-gray-200">
              <span className="flex gap-0.5" aria-hidden="true">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-royal-gold text-royal-gold" />)}
              </span>
              5-star reviews on Google
            </p>
          </div>
          <div>
            {/* Phones have Call and Book in the bar at the bottom of the screen already. */}
            <div className="hidden md:flex gap-3">
              <Link to="/booking" className="btn btn-gold">Book an Estimate</Link>
              <a href={BUSINESS.phoneHref} data-spot="hero" className="btn btn-line md:bg-royal-bg/45">Call {BUSINESS.phoneDisplay}</a>
            </div>
            <p className="md:mt-4 text-base text-gray-200">
              Just need new cabinet doors?{' '}
              <Link to="/order" className="link-gold inline-block py-1.5">Order online</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
