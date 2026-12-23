import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GALLERY_CATEGORIES, SERVICE_PAGE_FOR, photosFor, type GalleryCategory } from '../data/gallery';
import { srcSetFor } from '../lib/images';

const SHORT_NAME: Record<GalleryCategory, string> = { kitchens: 'kitchen', bathrooms: 'bathroom', furniture: 'furniture', 'built-ins': 'built-in' };

// The first kitchen in the gallery is the one already filling the hero, so start on another.
const START: Partial<Record<GalleryCategory, string>> = { kitchens: 'kitchen-sage-green-1909' };
const startIndex = (id: GalleryCategory) => Math.max(0, photosFor(id).findIndex(p => START[id] && p.src.includes(START[id]!)));

// Home page: one big photo and four lines of work. Picking a line shows that work in the same frame;
// the arrows (or a swipe) step through it.
export function ProjectShowcase() {
  const [active, setActive] = useState<GalleryCategory>('kitchens');
  const [index, setIndex] = useState(() => startIndex('kitchens'));
  const frameRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const photos = photosFor(active);
  const count = photos.length;
  const current = photos[index];
  const go = (delta: number) => setIndex(i => (i + delta + count) % count);

  // Warm the cache for the next photo so stepping through feels instant.
  useEffect(() => {
    if (count > 1) new Image().src = photos[(index + 1) % count].src;
  }, [active, index, count]); // eslint-disable-line react-hooks/exhaustive-deps

  function choose(id: GalleryCategory) {
    setActive(id);
    setIndex(startIndex(id));
    // On phones the photo can be scrolled off the top: bring it back into view.
    const top = frameRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 70) frameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return (
    <section id="work" className="pt-20 pb-20 md:pt-32 md:pb-32">
      <div className="max-w-[1440px] mx-auto md:px-12 grid lg:grid-cols-12 gap-x-16 gap-y-8 items-start">
        <h2 className="font-serif text-4xl md:text-6xl uppercase leading-none px-6 md:px-0 lg:hidden">What Robert <span className="text-royal-gold">Builds</span></h2>

        <div className="lg:col-span-8 lg:order-2">
          <div
            ref={frameRef}
            className="relative aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:h-[min(76svh,720px)] lg:min-h-[540px] overflow-hidden bg-royal-charcoal"
            onTouchStart={e => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={e => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <img
              key={current.src}
              src={current.src}
              srcSet={srcSetFor(current.src)}
              sizes="(max-width: 1023px) 100vw, 62vw"
              alt={current.alt}
              className="w-full h-full object-cover animate-fade-in"
              loading="lazy"
            />
          </div>
          <div className="flex items-start justify-between gap-6 pt-4 px-6 md:px-0">
            {/* The same words as the photo's alt text, so screen readers don't need them twice. */}
            <p aria-hidden="true" className="text-base text-gray-200 pt-2.5 leading-snug">{current.alt}</p>
            <div className="flex items-center shrink-0">
              <span className="text-base text-royal-text-muted tabular-nums mr-2" aria-live="polite">{index + 1} of {count}</span>
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="w-12 h-12 inline-flex items-center justify-center text-white hover:text-royal-gold transition-colors"><ArrowLeft className="w-6 h-6" strokeWidth={1.5} /></button>
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className="w-12 h-12 inline-flex items-center justify-center text-white hover:text-royal-gold transition-colors -mr-3"><ArrowRight className="w-6 h-6" strokeWidth={1.5} /></button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 lg:order-1 px-6 md:px-0">
          <h2 className="font-serif text-6xl xl:text-7xl uppercase leading-[0.96] mb-12 hidden lg:block">What Robert <span className="text-royal-gold">Builds</span></h2>
          <div>
          {GALLERY_CATEGORIES.map(c => {
            const open = active === c.id;
            const page = SERVICE_PAGE_FOR[c.id];
            return (
              <div key={c.id} className="border-t border-royal-border last:border-b">
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`work-${c.id}`}
                    onClick={() => choose(c.id)}
                    className={`w-full text-left font-serif text-[1.7rem] md:text-3xl leading-tight py-4 transition-colors ${open ? 'text-royal-gold' : 'text-white hover:text-royal-gold'}`}
                  >
                    {c.title}
                  </button>
                </h3>
                {/* Every line's links stay in the page's HTML, open or not, so search engines follow them from the home page. */}
                <div id={`work-${c.id}`} inert={!open} className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                    <p className="text-gray-200 leading-relaxed max-w-md">{c.text}</p>
                    <p className="flex flex-wrap gap-x-6 pt-1 pb-5">
                      {page && <Link to={page.to} className="link-gold inline-block py-2">{page.label}</Link>}
                      <Link to={`/gallery?c=${c.id}`} className="link-gold inline-block py-2">All {photosFor(c.id).length} {SHORT_NAME[c.id]} photos</Link>
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
          </div>
          <p className="pt-5"><Link to="/services" className="link-gold inline-block py-2">All services</Link></p>
        </div>
      </div>
    </section>
  );
}
