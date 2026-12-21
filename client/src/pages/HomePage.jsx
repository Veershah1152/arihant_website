import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  ArrowUpRight,
  PenLine,
  BadgeCheck,
  Gift,
  Clock,
  Award,
  Truck,
  Sparkles,
  Star,
} from 'lucide-react';
import api from '../lib/api';
import { useStore, useToast } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import SafeImage from '../components/SafeImage';

const FALLBACK_CATEGORIES = [
  { _id: 'c1', name: 'Birthday Gifts', slug: 'birthday-gifts', image: '/images/cat-hampers.jpg', productCount: 48 },
  { _id: 'c2', name: 'Anniversary Gifts', slug: 'anniversary-gifts', image: '/images/hero-wedding.jpg', productCount: 36 },
  { _id: 'c3', name: 'Personalized Gifts', slug: 'personalized-gifts', image: '/images/prod-leather-set.jpg', productCount: 28 },
  { _id: 'c4', name: 'Corporate Gifts', slug: 'corporate-gifts', image: '/images/hero-corporate.jpg', productCount: 24 },
  { _id: 'c5', name: 'Wedding Gifts', slug: 'wedding-gifts', image: '/images/hero-wedding.jpg', productCount: 32 },
  { _id: 'c6', name: 'Festival Gifts', slug: 'festival-gifts', image: '/images/cat-festival.jpg', productCount: 40 },
  { _id: 'c7', name: 'Gift Hampers', slug: 'gift-hampers', image: '/images/cat-hampers.jpg', productCount: 30 },
  { _id: 'c8', name: 'Home Decor Gifts', slug: 'home-decor-gifts', image: '/images/hero-main.jpg', productCount: 22 },
];

const FALLBACK_GALLERY = [
  { _id: 'g1', title: 'Signature Keepsake Box', image: '/images/hero-main.jpg', productLink: '/shop' },
  { _id: 'g2', title: 'Artisan Gourmet Hamper', image: '/images/cat-hampers.jpg', productLink: '/shop?category=gift-hampers' },
  { _id: 'g3', title: 'Wedding Trousseau Suite', image: '/images/hero-wedding.jpg', productLink: '/shop?category=wedding-gifts' },
  { _id: 'g4', title: 'Festive Brass & Dry Fruits', image: '/images/cat-festival.jpg', productLink: '/shop?category=festival-gifts' },
  { _id: 'g5', title: 'Executive Corporate Vault', image: '/images/hero-corporate.jpg', productLink: '/shop?category=corporate-gifts' },
  { _id: 'g6', title: 'Monogrammed Desk Set', image: '/images/prod-leather-set.jpg', productLink: '/shop?category=personalized-gifts' },
];

export default function HomePage() {
  const { categories } = useStore();
  const { showToast } = useToast();
  const [heroBanner, setHeroBanner] = useState(null);
  const [bestsellers, setBestsellers] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    const loadHome = async () => {
      try {
        const [bannerRes, bestRes, galRes] = await Promise.all([
          api.get('/banners', { params: { placement: 'hero' } }),
          api.get('/products', { params: { bestseller: 'true', limit: 4 } }),
          api.get('/gallery'),
        ]);
        const heroList = bannerRes.data.banners || [];
        if (heroList[0]) setHeroBanner(heroList[0]);
        setBestsellers(bestRes.data.products || []);
        setGallery((galRes.data.items || []).slice(0, 6));
      } catch {
        // Keep graceful fallback content
      }
    };
    loadHome();
  }, []);

  const displayCats = (categories?.length ? categories : FALLBACK_CATEGORIES).slice(0, 8);
  const displayGallery = gallery.length ? gallery : FALLBACK_GALLERY;

  const occasions = [
    {
      title: 'Birthdays',
      subtitle: 'Joyful surprises',
      image: '/images/cat-hampers.jpg',
      to: '/shop?category=birthday-gifts',
    },
    {
      title: 'Anniversaries',
      subtitle: 'Timeless keepsakes',
      image: '/images/hero-wedding.jpg',
      to: '/shop?category=anniversary-gifts',
    },
    {
      title: 'Weddings',
      subtitle: 'Trousseau & favours',
      image: '/images/hero-main.jpg',
      to: '/shop?category=wedding-gifts',
    },
    {
      title: 'Festivals',
      subtitle: 'Festive radiance',
      image: '/images/cat-festival.jpg',
      to: '/shop?category=festival-gifts',
    },
    {
      title: 'Corporate',
      subtitle: 'Executive gifting',
      image: '/images/hero-corporate.jpg',
      to: '/shop?category=corporate-gifts',
      spanClass: 'col-span-2 md:col-span-1',
    },
  ];

  const promises = [
    {
      icon: Award,
      title: 'Carefully Selected',
      desc: 'Every item is vetted for craft, provenance, and lasting utility.',
    },
    {
      icon: PenLine,
      title: 'Bespoke Personalization',
      desc: 'Foil monogramming, engraving, and custom gift notes.',
    },
    {
      icon: Gift,
      title: 'Signature Packaging',
      desc: 'Rigid ivory keepsake boxes tied with burgundy silk ribbon.',
    },
    {
      icon: Truck,
      title: 'Reliable Delivery',
      desc: 'Insured pan-India dispatch with live order tracking.',
    },
    {
      icon: Sparkles,
      title: 'Memorable Unboxing',
      desc: 'Designed to delight from the very first ribbon untied.',
      spanClass: 'sm:col-span-2 lg:col-span-1',
    },
  ];

  const testimonials = [
    {
      quote:
        '“The Royal Ivory Tea Hamper arrived in Mumbai looking like a museum piece. The burgundy wax seal on our anniversary note made my wife tear up.”',
      name: 'Rohan Deshmukh',
      meta: 'Verified Buyer • Anniversary Gift',
    },
    {
      quote:
        '“We ordered 80 monogrammed leather journals for our leadership summit. Every single box had crisp gold foil embossing and arrived two days early.”',
      name: 'Ananya Kapoor',
      meta: 'Verified Buyer • Corporate Gifting',
    },
    {
      quote:
        '“Finally a gifting boutique that feels genuinely refined rather than cluttered. The oud candle trio smells divine and the packaging needs no extra wrapping.”',
      name: 'Meera Krishnan',
      meta: 'Verified Buyer • Housewarming',
    },
  ];

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribing(true);
    try {
      await api.post('/inquiries', {
        name: 'Newsletter Subscriber',
        email: email.trim(),
        type: 'general',
        message: 'Subscribed to Arihant Seasonal Gifting Guides newsletter.',
      });
      showToast('Thank you for joining the Arihant Gifting List.');
      setEmail('');
    } catch {
      showToast('Thank you for joining the Arihant Gifting List.');
      setEmail('');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="flex-1">
      {/* 3. Editorial Hero Section */}
      <section className="relative w-full min-h-[560px] lg:min-h-[620px] flex items-center overflow-hidden bg-light-surface-container">
        <SafeImage
          src={heroBanner?.image || '/images/hero-main.jpg'}
          alt={heroBanner?.title || 'Arihant luxury keepsake gift boxes tied with silk ribbons'}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-light-inverse-surface/85 via-light-inverse-surface/55 to-transparent" />
        <div className="relative z-10 max-w-[1280px] mx-auto w-full px-gutter-md lg:px-page-margin py-section-lg">
          <div className="max-w-xl flex flex-col gap-gutter-lg">
            <span className="self-start inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm uppercase tracking-widest">
              {heroBanner?.eyebrow || 'Curated Luxury Gifting'}
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-inverse-on-surface text-balance whitespace-pre-line">
              {heroBanner?.title || 'Make Every Moment Extraordinary.'}
            </h1>
            <p className="font-body text-body-lg text-light-inverse-on-surface/90 text-pretty max-w-prose">
              {heroBanner?.subtitle ||
                'Handcrafted keepsakes, bespoke monogrammed hampers, and heirloom-grade presents dressed in warm ivory linen and deep burgundy silk.'}
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <Link
                to={heroBanner?.ctaLink || '/shop'}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-on-surface"
              >
                <span>{heroBanner?.ctaText || 'Shop Now'}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </Link>
              <Link
                to={heroBanner?.secondaryCtaLink || '/shop?featured=true'}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded border border-light-inverse-on-surface/60 bg-light-inverse-surface/40 text-light-inverse-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-inverse-on-surface hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-on-surface"
              >
                <span>{heroBanner?.secondaryCtaText || 'Explore Collections'}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Categories (8 Categories) */}
      <section
        id="categories"
        className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-section-lg"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-secondary uppercase tracking-widest">
              Curated Departments
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Thoughtful Gifts for Every Chapter
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline"
          >
            <span>View All Categories</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
          {displayCats.map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat.slug}`}
              className="group flex flex-col rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden transition-shadow duration-state-change hover:shadow-md"
            >
              <div className="aspect-[4/3] overflow-hidden bg-light-surface-container">
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-image-zoom ease-image-zoom group-hover:scale-105"
                />
              </div>
              <div className="p-gutter-md flex items-center justify-between gap-gutter-sm">
                <div className="min-w-0">
                  <h3 className="font-headline text-headline-sm text-light-on-surface group-hover:text-light-primary transition-colors truncate">
                    {cat.name}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {cat.productCount || 0} curated keepsakes
                  </p>
                </div>
                <ArrowRight
                  className="h-5 w-5 text-light-primary shrink-0 transition-transform duration-state-change group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Signature Best Sellers */}
      <section
        id="bestsellers"
        className="bg-light-surface-container-low border-y border-light-outline-variant py-section-lg"
      >
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-secondary uppercase tracking-widest">
                Most Cherished
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                Signature Best Sellers
              </h2>
            </div>
            <Link
              to="/shop?sort=bestseller"
              className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline"
            >
              <span>Shop All Best Sellers</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {bestsellers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {bestsellers.slice(0, 4).map((product, idx) => (
                <ProductCard key={product._id} product={product} index={idx} />
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-10 text-center">
              <p className="font-body text-body-md text-light-on-surface-variant mb-4">
                Connect your MongoDB Atlas database to load live Arihant bestsellers.
              </p>
              <Link to="/shop" className="btn-outline">
                Browse Catalogue
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 6. Personalized Gifting Editorial Section */}
      <section
        id="personalized"
        className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-section-lg"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center bg-light-surface-container rounded-md border border-light-outline-variant overflow-hidden">
          <div className="lg:col-span-6 h-full">
            <SafeImage
              src="/images/prod-leather-set.jpg"
              alt="Arihant bespoke monogrammed leather journal and brass pen gift box"
              className="w-full h-full min-h-[340px] object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-gutter-xl lg:p-section-sm flex flex-col gap-gutter-lg">
            <span className="font-label text-label-md text-light-secondary uppercase tracking-widest">
              The Personal Touch
            </span>
            <h2 className="font-display text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
              Made Unmistakably Theirs.
            </h2>
            <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              Elevate your gesture with champagne gold foil monogramming, custom-engraved brass
              plaques, and handwritten calligraphy cards sealed in burgundy wax.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <PenLine className="h-5 w-5 text-light-primary shrink-0" strokeWidth={1.75} />
                <span>Gold Foil Monogramming</span>
              </li>
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <BadgeCheck className="h-5 w-5 text-light-primary shrink-0" strokeWidth={1.75} />
                <span>Hand-Stamped Wax Seals</span>
              </li>
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <Gift className="h-5 w-5 text-light-primary shrink-0" strokeWidth={1.75} />
                <span>Bespoke Keepsake Boxes</span>
              </li>
              <li className="flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface">
                <Clock className="h-5 w-5 text-light-primary shrink-0" strokeWidth={1.75} />
                <span>48-Hour Artisan Dispatch</span>
              </li>
            </ul>
            <div className="pt-gutter-xs">
              <Link to="/shop?customizable=true" className="btn-primary px-gutter-xl py-gutter-md">
                <span>Customize a Gift</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Shop by Occasion (5 Columns) */}
      <section className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin pb-section-lg">
        <div className="flex flex-col gap-gutter-xs text-center max-w-2xl mx-auto mb-gutter-xl">
          <span className="font-label text-label-md text-light-secondary uppercase tracking-widest">
            Celebrate Every Milestone
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
            Shop by Occasion
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-gutter-md">
          {occasions.map((occ) => (
            <Link
              key={occ.title}
              to={occ.to}
              className={`group relative aspect-[3/4] rounded-md overflow-hidden border border-light-outline-variant ${
                occ.spanClass || ''
              }`}
            >
              <SafeImage
                src={occ.image}
                alt={occ.title}
                className="w-full h-full object-cover transition-transform duration-image-zoom ease-image-zoom group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-light-inverse-surface/85 via-light-inverse-surface/20 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-gutter-md">
                <h3 className="font-headline text-headline-sm text-light-inverse-on-surface">
                  {occ.title}
                </h3>
                <span className="font-body text-body-sm text-light-inverse-on-surface/85">
                  {occ.subtitle}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Featured Collections (2 Wide Editorial Cards) */}
      <section
        id="collections"
        className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin pb-section-lg"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          <div className="group relative min-h-[340px] rounded-md overflow-hidden border border-light-outline-variant flex items-end">
            <SafeImage
              src="/images/cat-festival.jpg"
              alt="The Royal Heritage Collection"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-image-zoom ease-image-zoom group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-light-inverse-surface/95 via-light-inverse-surface/70 to-light-inverse-surface/20" />
            <div className="relative z-10 p-gutter-xl flex flex-col gap-gutter-sm">
              <span className="self-start inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm uppercase tracking-widest">
                Limited Edition
              </span>
              <h3 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-inverse-on-surface">
                The Royal Heritage Collection
              </h3>
              <p className="font-body text-body-md text-light-inverse-on-surface/90 max-w-md">
                Hand-hammered brassware, velvet keepsake trunks, and saffron infusions.
              </p>
              <Link
                to="/shop?category=festival-gifts"
                className="self-start mt-gutter-xs inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-inverse-on-surface border-b border-light-inverse-on-surface pb-1 hover:text-dark-secondary hover:border-dark-secondary transition-colors"
              >
                <span>Explore Heritage</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="group relative min-h-[340px] rounded-md overflow-hidden border border-light-outline-variant flex items-end">
            <SafeImage
              src="/images/hero-corporate.jpg"
              alt="The Minimalist Luxe Edit"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-image-zoom ease-image-zoom group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-light-inverse-surface/95 via-light-inverse-surface/70 to-light-inverse-surface/20" />
            <div className="relative z-10 p-gutter-xl flex flex-col gap-gutter-sm">
              <span className="self-start inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm uppercase tracking-widest">
                Modern Classics
              </span>
              <h3 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-inverse-on-surface">
                The Minimalist Luxe Edit
              </h3>
              <p className="font-body text-body-md text-light-inverse-on-surface/90 max-w-md">
                Sculpted ivory ceramics, linen-bound stationery, and calm botanical scents.
              </p>
              <Link
                to="/shop?category=corporate-gifts"
                className="self-start mt-gutter-xs inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-inverse-on-surface border-b border-light-inverse-on-surface pb-1 hover:text-dark-secondary hover:border-dark-secondary transition-colors"
              >
                <span>Explore Minimalist Luxe</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Why Choose Arihant (5 Pillars) */}
      <section
        id="why-arihant"
        className="bg-light-surface-container border-y border-light-outline-variant py-section-lg"
      >
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin">
          <div className="flex flex-col gap-gutter-xs text-center max-w-2xl mx-auto mb-gutter-xl">
            <span className="font-label text-label-md text-light-secondary uppercase tracking-widest">
              The Arihant Promise
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Crafted to Be Remembered
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-lg">
            {promises.map(({ icon: Icon, title, desc, spanClass }) => (
              <div
                key={title}
                className={`flex flex-col items-center text-center gap-gutter-sm p-gutter-md ${
                  spanClass || ''
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">{title}</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Testimonials */}
      <section className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin py-section-lg">
        <div className="flex flex-col gap-gutter-xs text-center max-w-2xl mx-auto mb-gutter-xl">
          <span className="font-label text-label-md text-light-secondary uppercase tracking-widest">
            Words of Appreciation
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
            Cherished by Thousands
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {testimonials.map((t) => (
            <article
              key={t.name}
              className="h-full flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-md bg-light-surface-container-lowest border border-light-outline-variant"
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center gap-gutter-xs text-light-secondary" aria-label="5 out of 5 stars">
                  {[...Array(5)].map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4 fill-light-secondary text-light-secondary"
                    />
                  ))}
                </div>
                <p className="font-body text-body-md text-light-on-surface text-pretty">
                  {t.quote}
                </p>
              </div>
              <footer className="pt-gutter-sm border-t border-light-outline-variant">
                <p className="font-title text-title-sm text-light-on-surface">{t.name}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">{t.meta}</p>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* 11. Instagram Gallery (@arihant.atelier) */}
      <section className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin pb-section-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-secondary uppercase tracking-widest">
              @arihant.atelier
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              Gifting Inspiration
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-primary hover:underline"
          >
            <span>Explore Full Gallery</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
          {displayGallery.map((item) => (
            <Link
              key={item._id}
              to={item.productLink || '/gallery'}
              className="aspect-square rounded overflow-hidden border border-light-outline-variant block bg-light-surface-container"
            >
              <SafeImage
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-image-zoom ease-image-zoom"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* 12. Newsletter Section */}
      <section className="bg-light-surface-container border-t border-light-outline-variant py-section-lg">
        <div className="max-w-2xl mx-auto px-gutter-md text-center flex flex-col items-center gap-gutter-md">
          <span className="font-label text-label-md text-light-secondary uppercase tracking-widest">
            Private Invitations
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
            Receive Seasonal Gifting Guides
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Join the Arihant list for early access to festive collections, bespoke corporate
            previews, and 10% off your first curated hamper.
          </p>
          <form
            onSubmit={handleNewsletter}
            className="w-full max-w-md flex flex-col sm:flex-row gap-gutter-sm pt-gutter-sm"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
            <button
              disabled={subscribing}
              type="submit"
              className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-on-primary-container disabled:opacity-60"
            >
              <span>{subscribing ? 'Joining...' : 'Subscribe'}</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
