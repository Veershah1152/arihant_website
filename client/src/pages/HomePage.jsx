import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gift,
  Sparkles,
  Truck,
  ShieldCheck,
  Award,
  Star,
  PenTool,
  Briefcase,
  Crown,
} from 'lucide-react';
import api, { formatDate } from '../lib/api';
import { useStore } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import SafeImage from '../components/SafeImage';

export default function HomePage() {
  const { categories } = useStore();
  const [heroBanners, setHeroBanners] = useState([]);
  const [midBanner, setMidBanner] = useState(null);
  const [bestsellers, setBestsellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [posts, setPosts] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const loadHome = async () => {
      try {
        const [bannerRes, bestRes, newRes, blogRes, galRes] = await Promise.all([
          api.get('/banners'),
          api.get('/products', { params: { bestseller: 'true', limit: 8 } }),
          api.get('/products', { params: { newArrival: 'true', limit: 4 } }),
          api.get('/blogs', { params: { limit: 3 } }),
          api.get('/gallery'),
        ]);
        const allBanners = bannerRes.data.banners || [];
        setHeroBanners(allBanners.filter((b) => b.placement === 'hero'));
        setMidBanner(allBanners.find((b) => b.placement === 'mid_promo') || null);
        setBestsellers(bestRes.data.products || []);
        setNewArrivals(newRes.data.products || []);
        setPosts(blogRes.data.posts || []);
        setGallery((galRes.data.items || []).slice(0, 6));
      } catch {
        // handled silently
      }
    };
    loadHome();
  }, []);

  useEffect(() => {
    if (heroBanners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroBanners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroBanners.length]);

  const currentBanner = heroBanners[activeSlide] || {
    eyebrow: 'Arihant Gifting House',
    title: 'Gifts That Become\nTimeless Keepsakes',
    subtitle:
      'Curated luxury hampers, personalized leatherware, and heirloom brassware delivered across India.',
    image: '/images/hero-main.jpg',
    ctaText: 'Explore Collections',
    ctaLink: '/shop',
    secondaryCtaText: 'Personalize a Gift',
    secondaryCtaLink: '/shop?customizable=true',
  };

  const featuredCats = categories.filter((c) => c.isFeatured).slice(0, 8);
  const displayCats = featuredCats.length ? featuredCats : categories.slice(0, 8);

  const trustPillars = [
    { icon: Gift, title: 'Signature Gift Wrapping', desc: 'Ivory boxes, satin ribbons & wax seals' },
    { icon: PenTool, title: 'Bespoke Personalization', desc: 'Foil monograms & handwritten cards' },
    { icon: Truck, title: 'Insured Pan-India Delivery', desc: 'Free shipping on orders above ₹1,999' },
    { icon: ShieldCheck, title: 'Trusted Quality Promise', desc: 'Hand-inspected artisanal curation' },
  ];

  const testimonials = [
    {
      name: 'Meera Kulkarni',
      city: 'Pune',
      occasion: 'Promotion Gift',
      quote:
        'The Sovereign Desk Set with gold foil initials felt like unboxing something from a heritage boutique. Truly unforgettable presentation.',
    },
    {
      name: 'Siddharth Joshi',
      city: 'Bengaluru',
      occasion: 'Corporate Diwali',
      quote:
        'Arihant handled 45 custom hampers for our key clients seamlessly. Every brass diya and glass jar arrived spotless and ahead of schedule.',
    },
    {
      name: 'Anjali Menon',
      city: 'Mumbai',
      occasion: 'Housewarming',
      quote:
        'You can feel the thoughtfulness in every detail — the wax-sealed note, dried eucalyptus, and handwoven hamper basket were magical.',
    },
  ];

  return (
    <div className="overflow-hidden">
      {/* HERO CAROUSEL */}
      <section className="relative h-[82vh] min-h-[540px] max-h-[780px] w-full bg-emeraldDeep overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentBanner._id || activeSlide}
            initial={{ opacity: 0.4, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.3 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <SafeImage
              src={currentBanner.image}
              alt={currentBanner.title}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-emeraldDeep/90 via-emeraldDeep/60 to-emeraldDeep/15" />
            <div className="absolute inset-0 bg-gradient-to-t from-emeraldDeep/55 via-transparent to-transparent" />
          </motion.div>
        </AnimatePresence>

        <div className="section-container relative z-10 h-full flex items-center">
          <motion.div
            key={`text-${activeSlide}`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-2xl space-y-6"
          >
            {currentBanner.eyebrow && (
              <span className="inline-flex items-center gap-2 rounded-full border border-goldLight/45 bg-emeraldDeep/55 backdrop-blur px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-goldLight">
                <Sparkles className="h-3.5 w-3.5" />
                {currentBanner.eyebrow}
              </span>
            )}
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-semibold text-ivory leading-[1.06] whitespace-pre-line tracking-tight">
              {currentBanner.title}
            </h1>
            <p className="text-base sm:text-lg text-ivory/85 max-w-xl leading-relaxed">
              {currentBanner.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to={currentBanner.ctaLink || '/shop'} className="btn-gold px-8 py-3.5">
                {currentBanner.ctaText || 'Explore Collections'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {currentBanner.secondaryCtaText && (
                <Link
                  to={currentBanner.secondaryCtaLink || '/shop?customizable=true'}
                  className="inline-flex items-center gap-2 rounded-full border border-ivory/40 bg-white/10 backdrop-blur px-7 py-3.5 text-sm font-semibold text-ivory hover:bg-ivory hover:text-emeraldDeep transition"
                >
                  {currentBanner.secondaryCtaText}
                </Link>
              )}
            </div>
          </motion.div>
        </div>

        {/* Carousel controls */}
        {heroBanners.length > 1 && (
          <div className="absolute bottom-8 inset-x-0 z-10">
            <div className="section-container flex items-center justify-between">
              <div className="flex items-center gap-2">
                {heroBanners.map((b, idx) => (
                  <button
                    key={b._id || idx}
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeSlide ? 'w-10 bg-goldLight' : 'w-2.5 bg-ivory/40 hover:bg-ivory/70'
                    }`}
                  />
                ))}
              </div>
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() =>
                    setActiveSlide((prev) => (prev - 1 + heroBanners.length) % heroBanners.length)
                  }
                  className="h-10 w-10 rounded-full border border-ivory/30 bg-emeraldDeep/40 backdrop-blur flex items-center justify-center text-ivory hover:border-goldLight hover:text-goldLight transition"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => setActiveSlide((prev) => (prev + 1) % heroBanners.length)}
                  className="h-10 w-10 rounded-full border border-ivory/30 bg-emeraldDeep/40 backdrop-blur flex items-center justify-center text-ivory hover:border-goldLight hover:text-goldLight transition"
                  aria-label="Next slide"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* TRUST STRIP */}
      <section className="bg-white border-b border-sand">
        <div className="section-container py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trustPillars.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-3.5">
                <div className="h-12 w-12 rounded-2xl bg-cream border border-sand flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5 text-goldDark" />
                </div>
                <div>
                  <h3 className="font-sans text-sm font-semibold text-emeraldDeep">{title}</h3>
                  <p className="text-xs text-muted mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="section-container py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="badge-eyebrow mb-3">Curated By Occasion</span>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-emeraldDark hover:text-goldDark transition"
          >
            Browse All Gifts <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {displayCats.map((cat, idx) => (
            <motion.div
              key={cat._id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.04 }}
            >
              <Link
                to={`/shop?category=${cat.slug}`}
                className="group relative block aspect-[4/5] rounded-2xl overflow-hidden bg-cream shadow-soft hover:shadow-elevated transition-all"
              >
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-emeraldDeep/85 via-emeraldDeep/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <p className="font-serif text-xl sm:text-2xl font-semibold text-ivory leading-tight group-hover:text-goldLight transition">
                    {cat.name}
                  </p>
                  <p className="text-[11px] font-medium text-ivory/75 mt-1 flex items-center gap-1">
                    {cat.productCount || 0} curated items <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="bg-cream/65 border-y border-sand/70 py-20">
        <div className="section-container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="badge-eyebrow mb-3">
                <Award className="h-3 w-3" /> Most Cherished
              </span>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
                Signature Bestsellers
              </h2>
            </div>
            <Link
              to="/shop?sort=bestseller"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emeraldDark hover:text-goldDark transition"
            >
              View All Bestsellers <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestsellers.slice(0, 8).map((product, idx) => (
              <ProductCard key={product._id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* PERSONALIZATION SPOTLIGHT */}
      <section className="section-container py-20">
        <div className="rounded-3xl overflow-hidden bg-emeraldDeep border border-gold/25 shadow-elevated grid grid-cols-1 lg:grid-cols-2">
          <div className="p-8 sm:p-12 lg:p-16 flex flex-col justify-center space-y-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-goldLight/40 bg-gold/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-goldLight">
              <Sparkles className="h-3.5 w-3.5" />
              {midBanner?.eyebrow || 'Bespoke Gifting Studio'}
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-ivory leading-tight">
              {midBanner?.title || 'Make Every Gift Unmistakably Theirs'}
            </h2>
            <p className="text-sm sm:text-base text-ivory/80 leading-relaxed max-w-lg">
              {midBanner?.subtitle ||
                'Add custom embossed monograms, milestone dates, satin ribbon tones, wax seals, and hand-lettered greeting cards — crafted individually at our studio.'}
            </p>
            <div className="grid grid-cols-3 gap-4 pt-2 border-t border-ivory/15">
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-goldLight">Gold Foil</p>
                <p className="text-[11px] text-ivory/65">Monogram Embossing</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-goldLight">3 Tiers</p>
                <p className="text-[11px] text-ivory/65">Luxury Gift Packaging</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-goldLight">Wax Seal</p>
                <p className="text-[11px] text-ivory/65">Handwritten Notes</p>
              </div>
            </div>
            <div className="pt-2">
              <Link to={midBanner?.ctaLink || '/shop?customizable=true'} className="btn-gold">
                {midBanner?.ctaText || 'Explore Personalized Gifts'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="relative min-h-[340px] lg:min-h-full">
            <SafeImage
              src={midBanner?.image || '/images/prod-leather-set.jpg'}
              alt="Arihant bespoke personalized leather desk gift set"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      {newArrivals.length > 0 && (
        <section className="section-container pb-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="badge-eyebrow mb-3">Freshly Curated</span>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
                New Arrivals
              </h2>
            </div>
            <Link
              to="/shop?sort=newest"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emeraldDark hover:text-goldDark transition"
            >
              Shop New Editions <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product, idx) => (
              <ProductCard key={product._id} product={product} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* CORPORATE & WEDDING CONCIERGE */}
      <section className="bg-white border-y border-sand py-20">
        <div className="section-container grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="group relative rounded-3xl overflow-hidden min-h-[360px] flex items-end shadow-soft">
            <SafeImage
              src="/images/hero-corporate.jpg"
              alt="Arihant Corporate Gifting"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-emeraldDeep/92 via-emeraldDeep/45 to-transparent" />
            <div className="relative z-10 p-8 sm:p-10 space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-goldLight">
                <Briefcase className="h-3.5 w-3.5" /> Bulk & Enterprise
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-ivory">
                Corporate Gifting Concierge
              </h3>
              <p className="text-sm text-ivory/80 max-w-md">
                Tailored onboarding kits, Diwali client hampers & subtle logo-embossed executive sets starting from 15 boxes.
              </p>
              <Link
                to="/contact?type=corporate_gifting"
                className="inline-flex items-center gap-2 text-sm font-semibold text-goldLight hover:underline pt-1"
              >
                Request Custom Proposal <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="group relative rounded-3xl overflow-hidden min-h-[360px] flex items-end shadow-soft">
            <SafeImage
              src="/images/hero-wedding.jpg"
              alt="Arihant Wedding & Trousseau Gifting"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-emeraldDeep/92 via-emeraldDeep/45 to-transparent" />
            <div className="relative z-10 p-8 sm:p-10 space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-goldLight">
                <Crown className="h-3.5 w-3.5" /> Weddings & Events
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-ivory">
                Wedding Trousseau & Favors
              </h3>
              <p className="text-sm text-ivory/80 max-w-md">
                Heirloom room hampers, monogrammed return gifts & brass keepsake suites crafted for unforgettable celebrations.
              </p>
              <Link
                to="/contact?type=wedding_bulk"
                className="inline-flex items-center gap-2 text-sm font-semibold text-goldLight hover:underline pt-1"
              >
                Plan Your Wedding Gifts <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section-container py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="badge-eyebrow mb-3">Stories of Joy</span>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
            Loved by Thoughtful Gifters
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="card-luxury p-7 flex flex-col justify-between bg-white">
              <div>
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-gold text-gold" />
                  ))}
                </div>
                <p className="font-serif text-xl italic text-emeraldDeep leading-relaxed">
                  “{t.quote}”
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-sand/70 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-ink">{t.name}</p>
                  <p className="text-xs text-muted">{t.city}</p>
                </div>
                <span className="rounded-full bg-cream px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-goldDark">
                  {t.occasion}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      {gallery.length > 0 && (
        <section className="bg-cream/65 border-y border-sand/70 py-20">
          <div className="section-container">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="badge-eyebrow mb-3">Visual Archive</span>
                <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
                  From the Arihant Studio
                </h2>
              </div>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-2 text-sm font-semibold text-emeraldDark hover:text-goldDark transition"
              >
                Explore Gallery <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {gallery.map((item) => (
                <Link
                  key={item._id}
                  to={item.productLink || '/gallery'}
                  className="group relative aspect-square rounded-2xl overflow-hidden bg-white shadow-soft"
                >
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-emeraldDeep/0 group-hover:bg-emeraldDeep/45 transition flex items-end p-3">
                    <span className="text-xs font-medium text-white opacity-0 group-hover:opacity-100 transition line-clamp-2">
                      {item.title}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* JOURNAL PREVIEW */}
      {posts.length > 0 && (
        <section className="section-container py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="badge-eyebrow mb-3">Editorial Notes</span>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
                The Gifting Journal
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-sm font-semibold text-emeraldDark hover:text-goldDark transition"
            >
              Read All Articles <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link
                key={post._id}
                to={`/blog/${post.slug}`}
                className="group card-luxury overflow-hidden hover:shadow-elevated flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-cream">
                  <SafeImage
                    src={post.coverImage}
                    alt={post.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-goldDark mb-2">
                    <span>{post.category}</span>
                    <span className="text-sand">•</span>
                    <span className="text-muted font-normal normal-case tracking-normal">
                      {formatDate(post.publishedAt)}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-emeraldDeep leading-snug group-hover:text-goldDark transition">
                    {post.title}
                  </h3>
                  <p className="text-sm text-muted line-clamp-2 mt-2 flex-1">{post.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emeraldDark">
                    Read Story <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
