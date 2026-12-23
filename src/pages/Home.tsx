import { Link } from 'react-router-dom';
import { Hero } from '../components/Hero';
import { ProjectShowcase } from '../components/ProjectShowcase';
import { DoorParts } from '../components/DoorParts';
import { Testimonials } from '../components/Testimonials';
import { FaqAccordion } from '../components/FaqAccordion';
import { ClosingCall } from '../components/ClosingCall';
import { BUSINESS } from '../data/business';
import { srcSetFor } from '../lib/images';

const FACTS = [
  'You deal with Robert himself, start to finish',
  'Built in his own Portland shop',
  `Licensed, bonded and insured, CCB# ${BUSINESS.ccb}`,
];

const DOOR_STEPS = ['Pick your style, wood and color', 'Type in your sizes', 'Robert checks everything and calls you with a price'];

const DOOR_PHOTOS = [
  { src: '/photos/web/door-components-still-life.jpg', alt: 'Door frame parts and panel laid out on the workbench', label: 'Cut to size' },
  { src: '/photos/web/miter-grooves-detail.jpg', alt: 'Stacked oak frame parts with 45 degree miters', label: 'Ready to join' },
  { src: '/photos/web/pneumatic-clamp-rack.jpg', alt: 'Door glued up in the clamp rack', label: 'Glued and clamped' },
  { src: '/photos/web/orbital-sanding-action.jpg', alt: 'Robert sanding a door panel', label: 'Sanded by hand' },
];

export function Home() {
  return (
    <div className="w-full">
      <Hero />
      <ProjectShowcase />

      {/* Three generations: the shop photo's black is the page's black, so his hands come out of the dark. */}
      <section className="relative overflow-hidden">
        <picture>
          <source type="image/webp" srcSet="/photos/web/fine-joint-chisel-1000.webp 1000w, /photos/web/fine-joint-chisel-1920.webp 1920w" sizes="(max-width: 1023px) 100vw, 74vw" />
          <img
            src="/photos/web/fine-joint-chisel.jpg"
            srcSet={srcSetFor('/photos/web/fine-joint-chisel.jpg')}
            sizes="(max-width: 1023px) 100vw, 74vw"
            alt="Robert tapping a door joint together by hand in the shop"
            loading="lazy"
            className="w-full aspect-[5/4] object-cover object-[42%_50%] lg:aspect-auto lg:absolute lg:inset-y-0 lg:right-0 lg:w-[74%] lg:h-full lg:object-[12%_50%]"
          />
        </picture>
        <div className="absolute inset-x-0 top-0 h-28 lg:h-40 bg-[linear-gradient(#131313,rgb(19_19_19/0))]" />
        <div className="hidden lg:block absolute inset-y-0 left-[26%] w-[30%] bg-[linear-gradient(to_right,#131313,rgb(19_19_19/0))]" />
        <div className="hidden lg:block absolute inset-x-0 bottom-0 h-44 bg-[linear-gradient(to_top,#131313,rgb(19_19_19/0))]" />

        <div className="relative max-w-[1440px] mx-auto px-6 md:px-12 pt-10 pb-20 lg:py-0 lg:min-h-[860px] flex flex-col justify-center">
          <div className="max-w-xl">
            <h2 className="font-serif text-[2.3rem] sm:text-[2.6rem] md:text-6xl xl:text-[4rem] uppercase leading-[0.98]">
              Three Generations <span className="text-royal-gold block whitespace-nowrap">of Woodworkers</span>
            </h2>
            <p className="mt-7 text-lg md:text-xl text-gray-200 leading-relaxed">
              Robert's grandfather built cabinets in Romania. Robert grew up helping his dad in the shop, and he's been doing
              this work for over 15 years. Today he builds for homes and businesses all over Portland.
            </p>
            <ul className="mt-9 max-w-md">
              {FACTS.map(fact => <li key={fact} className="border-t border-royal-border last:border-b py-3.5 text-gray-200">{fact}</li>)}
            </ul>
            <div className="mt-9"><Link to="/about" className="btn btn-line">Meet Robert</Link></div>
          </div>
        </div>
      </section>

      {/* Estimate fee credit */}
      <section className="py-20 md:py-28">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="border-y border-royal-gold/55 py-12 md:py-16 grid gap-8 lg:grid-cols-12 lg:gap-16 lg:items-center">
            <h2 className="lg:col-span-5 font-serif text-4xl md:text-5xl uppercase leading-[1.02]">Your Estimate <span className="text-royal-gold">Pays for Itself</span></h2>
            <p className="lg:col-span-4 text-lg md:text-xl text-gray-200 leading-relaxed">
              Robert's on-site estimate is $150. If you go ahead with the project, <strong className="text-white font-semibold">that $150 is credited toward it.</strong>
            </p>
            <div className="lg:col-span-3 lg:text-right"><Link to="/booking" className="btn btn-gold w-full sm:w-auto">Book an Estimate</Link></div>
          </div>
        </div>
      </section>

      {/* Custom doors: made-to-order line */}
      <section className="pb-20 md:pb-28 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid lg:grid-cols-2 gap-x-16 items-center">
          <div>
            <h2 className="font-serif text-[2.6rem] md:text-6xl xl:text-7xl uppercase leading-[0.98]">
              Need New Cabinet Doors? <span className="text-royal-gold">Order Them Online.</span>
            </h2>
            <p className="mt-7 text-lg md:text-xl text-gray-200 leading-relaxed max-w-xl">
              Custom cabinet doors, built to order, no remodel needed. Tell us the sizes and the look you want, and Robert
              will check everything and call you with a price before anything is made.
            </p>
            <ol className="mt-9 max-w-xl">
              {DOOR_STEPS.map((step, i) => (
                <li key={step} className="border-t border-royal-border last:border-b py-3.5 flex gap-5 text-gray-200">
                  <span className="font-serif text-xl leading-snug text-royal-gold w-4 shrink-0">{i + 1}</span>{step}
                </li>
              ))}
            </ol>
            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <Link to="/order" className="btn btn-gold">Order Custom Doors</Link>
              <Link to="/services" className="btn btn-line">See How They're Made</Link>
            </div>
          </div>
          <DoorParts />
        </div>

        <ul tabIndex={0} aria-label="How a cabinet door is made" className="mt-14 md:mt-20 flex gap-2 overflow-x-auto snap-x snap-mandatory scroll-px-6 px-6 md:px-0 md:overflow-visible">
          {DOOR_PHOTOS.map((photo, i) => (
            <li key={photo.src} className={`relative shrink-0 snap-start w-[76vw] md:w-auto md:shrink h-[300px] md:h-[clamp(260px,27vw,420px)] ${i % 3 === 0 ? 'md:flex-[1.35]' : 'md:flex-1'}`}>
              <img src={photo.src} srcSet={srcSetFor(photo.src)} sizes="(max-width: 767px) 76vw, 32vw" alt={photo.alt} loading="lazy" className="w-full h-full object-cover" />
              <p className="absolute inset-x-0 bottom-0 px-5 pt-14 pb-4 text-lg text-white bg-[linear-gradient(to_top,rgb(19_19_19/0.88),rgb(19_19_19/0))]">{photo.label}</p>
            </li>
          ))}
        </ul>
      </section>

      <Testimonials />
      <FaqAccordion />
      <ClosingCall />
    </div>
  );
}
