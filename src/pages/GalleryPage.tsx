import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import { GALLERY_CATEGORIES, GALLERY_PHOTOS, SERVICE_PAGE_FOR, type GalleryCategory } from '../data/gallery';
import { Lightbox } from '../components/Lightbox';
import { BUSINESS } from '../data/business';

const FILTERS: { id: GalleryCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  ...GALLERY_CATEGORIES.map(c => ({ id: c.id, label: c.title.replace(/ Remodels| & Carpentry/, '') })),
];

export function GalleryPage() {
  // ?c=kitchens opens the page already filtered (used by the home page "See all" link).
  const [params] = useSearchParams();
  const fromUrl = params.get('c');
  const [filter, setFilter] = useState<GalleryCategory | 'all'>(
    GALLERY_CATEGORIES.some(c => c.id === fromUrl) ? (fromUrl as GalleryCategory) : 'all',
  );
  const [open, setOpen] = useState<number | null>(null);
  const photos = filter === 'all' ? GALLERY_PHOTOS : GALLERY_PHOTOS.filter(p => p.category === filter);
  const current = FILTERS.find(f => f.id === filter)!;

  return (
    <div className="w-full bg-royal-bg text-white">
      <section className="pt-14 pb-10 md:pt-24 md:pb-14 px-6 text-center border-b border-royal-border-light">
        <p className="text-royal-gold text-xs font-bold uppercase tracking-[0.2em] mb-3">Our Work</p>
        <h1 className="font-serif text-4xl md:text-6xl font-bold uppercase tracking-widest mb-4">
          Project <span className="text-royal-gold">Gallery</span>
        </h1>
        <p className="text-gray-300 text-base max-w-xl mx-auto">
          Kitchens, bathrooms, furniture and built-ins Robert has made for homes around Portland. Tap any photo to see it bigger.
        </p>
      </section>

      <section className="py-8 md:py-14 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Category filter — scrolls sideways on small phones */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center" role="tablist">
            {FILTERS.map(f => {
              const n = f.id === 'all' ? GALLERY_PHOTOS.length : GALLERY_PHOTOS.filter(p => p.category === f.id).length;
              const active = filter === f.id;
              return (
                <button key={f.id} role="tab" aria-selected={active} onClick={() => setFilter(f.id)}
                  className={`shrink-0 px-5 py-3 text-sm font-bold uppercase tracking-wider border transition-colors ${
                    active ? 'bg-royal-gold border-royal-gold text-royal-charcoal' : 'border-royal-border text-gray-300 hover:border-royal-gold hover:text-white'}`}>
                  {f.label} <span className={active ? 'text-white/80' : 'text-royal-text-muted'}>({n})</span>
                </button>
              );
            })}
          </div>

          {photos.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-4 sm:gap-x-3 sm:gap-y-5">
              {photos.map((p, i) => (
                <figure key={p.src}>
                  <button onClick={() => setOpen(i)} className="relative block w-full aspect-square overflow-hidden bg-royal-charcoal group">
                    <img src={p.thumb} alt={p.alt} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </button>
                  {/* The same words as the photo's alt text, shown for everyone; hidden from
                      screen readers so they don't hear it twice. */}
                  <figcaption aria-hidden="true" className="mt-1.5 text-xs text-royal-text-muted leading-snug">{p.alt}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="text-center text-royal-text-muted py-16">Photos coming soon.</p>
          )}

          {/* What each room's work is, with a link to its service page. */}
          <div className="mt-14 pt-10 border-t border-royal-border-light">
            <h2 className="font-serif text-2xl md:text-3xl font-bold uppercase tracking-wide text-center mb-8">
              What Robert <span className="text-royal-gold">Builds</span>
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {GALLERY_CATEGORIES.map(c => {
                const page = SERVICE_PAGE_FOR[c.id];
                return (
                  <div key={c.id} className="bg-royal-charcoal border border-royal-border p-5">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">{c.title}</h3>
                    <p className="text-sm text-royal-text-muted leading-relaxed">{c.text}</p>
                    <Link to={page ? page.to : '/services'}
                      className="inline-block mt-3 py-2 text-royal-gold text-xs font-bold uppercase tracking-[0.15em] hover:text-white transition-colors">
                      {page ? page.label : 'All services'} &rarr;
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-10 text-center space-y-4">
            <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-royal-gold font-bold text-sm uppercase tracking-wider py-3 hover:text-white">
              <Instagram className="w-4 h-4" /> More on Instagram<span className="hidden sm:inline"> {BUSINESS.instagramHandle}</span>
            </a>
            <div>
              <Link to="/booking" className="inline-block px-8 py-4 bg-royal-gold text-royal-charcoal font-bold text-sm uppercase tracking-wider hover:bg-white hover:text-royal-charcoal transition-all">
                Start Your Project
              </Link>
            </div>
          </div>
        </div>
      </section>

      {open !== null && (
        <Lightbox photos={photos} startIndex={open} title={current.id === 'all' ? 'Our Work' : current.label} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}
