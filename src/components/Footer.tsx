import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RoyalLogo } from './RoyalLogo';
import { BUSINESS, HOURS } from '../data/business';
import { useDialog } from '../lib/useDialog';
import { X } from 'lucide-react';

const FOOTER_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Kitchen Cabinets', to: '/kitchen-cabinets' },
  { label: 'Bathroom Vanities', to: '/bathroom-vanities' },
  { label: 'Custom Cabinets', to: '/custom-cabinets' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Custom Doors', to: '/order' },
  { label: 'Book an Estimate', to: '/booking' },
  { label: 'Contact', to: '/contact' },
];

export function Footer() {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const legalRef = useRef<HTMLDivElement>(null);
  useDialog(legalModal !== null, legalRef, () => setLegalModal(null));
  useEffect(() => {
    if (!legalModal) return;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [legalModal]);

  return (
    <>
      <footer id="heritage" className="print:hidden bg-royal-bg text-white">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <div className="border-t border-royal-border pt-12 pb-10 md:pt-16 grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Link to="/" className="inline-block"><RoyalLogo /></Link>
              <p className="mt-6 text-gray-300 leading-relaxed max-w-sm">
                Third-generation woodworker Robert Burlacu builds kitchens, bathrooms, built-ins and handmade furniture for Portland homes and businesses, plus custom doors made to order.
              </p>
              <p className="mt-5 text-gray-300">Licensed, bonded and insured<br />CCB# {BUSINESS.ccb}</p>
            </div>

            <ul className="lg:col-span-4 grid grid-cols-2 gap-x-6 content-start">
              {FOOTER_LINKS.map(link => (
                <li key={link.to}><Link to={link.to} className="inline-block py-2 text-gray-300 hover:text-royal-gold transition-colors">{link.label}</Link></li>
              ))}
            </ul>

            <div className="lg:col-span-4 lg:pl-8 text-gray-300">
              <p><a href={BUSINESS.phoneHref} className="inline-block py-1.5 font-serif text-3xl text-white hover:text-royal-gold transition-colors">{BUSINESS.phoneDisplay}</a></p>
              <p><a href={`mailto:${BUSINESS.email}`} className="link-gold inline-block py-1.5 break-all">{BUSINESS.email}</a></p>
              <p><a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" className="link-gold inline-block py-1.5">{BUSINESS.instagramHandle}</a></p>
              <p className="mt-3"><a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 hover:text-royal-gold transition-colors">{BUSINESS.street}<br />{BUSINESS.cityStateZip}</a></p>
              <dl className="mt-3 max-w-xs">
                {HOURS.rows.map(row => (
                  <div key={row.days} className="flex justify-between gap-6 py-1"><dt>{row.days}</dt><dd className="text-white">{row.time}</dd></div>
                ))}
              </dl>
            </div>
          </div>

          <div className="border-t border-royal-border-light py-6 flex flex-col md:flex-row md:items-center justify-between gap-x-6 gap-y-2 text-royal-text-muted text-[0.9375rem]">
            <p>&copy; {new Date().getFullYear()} Royal Brand Woodworking. All rights reserved.</p>
            <div className="flex gap-7">
              <button onClick={() => setLegalModal('privacy')} className="py-2.5 hover:text-royal-gold transition-colors">Privacy Policy</button>
              <button onClick={() => setLegalModal('terms')} className="py-2.5 hover:text-royal-gold transition-colors">Terms of Service</button>
            </div>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setLegalModal(null)} />
          <div ref={legalRef} role="dialog" aria-modal="true" aria-labelledby="legal-title" tabIndex={-1} className="bg-royal-charcoal border border-royal-border w-full max-w-2xl max-h-[80vh] overflow-y-auto relative z-10 shadow-2xl outline-none">
            <div className="sticky top-0 bg-royal-charcoal border-b border-royal-border p-6 flex items-center justify-between z-20">
              <h2 id="legal-title" className="font-serif text-2xl text-white uppercase tracking-wider font-bold">
                {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
              </h2>
              <button onClick={() => setLegalModal(null)} aria-label="Close" className="p-2 text-royal-text-muted hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 md:p-8 space-y-6 text-royal-text-muted text-sm font-light leading-relaxed">
              {legalModal === 'privacy' ? (
                <>
                  <p><strong className="text-white">1. Information We Collect</strong><br/>We collect information you provide directly to us when you request an estimate, contact us, or otherwise communicate with us. This may include your name, email address, phone number, and project details.</p>
                  <p><strong className="text-white">2. How We Use Your Information</strong><br/>We use the information we collect to provide, maintain, and improve our services, communicate with you about your projects, send estimates and invoices, and respond to your inquiries.</p>
                  <p><strong className="text-white">3. Information Sharing</strong><br/>We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. This does not include trusted third parties who assist us in operating our website or conducting our business, so long as those parties agree to keep this information confidential.</p>
                  <p><strong className="text-white">4. Security</strong><br/>We implement a variety of security measures to maintain the safety of your personal information when you submit a request.</p>
                  <p><strong className="text-white">5. Contact Us</strong><br/>If there are any questions regarding this privacy policy, you may contact us using the information on our website.</p>
                </>
              ) : (
                <>
                  <p><strong className="text-white">1. Acceptance of Terms</strong><br/>By accessing our website or engaging our services, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.</p>
                  <p><strong className="text-white">2. Estimates and Pricing</strong><br/>All estimates provided are subject to change based on final measurements, material costs, and scope of work adjustments. On-site estimates are billed at $150/hr unless otherwise stated.</p>
                  <p><strong className="text-white">3. Custom Orders</strong><br/>Because our products are custom-made to your specific dimensions and finishes, all sales are final once production begins. A deposit is required before any materials are ordered or work commences.</p>
                  <p><strong className="text-white">4. Timelines</strong><br/>Estimated completion dates are provided in good faith but are not guaranteed. Delays out of our control (e.g., material shortages, shipping delays) may occur.</p>
                  <p><strong className="text-white">5. Liability</strong><br/>Royal Brand Woodworking is not liable for any indirect, incidental, or consequential damages arising from the use of our products or services.</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

