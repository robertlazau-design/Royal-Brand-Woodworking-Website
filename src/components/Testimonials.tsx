import { useState } from 'react';
import { Star } from 'lucide-react';
import { BUSINESS } from '../data/business';
import { REVIEWS, type Review } from '../data/reviews';

// The one set large. Everyone else's full review follows, nothing cut short.
const LEAD = 'Catherine Malmin';
const lead = REVIEWS.find(r => r.name === LEAD) ?? REVIEWS[0];
const rest = REVIEWS.filter(r => r !== lead);

const By = ({ review }: { review: Review }) => (
  <figcaption className="mt-3"><span className="font-semibold text-royal-gold">{review.name}</span> <span className="text-royal-text-muted">{review.role}</span></figcaption>
);

export function Testimonials() {
  const [all, setAll] = useState(false);
  return (
    <section id="testimonials" className="py-20 md:py-32 bg-royal-charcoal">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-12 md:mb-20">
          <h2 className="font-serif text-[2.6rem] md:text-6xl uppercase leading-[0.98]">What Customers <span className="text-royal-gold">Say</span></h2>
          <p className="text-gray-200 md:text-right">
            <span className="flex gap-1 mb-2 md:justify-end" role="img" aria-label="5 out of 5 stars">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-royal-gold text-royal-gold" />)}
            </span>
            Real reviews from <a href={BUSINESS.googleProfileUrl} target="_blank" rel="noopener noreferrer" className="link-gold inline-block py-1">Robert's customers on Google</a>
          </p>
        </div>

        <figure className="max-w-5xl">
          <blockquote className="font-serif text-white text-[1.85rem] md:text-5xl leading-[1.22] md:leading-[1.16] text-pretty">“{lead.quote}”</blockquote>
          <div className="text-lg"><By review={lead} /></div>
        </figure>

        <div className="mt-14 md:mt-24 md:columns-2 xl:columns-3 gap-x-14">
          {rest.map((r, i) => (
            <figure key={r.name} className={`break-inside-avoid border-t border-royal-border pt-6 pb-10 ${!all && i > 1 ? 'max-md:hidden' : ''}`}>
              <blockquote className="text-gray-200 leading-relaxed">“{r.quote}”</blockquote>
              <By review={r} />
            </figure>
          ))}
        </div>
        {!all && <button type="button" onClick={() => setAll(true)} className="btn btn-line w-full md:hidden">Read all {REVIEWS.length} reviews</button>}
      </div>
    </section>
  );
}
