import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone, Mail, MapPin, Clock, Send, CheckCircle, User, FileText, Search, ChevronRight, CalendarCheck, Star, Shield,
} from 'lucide-react';
import { BUSINESS, HOURS, LEAD_SOURCES } from '../data/business';
import { submitToWeb3Forms } from '../lib/submitForm';

// A free way to reach Robert: a question, a quick description, or "here are my photos".
// The paid in-home estimate stays on /booking; this page only sends a message.

type Field = 'name' | 'email' | 'message';
const FIELD_ORDER: Field[] = ['name', 'email', 'message'];
const LABEL_CLASS = 'block text-xs text-royal-text-muted uppercase tracking-wider font-bold mb-1.5';
const INPUT_CLASS = 'w-full bg-transparent border text-white pl-10 pr-4 py-3 focus:outline-none focus:border-royal-gold transition-colors text-base sm:text-sm scroll-mt-28';
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [foundUs, setFoundUs] = useState('');
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [triedSend, setTriedSend] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const fieldRefs = useRef<Partial<Record<Field, HTMLInputElement | HTMLTextAreaElement | null>>>({});

  const errors: Partial<Record<Field, string>> = {};
  if (!name.trim()) errors.name = 'Please enter your name';
  if (!email.trim()) errors.email = 'Please enter your email';
  else if (!EMAIL_OK.test(email.trim())) errors.email = 'Please check your email address';
  if (!message.trim()) errors.message = 'Please write a short message';
  const missing = FIELD_ORDER.filter(f => errors[f]);
  const showError = (f: Field) => (triedSend || touched[f]) && errors[f];
  const touch = (f: Field) => () => setTouched(t => ({ ...t, [f]: true }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    if (missing.length) {
      setTriedSend(true);
      const first = fieldRefs.current[missing[0]];
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      first?.focus({ preventScroll: true });
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await submitToWeb3Forms({
        subject: `Website Message — ${name.trim()}`,
        from_name: name.trim(),
        form: 'Contact page message',
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || 'Not given',
        message: message.trim(),
        found_us: foundUs || 'Not answered',
      });
      setSentTo(name.trim().split(/\s+/)[0]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Something went wrong sending your message.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const photosMailto = `mailto:${BUSINESS.email}?subject=${encodeURIComponent('Photos for my project')}`;

  return (
    <div className="w-full bg-royal-bg text-white min-h-screen">
      {/* Header */}
      <section className="pt-14 pb-10 md:pt-28 md:pb-16 px-6 border-b border-royal-border-light">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-4 text-royal-gold mb-4">
            <div className="w-12 h-[1px] bg-royal-gold" />
            <span className="text-xs font-bold tracking-[0.2em] uppercase">Get in Touch</span>
            <div className="w-12 h-[1px] bg-royal-gold" />
          </div>
          <h1 className="font-serif text-4xl md:text-6xl text-white font-bold tracking-wide uppercase mb-6">
            Contact <span className="text-royal-gold">Royal Brand</span> Woodworking
          </h1>
          <p className="text-royal-text-muted text-sm md:text-base font-light max-w-2xl mx-auto leading-relaxed">
            Have a question about a kitchen, a vanity, a built-in or custom doors? Send Robert a message,
            call him, or find the workshop in Northeast Portland.
          </p>
        </div>
      </section>

      <section className="py-12 md:py-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 items-start">

          {/* How to reach Robert (below the form on phones, where the call bar is always on screen) */}
          <div data-spot="contact" className="order-2 lg:order-1 lg:col-span-2 space-y-4">
            <a href={BUSINESS.phoneHref} className="flex items-center gap-4 p-5 bg-royal-charcoal border border-royal-border hover:border-royal-gold transition-colors">
              <Phone className="w-5 h-5 text-royal-gold shrink-0" />
              <span>
                <span className="block text-xs text-royal-text-muted uppercase tracking-wider font-bold">Call Robert</span>
                <span className="block text-lg text-white font-bold">{BUSINESS.phoneDisplay}</span>
              </span>
            </a>
            <a href={`mailto:${BUSINESS.email}`} className="flex items-center gap-4 p-5 bg-royal-charcoal border border-royal-border hover:border-royal-gold transition-colors">
              <Mail className="w-5 h-5 text-royal-gold shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs text-royal-text-muted uppercase tracking-wider font-bold">Email</span>
                <span className="block text-white text-sm sm:text-base break-all">{BUSINESS.email}</span>
              </span>
            </a>
            <div className="p-5 bg-royal-charcoal border border-royal-border">
              <div className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-royal-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-royal-text-muted uppercase tracking-wider font-bold">Workshop</p>
                  <p className="text-white">{BUSINESS.street}<br />{BUSINESS.cityStateZip}</p>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-sm">
                    <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-royal-gold hover:text-white transition-colors">Directions</a>
                    <a href={BUSINESS.googleProfileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-royal-gold hover:text-white transition-colors">
                      <Star className="w-3.5 h-3.5 fill-royal-gold" /> Google reviews
                    </a>
                  </div>
                </div>
              </div>
              <ul className="mt-5 pt-4 border-t border-royal-border space-y-2 text-sm">
                {HOURS.rows.map(row => (
                  <li key={row.days} className="flex items-center gap-3">
                    <Clock className={`w-3.5 h-3.5 shrink-0 ${row.closed ? 'text-royal-text-muted/70' : 'text-royal-gold'}`} />
                    <span className="flex justify-between w-full">
                      <span className="text-royal-text-muted font-light">{row.days}</span>
                      <span className={`font-light ${row.closed ? 'text-royal-text-muted' : 'text-white'}`}>{row.time}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-5 border border-royal-gold/30 bg-royal-gold/5">
              <p className="text-sm text-white font-bold mb-1">Ready for Robert to measure?</p>
              <p className="text-sm text-royal-text-muted font-light leading-relaxed mb-3">
                Book an in-home estimate. The visit is $150 an hour, and the $150 is credited toward your project if you go ahead.
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                <Link to="/booking" className="inline-flex items-center gap-1 text-royal-gold font-bold hover:text-white transition-colors">
                  <CalendarCheck className="w-4 h-4" /> Book an estimate
                </Link>
                <Link to="/order" className="inline-flex items-center gap-1 text-royal-gold hover:text-white transition-colors">
                  Just need doors? Order online <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            <p className="flex items-center gap-2 text-xs text-royal-text-muted">
              <Shield className="w-3.5 h-3.5 text-royal-gold" /> Licensed · Bonded · Insured · CCB# {BUSINESS.ccb}
            </p>
          </div>

          {/* Message form */}
          <div className="order-1 lg:order-2 lg:col-span-3 bg-royal-charcoal border border-royal-border p-6 md:p-8">
            {sentTo ? (
              <div className="text-center py-8" role="status">
                <div className="w-16 h-16 rounded-full bg-royal-gold/15 flex items-center justify-center mx-auto mb-6 border border-royal-gold/30">
                  <CheckCircle className="w-8 h-8 text-royal-gold" />
                </div>
                <h2 className="font-serif text-2xl md:text-3xl text-white font-bold uppercase tracking-wide mb-3">Message Sent</h2>
                <p className="text-royal-text-muted font-light leading-relaxed max-w-md mx-auto">
                  Thanks, {sentTo}. Robert will get back to you by email or phone. Need him sooner?{' '}
                  <a href={BUSINESS.phoneHref} className="text-royal-gold underline underline-offset-2 hover:text-white">Call {BUSINESS.phoneDisplay}</a>.
                </p>
                <p className="text-royal-text-muted text-sm font-light mt-4">
                  Have photos or measurements? <a href={photosMailto} className="text-royal-gold underline underline-offset-2 hover:text-white">Email them to Robert</a>.
                </p>
              </div>
            ) : (
              <>
                <h2 className="font-serif text-2xl md:text-3xl text-white font-bold uppercase tracking-wide mb-2">Send Robert a Message</h2>
                <p className="text-royal-text-muted text-sm font-light leading-relaxed mb-6">
                  Questions are free. Tell Robert what you have in mind and he&rsquo;ll get back to you by email or phone.
                  Have photos or measurements? <a href={photosMailto} className="text-royal-gold underline underline-offset-2 hover:text-white">Email them to Robert</a>.
                </p>
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className={LABEL_CLASS}>Name <span className="text-royal-gold">*</span></label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-royal-text-muted/50 pointer-events-none" />
                        <input id="contact-name" ref={el => { fieldRefs.current.name = el; }} type="text" name="name" autoComplete="name"
                          required aria-invalid={!!showError('name') || undefined} aria-describedby={showError('name') ? 'contact-name-error' : undefined}
                          value={name} onChange={e => setName(e.target.value)} onBlur={touch('name')} placeholder="Jane Smith"
                          className={`${INPUT_CLASS} ${showError('name') ? 'border-red-400/70' : 'border-royal-border'}`} />
                      </div>
                      {showError('name') && <p id="contact-name-error" className="text-red-300 text-xs mt-1.5">{errors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="contact-email" className={LABEL_CLASS}>Email <span className="text-royal-gold">*</span></label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-royal-text-muted/50 pointer-events-none" />
                        <input id="contact-email" ref={el => { fieldRefs.current.email = el; }} type="email" name="email" autoComplete="email"
                          inputMode="email" spellCheck={false}
                          required aria-invalid={!!showError('email') || undefined} aria-describedby={showError('email') ? 'contact-email-error' : undefined}
                          value={email} onChange={e => setEmail(e.target.value)} onBlur={touch('email')} placeholder="you@example.com"
                          className={`${INPUT_CLASS} ${showError('email') ? 'border-red-400/70' : 'border-royal-border'}`} />
                      </div>
                      {showError('email') && <p id="contact-email-error" className="text-red-300 text-xs mt-1.5">{errors.email}</p>}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-phone" className={LABEL_CLASS}>Phone <span className="normal-case font-normal tracking-normal">(optional)</span></label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-royal-text-muted/50 pointer-events-none" />
                      <input id="contact-phone" type="tel" name="tel" autoComplete="tel" inputMode="tel"
                        value={phone} onChange={e => setPhone(e.target.value)} placeholder="(503) 555-0123"
                        className={`${INPUT_CLASS} border-royal-border`} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="contact-message" className={LABEL_CLASS}>Message <span className="text-royal-gold">*</span></label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-3 w-4 h-4 text-royal-text-muted/50 pointer-events-none" />
                      <textarea id="contact-message" ref={el => { fieldRefs.current.message = el; }} name="message" rows={5}
                        required aria-invalid={!!showError('message') || undefined} aria-describedby={showError('message') ? 'contact-message-error' : undefined}
                        value={message} onChange={e => setMessage(e.target.value)} onBlur={touch('message')}
                        placeholder="What are you thinking of building? A rough size, the room, the wood you like."
                        className={`${INPUT_CLASS} resize-none ${showError('message') ? 'border-red-400/70' : 'border-royal-border'}`} />
                    </div>
                    {showError('message') && <p id="contact-message-error" className="text-red-300 text-xs mt-1.5">{errors.message}</p>}
                  </div>
                  <div>
                    <label htmlFor="contact-found-us" className={LABEL_CLASS}>How did you find us? <span className="normal-case font-normal tracking-normal">(optional)</span></label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-royal-text-muted/50 pointer-events-none" />
                      <select id="contact-found-us" value={foundUs} onChange={e => setFoundUs(e.target.value)}
                        className={`w-full bg-royal-charcoal border border-royal-border pl-10 pr-10 py-3 focus:outline-none focus:border-royal-gold transition-colors text-base sm:text-sm appearance-none cursor-pointer ${foundUs ? 'text-white' : 'text-royal-text-muted'}`}>
                        <option value="">Choose one</option>
                        {LEAD_SOURCES.map(s => <option key={s} value={s} className="text-white">{s}</option>)}
                      </select>
                      <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 w-4 h-4 text-royal-text-muted pointer-events-none" />
                    </div>
                  </div>

                  {triedSend && missing.length > 0 && (
                    <p className="p-3 border border-red-400/40 bg-red-400/5 text-red-200 text-xs" role="alert">
                      Please fill in the fields marked above.
                    </p>
                  )}
                  {submitError && (
                    <p className="p-3 border border-red-400/40 bg-red-400/5 text-red-200 text-xs" role="alert">{submitError}</p>
                  )}
                  <button type="submit" disabled={isSubmitting}
                    className="w-full py-4 font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 bg-royal-gold text-royal-charcoal hover:bg-white hover:text-black cursor-pointer disabled:opacity-60 disabled:cursor-wait">
                    <Send className="w-4 h-4" /> {isSubmitting ? 'Sending…' : 'Send Message'}
                  </button>
                  <p className="text-center text-xs text-royal-text-muted tracking-wide">Free to ask · No commitment</p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
