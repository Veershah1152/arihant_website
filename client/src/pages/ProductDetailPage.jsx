import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingBag,
  Sparkles,
  Check,
  Truck,
  ShieldCheck,
  Gift,
  Minus,
  Plus,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import api, { formatINR, formatDate } from '../lib/api';
import { useStore, useToast, useAuth } from '../context/AppContext';
import SafeImage from '../components/SafeImage';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [customizationData, setCustomizationData] = useState({});
  const [selectedPackaging, setSelectedPackaging] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [adding, setAdding] = useState(false);

  const [pincode, setPincode] = useState('');
  const [pinStatus, setPinStatus] = useState(null);

  const [reviewForm, setReviewForm] = useState({
    authorName: user?.name || '',
    rating: 5,
    title: '',
    comment: '',
    occasion: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${slug}`);
        const p = data.product;
        setProduct(p);
        setRelated(data.related || []);
        setReviews(data.reviews || []);
        setActiveImage(0);
        setSelectedVariant(p.variants?.[0] || null);
        setSelectedPackaging(p.giftPackagingOptions?.[0]?.id || '');
        setCustomizationData({});
        setGiftMessage('');
        setQuantity(1);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const pricing = useMemo(() => {
    if (!product) return { base: 0, custom: 0, pack: 0, total: 0 };
    const base = selectedVariant ? selectedVariant.price : product.price;
    const compare = selectedVariant ? selectedVariant.compareAtPrice : product.compareAtPrice;
    let custom = 0;
    (product.customizationOptions || []).forEach((opt) => {
      const val = customizationData[opt.id];
      if (val !== undefined && val !== '' && val !== false && opt.extraPrice > 0) {
        custom += Number(opt.extraPrice);
      }
    });
    const packObj = (product.giftPackagingOptions || []).find((o) => o.id === selectedPackaging);
    const pack = packObj ? Number(packObj.price) || 0 : 0;
    return { base, compare, custom, pack, total: (base + custom + pack) * quantity };
  }, [product, selectedVariant, customizationData, selectedPackaging, quantity]);

  const handleAddToBag = async (buyNow = false) => {
    if (!product) return;
    // Validate required customizations
    for (const opt of product.customizationOptions || []) {
      const val = customizationData[opt.id];
      if (opt.required && (!val || !String(val).trim())) {
        showToast(`Please fill required personalization: ${opt.label}`, 'error');
        return;
      }
    }
    setAdding(true);
    try {
      await addToCart(
        {
          productId: product._id,
          variantLabel: selectedVariant?.label || '',
          quantity,
          customizationData,
          giftPackagingId: selectedPackaging,
          giftMessage,
        },
        !buyNow
      );
      if (buyNow) navigate('/checkout');
    } catch (err) {
      showToast(err.userMessage || 'Unable to add gift to bag', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleCheckPincode = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/orders/check-pincode', { pincode });
      setPinStatus(data);
    } catch {
      setPinStatus({ serviceable: false, message: 'Could not verify pincode.' });
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      showToast('Please write a short review before submitting', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, reviewForm);
      setReviews((prev) => [data.review, ...prev]);
      setReviewForm({ authorName: user?.name || '', rating: 5, title: '', comment: '', occasion: '' });
      showToast('Thank you! Your review has been published.');
    } catch (err) {
      showToast(err.userMessage || 'Could not submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="section-container py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
          <div className="aspect-square rounded-3xl bg-cream" />
          <div className="space-y-4">
            <div className="h-4 w-32 bg-cream rounded" />
            <div className="h-10 w-3/4 bg-cream rounded" />
            <div className="h-6 w-1/3 bg-cream rounded" />
            <div className="h-32 w-full bg-cream rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="section-container py-24 text-center">
        <h2 className="font-serif text-4xl font-semibold text-emeraldDeep mb-3">Gift Not Found</h2>
        <p className="text-muted mb-6">This item may have been archived from our current collection.</p>
        <Link to="/shop" className="btn-primary">
          Explore All Collections
        </Link>
      </div>
    );
  }

  const stock = selectedVariant ? selectedVariant.stock : product.stock;
  const images = product.images?.length ? product.images : [{ url: '/images/hero-main.jpg', alt: product.name }];
  const wishlisted = isWishlisted(product._id);

  return (
    <div className="section-container py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-muted mb-8 flex-wrap">
        <Link to="/" className="hover:text-emeraldDark">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/shop" className="hover:text-emeraldDark">Shop</Link>
        {product.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to={`/shop?category=${product.category.slug}`} className="hover:text-emeraldDark">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-emeraldDeep font-medium">{product.name}</span>
      </nav>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-cream border border-sand shadow-soft">
            <SafeImage
              src={images[activeImage]?.url}
              alt={images[activeImage]?.alt || product.name}
              className="h-full w-full object-cover"
            />
            {product.isCustomizable && (
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-emeraldDeep/90 px-3.5 py-1.5 text-xs font-semibold text-goldLight shadow">
                <Sparkles className="h-3.5 w-3.5" /> Personalizable Gift
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`h-20 w-20 rounded-2xl overflow-hidden border-2 transition shrink-0 ${
                    i === activeImage ? 'border-gold shadow-soft' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Included Contents Card */}
          {product.contentsIncluded?.length > 0 && (
            <div className="rounded-2xl border border-sand bg-white p-6">
              <h3 className="font-serif text-2xl font-semibold text-emeraldDeep mb-3 flex items-center gap-2">
                <Gift className="h-5 w-5 text-goldDark" /> What’s Inside the Box
              </h3>
              <ul className="space-y-2 text-sm text-ink/85">
                {product.contentsIncluded.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-goldDark shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right: Product Configuration */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-goldDark">
                {product.category?.name} · SKU {selectedVariant?.sku || product.sku}
              </span>
              {product.reviewCount > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emeraldDeep">
                  <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                  {product.averageRating.toFixed(1)} ({product.reviewCount} reviews)
                </span>
              )}
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep leading-tight">
              {product.name}
            </h1>
            <p className="text-sm sm:text-base text-muted mt-3 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 pb-4 border-b border-sand">
            <span className="font-serif text-4xl font-bold text-emeraldDeep">
              {formatINR(pricing.base)}
            </span>
            {pricing.compare > pricing.base && (
              <>
                <span className="text-lg text-muted line-through">{formatINR(pricing.compare)}</span>
                <span className="rounded-full bg-roseAccent/10 text-roseAccent px-2.5 py-0.5 text-xs font-semibold">
                  Save {formatINR(pricing.compare - pricing.base)}
                </span>
              </>
            )}
            <span className="text-xs text-muted ml-auto">Inclusive of GST</span>
          </div>

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emeraldDeep mb-2.5">
                Select Edition: <span className="text-goldDark">{selectedVariant?.label}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => {
                  const active = selectedVariant?.label === v.label;
                  return (
                    <button
                      key={v.label}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-emeraldDark bg-emeraldDark text-ivory shadow-soft'
                          : 'border-sand bg-white text-ink hover:border-gold'
                      }`}
                    >
                      {v.colorHex && (
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/50 shadow-inner"
                          style={{ backgroundColor: v.colorHex }}
                        />
                      )}
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Personalization Studio Fields */}
          {product.customizationOptions?.length > 0 && (
            <div className="rounded-2xl border border-gold/40 bg-cream/60 p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-goldDark" />
                <h3 className="font-serif text-xl font-semibold text-emeraldDeep">
                  Personalize Your Gift
                </h3>
              </div>

              {product.customizationOptions.map((opt) => (
                <div key={opt.id}>
                  <label className="flex items-center justify-between text-xs font-semibold text-ink mb-1.5">
                    <span>
                      {opt.label} {opt.required && <span className="text-rose-600">*</span>}
                    </span>
                    {opt.extraPrice > 0 && (
                      <span className="text-goldDark">+{formatINR(opt.extraPrice)}</span>
                    )}
                  </label>
                  {opt.type === 'select' ? (
                    <select
                      value={customizationData[opt.id] || ''}
                      onChange={(e) =>
                        setCustomizationData((prev) => ({ ...prev, [opt.id]: e.target.value }))
                      }
                      className="input-field"
                    >
                      <option value="">Choose option...</option>
                      {(opt.options || []).map((choice) => (
                        <option key={choice} value={choice}>
                          {choice}
                        </option>
                      ))}
                    </select>
                  ) : opt.type === 'textarea' ? (
                    <textarea
                      rows={2}
                      maxLength={opt.maxLength || 200}
                      placeholder={opt.placeholder}
                      value={customizationData[opt.id] || ''}
                      onChange={(e) =>
                        setCustomizationData((prev) => ({ ...prev, [opt.id]: e.target.value }))
                      }
                      className="input-field"
                    />
                  ) : opt.type === 'date' ? (
                    <input
                      type="date"
                      value={customizationData[opt.id] || ''}
                      onChange={(e) =>
                        setCustomizationData((prev) => ({ ...prev, [opt.id]: e.target.value }))
                      }
                      className="input-field"
                    />
                  ) : (
                    <input
                      type="text"
                      maxLength={opt.maxLength || 60}
                      placeholder={opt.placeholder}
                      value={customizationData[opt.id] || ''}
                      onChange={(e) =>
                        setCustomizationData((prev) => ({ ...prev, [opt.id]: e.target.value }))
                      }
                      className="input-field"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Gift Packaging Options */}
          {product.giftPackagingOptions?.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emeraldDeep mb-2.5">
                Presentation & Gift Wrap
              </p>
              <div className="space-y-2">
                {product.giftPackagingOptions.map((pack) => {
                  const active = selectedPackaging === pack.id;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => setSelectedPackaging(pack.id)}
                      className={`w-full text-left flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition ${
                        active
                          ? 'border-gold bg-gold/10 shadow-sm'
                          : 'border-sand bg-white hover:border-gold/50'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-emeraldDeep">{pack.name}</p>
                        <p className="text-xs text-muted mt-0.5">{pack.description}</p>
                      </div>
                      <span className="text-xs font-bold text-goldDark shrink-0">
                        {pack.price > 0 ? `+${formatINR(pack.price)}` : 'Complimentary'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Handwritten Gift Card Message */}
          {product.allowGiftMessage !== false && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-emeraldDeep mb-2">
                Complimentary Wax-Sealed Gift Message (Optional)
              </label>
              <textarea
                rows={2}
                maxLength={300}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Write a heartfelt note — we’ll print it on textured cotton cardstock..."
                className="input-field"
              />
              <p className="text-[11px] text-muted text-right mt-1">{giftMessage.length}/300</p>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-sand bg-white px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 hover:text-emeraldDark"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, stock), q + 1))}
                  className="p-2 hover:text-emeraldDark"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button
                disabled={stock <= 0 || adding}
                onClick={() => handleAddToBag(false)}
                className="btn-primary flex-1 py-3.5"
              >
                <ShoppingBag className="h-4 w-4" />
                {stock <= 0
                  ? 'Sold Out'
                  : adding
                  ? 'Adding...'
                  : `Add to Bag · ${formatINR(pricing.total)}`}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product._id)}
                className={`h-12 w-12 rounded-full border flex items-center justify-center transition ${
                  wishlisted
                    ? 'border-rose-300 bg-rose-50 text-rose-600'
                    : 'border-sand bg-white text-emeraldDark hover:border-gold'
                }`}
                aria-label="Save to wishlist"
              >
                <Heart className={`h-5 w-5 ${wishlisted ? 'fill-rose-500' : ''}`} />
              </button>
            </div>

            {stock > 0 && (
              <button
                disabled={adding}
                onClick={() => handleAddToBag(true)}
                className="btn-gold w-full py-3.5"
              >
                Buy Now — Express Checkout
              </button>
            )}

            <p className="text-xs text-muted">
              {stock > 5
                ? `In stock & ready to prepare · Dispatches in ${product.dispatchDays || '2–3 business days'}`
                : stock > 0
                ? `Only ${stock} remaining in studio inventory!`
                : 'Currently restocking — contact concierge for bulk pre-orders.'}
            </p>
          </div>

          {/* Pincode Checker */}
          <form onSubmit={handleCheckPincode} className="rounded-2xl border border-sand bg-white p-4 space-y-2">
            <p className="text-xs font-semibold text-emeraldDeep flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-goldDark" /> Check Delivery Availability
            </p>
            <div className="flex gap-2">
              <input
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit pincode"
                className="input-field py-2 text-xs"
              />
              <button type="submit" className="rounded-xl bg-emeraldDark px-4 py-2 text-xs font-semibold text-ivory hover:bg-emeraldSoft transition">
                Check
              </button>
            </div>
            {pinStatus && (
              <p className={`text-xs font-medium ${pinStatus.serviceable ? 'text-emerald-700' : 'text-rose-600'}`}>
                {pinStatus.message} {pinStatus.estimatedDays ? `(${pinStatus.estimatedDays})` : ''}
              </p>
            )}
          </form>

          {/* Trust & Highlights */}
          <div className="grid grid-cols-2 gap-3 text-xs text-muted pt-1">
            <div className="flex items-center gap-2 rounded-xl bg-white border border-sand p-3">
              <Truck className="h-4 w-4 text-goldDark shrink-0" />
              <span>Insured double-box transit</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-white border border-sand p-3">
              <ShieldCheck className="h-4 w-4 text-goldDark shrink-0" />
              <span>Optional price-hidden gift slip</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-20 pt-14 border-t border-sand">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <span className="badge-eyebrow mb-3">Customer Reflections</span>
            <h2 className="font-serif text-4xl font-semibold text-emeraldDeep mb-4">
              Share Your Experience
            </h2>
            <form onSubmit={handleReviewSubmit} className="card-luxury bg-white p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Your Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                      className="p-1"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= reviewForm.rating ? 'fill-gold text-gold' : 'text-sand'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              {!user && (
                <input
                  required
                  placeholder="Your Name"
                  value={reviewForm.authorName}
                  onChange={(e) => setReviewForm((f) => ({ ...f, authorName: e.target.value }))}
                  className="input-field"
                />
              )}
              <input
                placeholder="Review Headline (Optional)"
                value={reviewForm.title}
                onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                className="input-field"
              />
              <input
                placeholder="Occasion (e.g. Birthday, Diwali, Wedding)"
                value={reviewForm.occasion}
                onChange={(e) => setReviewForm((f) => ({ ...f, occasion: e.target.value }))}
                className="input-field"
              />
              <textarea
                rows={3}
                required
                placeholder="Tell others how the unboxing felt..."
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                className="input-field"
              />
              <button disabled={submittingReview} className="btn-primary w-full">
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-serif text-3xl font-semibold text-emeraldDeep">
              Reviews ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <p className="text-sm text-muted card-luxury bg-white p-8">
                Be the first to share a note about this Arihant gift.
              </p>
            ) : (
              reviews.map((r) => (
                <div key={r._id} className="card-luxury bg-white p-6 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-emeraldDeep">{r.authorName}</span>
                      {r.isVerifiedPurchase && (
                        <span className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold">
                          Verified Gift
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-muted">{formatDate(r.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < r.rating ? 'fill-gold text-gold' : 'text-sand'
                          }`}
                        />
                      ))}
                    </div>
                    {r.occasion && (
                      <span className="text-[11px] text-goldDark font-medium">· {r.occasion}</span>
                    )}
                  </div>
                  {r.title && <p className="font-semibold text-sm text-ink">{r.title}</p>}
                  <p className="text-sm text-muted leading-relaxed">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Gifts */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-sand">
          <h2 className="font-serif text-4xl font-semibold text-emeraldDeep mb-8">
            You May Also Adore
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item, idx) => (
              <ProductCard key={item._id} product={item} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
