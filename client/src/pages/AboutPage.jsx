import { Link } from 'react-router-dom';
import { Gift, Sparkles, Award, Heart, ArrowRight } from 'lucide-react';
import { useStore } from '../context/AppContext';

export default function AboutPage() {
  const { settings } = useStore();
  const story = settings?.policies?.aboutStory || '';

  return (
    <div className="space-y-20 pb-20">
      <section className="relative bg-emeraldDeep text-ivory py-24 overflow-hidden">
        <img
          src="/images/hero-main.jpg"
          alt="Arihant Studio"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="section-container relative z-10 max-w-3xl text-center space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-goldLight/40 bg-gold/15 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-goldLight">
            <Sparkles className="h-3.5 w-3.5" /> The House of Arihant
          </span>
          <h1 className="font-serif text-5xl sm:text-6xl font-semibold leading-tight">
            Crafted for Moments Worth Remembering
          </h1>
          <p className="text-ivory/80 text-base sm:text-lg leading-relaxed">
            Every ribbon tied, every initial embossed, and every box sealed carries the quiet warmth of thoughtful human connection.
          </p>
        </div>
      </section>

      <section className="section-container grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="badge-eyebrow">Our Philosophy</span>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
            Where Artisanal Craft Meets Bespoke Presentation
          </h2>
          <div className="space-y-4 text-sm sm:text-base text-ink/85 leading-relaxed whitespace-pre-line">
            {story ||
              'Founded with a simple belief that every gift carries a story worth keeping, Arihant transforms thoughtful gestures into unforgettable unboxing experiences. From intimate birthdays and milestone anniversaries to grand Indian weddings and executive corporate gifting, our curators handpick artisanal goods and finish every piece with bespoke personalization.'}
          </div>
          <Link to="/shop" className="btn-primary w-fit mt-2">
            Explore Our Collections <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="lg:col-span-6">
          <img
            src="/images/cat-hampers.jpg"
            alt="Arihant artisan gift hamper curation"
            className="rounded-3xl shadow-elevated w-full object-cover aspect-square border border-sand"
          />
        </div>
      </section>

      <section className="bg-white border-y border-sand py-16">
        <div className="section-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: Gift, title: 'Artisanal Sourcing', text: 'Small-batch chocolates, pure brassware, single-origin teas & botanical candles.' },
            { icon: Sparkles, title: 'Personal Touch', text: 'Hot-foil monogramming, custom wax seals & hand-calligraphed note cards.' },
            { icon: Award, title: 'Heirloom Quality', text: 'Reusable rigid keepsake chests, woven baskets & brass boxes meant to last.' },
            { icon: Heart, title: 'White-Glove Care', text: 'Double-walled insured pan-India packaging for stress-free celebration delivery.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="space-y-3">
              <div className="h-12 w-12 rounded-2xl bg-cream border border-sand flex items-center justify-center">
                <Icon className="h-5 w-5 text-goldDark" />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">{title}</h3>
              <p className="text-sm text-muted leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
