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
            <Sparkles className="h-3.5 w-3.5" /> Since 1996
          </span>
          <h1 className="font-serif text-5xl sm:text-6xl font-semibold leading-tight">
            Arihant Jewellers Antiques And Metal Art
          </h1>
          <p className="text-ivory/80 text-base sm:text-lg leading-relaxed">
            Your trusted destination in Nashik for exquisite antique metal art, custom jewellery, home decor, and personalized gifts since 1996.
          </p>
        </div>
      </section>

      <section className="section-container grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="badge-eyebrow">Our Story</span>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
            Where Tradition Meets Artistry
          </h2>
          <div className="space-y-4 text-sm sm:text-base text-ink/85 leading-relaxed whitespace-pre-line">
            {story ||
              'Established in 1996, Arihant Jewellers Antiques And Metal Art has been a trusted name in Nashik for exquisite antique metal art, home decor, and custom jewellery craftsmanship.\n\nLocated in Sharanpur, Nashik, our store specializes in handcrafted brass art, decorative metal pieces, and personalized jewellery. From traditional pooja items like gold-polish thalis and silver temples to modern home decor pieces including wall hangings, photo frames, and designer bowls, we bring together artistry and tradition.\n\nWe accept custom orders for gold, silver, stones, and diamonds, offering both retail and wholesale services. Our collection includes festive items for Diwali and Navratri, unique gifting options, and professional gold and silver polishing services.'}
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
            { icon: Gift, title: 'Custom Jewellery', text: 'Custom orders for gold, silver, stones, and diamonds crafted to your specifications.' },
            { icon: Sparkles, title: 'Antique Metal Art', text: 'Exquisite brass art, decorative teapots, wall hangings, and heirloom-quality metal pieces.' },
            { icon: Award, title: 'Home Decor', text: 'Designer bowls, photo frames, torans, and hanging lamps to beautify your space.' },
            { icon: Heart, title: 'Pooja & Festive', text: 'Gold-polish thalis, silver temples, diyas, and complete pooja sets for sacred occasions.' },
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
