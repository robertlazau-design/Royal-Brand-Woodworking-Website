import { Plus } from 'lucide-react';
import { BUSINESS } from '../data/business';

const faqs = [
  {
    question: "What do you build?",
    answer: "Kitchen and bathroom cabinets, handmade furniture like dining tables and desks, built-in shelving, and finish carpentry. You can also order custom doors online, built to order in your sizes."
  },
  {
    question: "Is the estimate free?",
    answer: "Robert comes to your home to measure and talk through your project, and that visit is $150 an hour. If you go ahead with the project, the $150 is credited toward it — so it ends up costing you nothing extra. You can pick a day and time on our booking page."
  },
  {
    question: "How do I get started?",
    answer: "Call Robert or book an estimate online. He'll come out, take measurements, and give you a price before any work starts."
  },
  {
    question: "Can you help me choose colors and styles?",
    answer: "Yes. Robert has been doing this for over 15 years and will help you pick the wood, color and style that suit your home."
  },
  {
    question: "How long do custom doors take?",
    answer: "Usually 2 to 3 weeks once Robert has confirmed your sizes with you."
  },
  {
    question: "Are you licensed and insured?",
    answer: "Yes. Royal Brand Woodworking is licensed, bonded and insured in Oregon — CCB# 210239."
  }
];

export function FaqAccordion() {
  return (
    <section className="py-20 md:py-32">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 grid lg:grid-cols-12 gap-x-16 gap-y-10 items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-32">
          <h2 className="font-serif text-[2.6rem] md:text-6xl uppercase leading-[0.98]">Common <span className="text-royal-gold">Questions</span></h2>
          <p className="mt-6 text-lg text-gray-200 leading-relaxed max-w-sm">
            Still have questions? Robert answers the phone himself:{' '}
            <a href={BUSINESS.phoneHref} className="link-gold whitespace-nowrap">{BUSINESS.phoneDisplay}</a>
          </p>
        </div>
        <div className="lg:col-span-8 border-t border-royal-border">
          {faqs.map((faq, i) => (
            <details key={faq.question} open={i === 1} className="group border-b border-royal-border">
              <summary className="flex items-center justify-between gap-6 py-5 md:py-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:text-royal-gold transition-colors">
                <h3 className="font-serif text-[1.35rem] md:text-[1.7rem] leading-snug">{faq.question}</h3>
                <Plus className="w-6 h-6 text-royal-gold shrink-0 transition-transform duration-200 group-open:rotate-45" strokeWidth={1.5} aria-hidden="true" />
              </summary>
              <p className="pb-7 text-lg text-gray-200 leading-relaxed max-w-2xl">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
