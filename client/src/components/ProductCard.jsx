import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star } from 'lucide-react';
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

  let statusBadge = null;
  if (product.isBestseller) {
    statusBadge = {
      label: 'Bestseller',
      className: 'bg-light-secondary-container text-light-on-secondary-container',
    };
  } else if (product.isCustomizable) {
    statusBadge = {
      label: 'Personalizable',
      className: 'bg-light-primary-container text-light-on-primary-container',
    };
  } else if (product.isNewArrival) {
    statusBadge = {
      label: 'New Edition',
      className: 'bg-light-tertiary-container text-light-on-tertiary-container',
    };
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.2) }}
      className="group h-full flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden transition-shadow duration-state-change hover:shadow-md"
    >
      <div>
        <Link
          to={`/product/${product.slug}`}
          className="relative aspect-square overflow-hidden bg-light-surface-container block"
        >
          <SafeImage
            src={primaryImg}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-image-zoom ease-image-zoom group-hover:scale-105"
          />

          {statusBadge && (
            <span
              className={`absolute top-gutter-sm left-gutter-sm inline-flex items-center px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm uppercase ${statusBadge.className}`}
            >
              {statusBadge.label}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product._id);
            }}
            aria-label={`Add ${product.name} to wishlist`}
            className={`absolute top-gutter-sm right-gutter-sm w-9 h-9 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant flex items-center justify-center transition-colors duration-state-change ${
              wishlisted
                ? 'text-light-primary'
                : 'text-light-on-surface hover:text-light-primary'
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-light-primary' : ''}`} strokeWidth={1.75} />
          </button>
        </Link>

        <div className="p-gutter-md flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-xs text-light-secondary tabular-nums">
            <Star className="h-3.5 w-3.5 fill-light-secondary text-light-secondary" />
            <span className="font-label text-label-md text-light-on-surface">
              {(product.averageRating || 4.8).toFixed(1)}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              ({product.reviewCount || 0})
            </span>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="font-title text-title-md text-light-on-surface hover:text-light-primary transition-colors line-clamp-2"
          >
            {product.name}
          </Link>

          <div className="flex items-baseline flex-wrap gap-gutter-sm tabular-nums pt-gutter-xs">
            <span className="font-title text-title-md text-light-primary">
              {formatINR(product.price)}
            </span>
            {hasDiscount && (
              <>
                <span className="font-body text-body-sm text-light-on-surface-variant line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
                <span className="font-label text-label-sm text-light-tertiary">
                  Save {discountPercent}%
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <footer className="px-gutter-md pb-gutter-md">
        {product.stock <= 0 ? (
          <span className="w-full inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container text-light-on-surface-variant font-label text-label-lg">
            Sold Out
          </span>
        ) : hasRequiredCustom ? (
          <Link
            to={`/product/${product.slug}`}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded border border-light-primary bg-light-surface-container-lowest text-light-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary hover:text-light-on-primary"
          >
            Personalize Gift
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded border border-light-primary bg-light-surface-container-lowest text-light-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary hover:text-light-on-primary"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            <span>Quick Add</span>
          </button>
        )}
      </footer>
    </motion.article>
  );
}
