import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Sparkles, Star } from 'lucide-react';
import SafeImage from './SafeImage';
import { useStore, useToast } from '../context/AppContext';
import { formatINR } from '../lib/api';

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const { showToast } = useToast();
  const wishlisted = isWishlisted(product._id);

  const hasDiscount = product.compareAtPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const primaryImg = product.images?.[0]?.url;
  const secondaryImg = product.images?.[1]?.url || primaryImg;
  const hasRequiredCustom = product.customizationOptions?.some((o) => o.required);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (hasRequiredCustom) {
      showToast('Select your personalization details on the product page', 'info');
      return;
    }
    try {
      await addToCart({
        productId: product._id,
        variantLabel: product.variants?.[0]?.label || '',
        quantity: 1,
      });
    } catch (err) {
      showToast(err.userMessage || 'Unable to add item', 'error');
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.05, 0.25) }}
      className="group flex flex-col card-luxury overflow-hidden hover:shadow-elevated hover:-translate-y-1"
    >
      {/* Image */}
      <Link
        to={`/product/${product.slug}`}
        className="relative aspect-[4/4] w-full overflow-hidden bg-cream block"
      >
        <SafeImage
          src={primaryImg}
          alt={product.name}
          className="h-full w-full object-cover transition-all duration-700 group-hover:scale-105 group-hover:opacity-0"
        />
        <SafeImage
          src={secondaryImg}
          alt={product.name}
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.isBestseller && (
            <span className="rounded-full bg-emeraldDeep/90 backdrop-blur px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-goldLight">
              Bestseller
            </span>
          )}
          {hasDiscount && (
            <span className="rounded-full bg-roseAccent px-2.5 py-1 text-[10px] font-semibold text-white">
              {discountPercent}% OFF
            </span>
          )}
          {product.isCustomizable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/92 backdrop-blur px-2.5 py-1 text-[10px] font-semibold text-emeraldDark shadow-sm">
              <Sparkles className="h-3 w-3 text-goldDark" /> Personalizable
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product._id);
          }}
          aria-label="Toggle wishlist"
          className={`absolute top-3 right-3 z-10 h-9 w-9 rounded-full backdrop-blur flex items-center justify-center transition ${
            wishlisted
              ? 'bg-rose-50 text-rose-600 shadow-sm'
              : 'bg-white/85 text-emeraldDark hover:bg-white hover:scale-105'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-500' : ''}`} />
        </button>

        {/* Quick add overlay */}
        {product.stock > 0 ? (
          hasRequiredCustom ? (
            <div className="absolute inset-x-3 bottom-3 z-10 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
              <span className="flex w-full items-center justify-center gap-2 rounded-full bg-emeraldDeep/95 py-2.5 text-xs font-semibold text-goldLight shadow-lg">
                <Sparkles className="h-3.5 w-3.5" /> Personalize & Add
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-center gap-2 rounded-full bg-emeraldDeep/95 py-2.5 text-xs font-semibold text-ivory shadow-lg translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-gold hover:text-emeraldDeep transition-all duration-300"
            >
              <ShoppingBag className="h-3.5 w-3.5" /> Quick Add
            </button>
          )
        ) : (
          <div className="absolute inset-x-3 bottom-3 z-10 rounded-full bg-stone-900/80 py-2 text-center text-xs font-semibold text-white">
            Currently Sold Out
          </div>
        )}
      </Link>

      {/* Details */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-goldDark truncate">
            {product.category?.name || 'Luxury Gift'}
          </span>
          {product.reviewCount > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink/80 shrink-0">
              <Star className="h-3 w-3 fill-gold text-gold" />
              {product.averageRating.toFixed(1)}
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="font-serif text-xl font-semibold text-emeraldDeep leading-snug line-clamp-2 hover:text-goldDark transition"
        >
          {product.name}
        </Link>

        <p className="text-xs text-muted line-clamp-2 mt-1.5 leading-relaxed flex-1">
          {product.shortDescription}
        </p>

        <div className="mt-4 pt-3 border-t border-sand/60 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-emeraldDeep">{formatINR(product.price)}</span>
            {hasDiscount && (
              <span className="text-xs text-muted line-through">
                {formatINR(product.compareAtPrice)}
              </span>
            )}
          </div>
          {product.stock > 0 && product.stock <= 5 && (
            <span className="text-[10px] font-semibold text-amber-700">Only {product.stock} left</span>
          )}
        </div>
      </div>
    </motion.article>
  );
}
