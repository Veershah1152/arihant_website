import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, Gift, Sparkles, ArrowRight } from 'lucide-react';
import { useStore } from '../context/AppContext';
import { formatINR } from '../lib/api';
import SafeImage from './SafeImage';

export default function CartDrawer() {
  const { cart, isCartOpen, setIsCartOpen, updateCartItemQty, removeCartItem, settings } =
    useStore();

  const freeThreshold = settings?.shippingConfig?.freeShippingThreshold || 1999;
  const remaining = Math.max(0, freeThreshold - (cart?.subtotal || 0));
  const progress = Math.min(100, ((cart?.subtotal || 0) / freeThreshold) * 100);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="no-print fixed inset-0 z-50 bg-light-inverse-surface/55 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            className="no-print fixed inset-y-0 right-0 z-50 w-full max-w-md bg-light-surface border-l border-light-outline-variant shadow-elevated flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-light-outline-variant bg-light-surface-bright">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-light-primary" strokeWidth={1.75} />
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  Your Gift Bag
                </h3>
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm tabular-nums">
                  {cart?.itemCount || 0}
                </span>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container transition-colors"
                aria-label="Close bag"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free shipping meter */}
            {cart?.items?.length > 0 && (
              <div className="px-6 py-3 bg-light-primary-container text-light-on-primary-container border-b border-light-outline-variant">
                <p className="flex items-center gap-1.5 mb-1.5 font-body text-body-sm font-bold">
                  <Sparkles className="h-3.5 w-3.5 text-light-primary shrink-0" />
                  {remaining === 0 ? (
                    <span>Complimentary silk ribbon wrap &amp; insured shipping unlocked.</span>
                  ) : (
                    <span>
                      Add <span className="tabular-nums">{formatINR(remaining)}</span> more for
                      complimentary shipping
                    </span>
                  )}
                </p>
                <div className="h-1.5 rounded-sm bg-light-surface-bright overflow-hidden">
                  <div
                    className="h-full bg-light-primary transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3">
              {!cart?.items?.length ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-light-surface-container flex items-center justify-center mb-4">
                    <Gift className="h-7 w-7 text-light-primary" strokeWidth={1.6} />
                  </div>
                  <h4 className="font-headline text-headline-sm text-light-on-surface mb-2">
                    Your gift bag is empty
                  </h4>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-xs mb-6">
                    Explore handcrafted hampers, monogrammed leatherware, and heirloom keepsakes.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="btn-primary"
                  >
                    Shop Collections
                  </Link>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-3.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-3.5"
                  >
                    <Link
                      to={`/product/${item.product?.slug}`}
                      onClick={() => setIsCartOpen(false)}
                      className="h-20 w-20 rounded overflow-hidden bg-light-surface-container shrink-0"
                    >
                      <SafeImage
                        src={item.product?.images?.[0]?.url}
                        alt={item.product?.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${item.product?.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="font-title text-title-sm text-light-on-surface hover:text-light-primary line-clamp-2"
                        >
                          {item.product?.name}
                        </Link>
                        <button
                          onClick={() => removeCartItem(item._id)}
                          className="text-light-on-surface-variant hover:text-light-error transition-colors shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {item.variantLabel && (
                        <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                          {item.variantLabel}
                        </p>
                      )}
                      {item.giftPackaging?.name && item.packagingPrice > 0 && (
                        <p className="font-body text-body-sm text-light-secondary mt-0.5 tabular-nums">
                          + {item.giftPackaging.name} ({formatINR(item.packagingPrice)})
                        </p>
                      )}
                      {item.giftMessage && (
                        <p className="font-body text-body-sm italic text-light-on-surface-variant mt-1 line-clamp-1">
                          “{item.giftMessage}”
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded border border-light-outline-variant bg-light-surface-bright">
                          <button
                            onClick={() => updateCartItemQty(item._id, item.quantity - 1)}
                            className="p-1.5 hover:bg-light-surface-container"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 font-label text-label-md tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartItemQty(item._id, item.quantity + 1)}
                            className="p-1.5 hover:bg-light-surface-container"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-title text-title-sm text-light-primary tabular-nums">
                          {formatINR(item.lineTotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart?.items?.length > 0 && (
              <div className="border-t border-light-outline-variant bg-light-surface-bright p-6 space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Subtotal (Inclusive of GST)
                  </span>
                  <span className="font-headline text-headline-sm text-light-primary tabular-nums">
                    {formatINR(cart.subtotal)}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Coupons, surprise gift slip option &amp; delivery speed chosen at checkout.
                </p>
                <div className="grid grid-cols-1 gap-2 pt-1">
                  <Link
                    to="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="btn-primary w-full"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/cart"
                    onClick={() => setIsCartOpen(false)}
                    className="btn-outline w-full py-2.5"
                  >
                    View Full Bag
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
