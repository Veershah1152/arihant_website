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
            className="no-print fixed inset-0 z-50 bg-emeraldDeep/55 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="no-print fixed inset-y-0 right-0 z-50 w-full max-w-md bg-ivory shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-sand bg-white">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-goldDark" />
                <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">
                  Your Gift Bag
                </h3>
                <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-semibold text-muted">
                  {cart?.itemCount || 0}
                </span>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="rounded-full p-2 text-muted hover:bg-cream hover:text-ink transition"
                aria-label="Close bag"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free shipping meter */}
            {cart?.items?.length > 0 && (
              <div className="px-6 py-3 bg-emeraldDeep text-ivory text-xs">
                <p className="flex items-center gap-1.5 mb-1.5 font-medium">
                  <Sparkles className="h-3.5 w-3.5 text-goldLight" />
                  {remaining === 0 ? (
                    <span>Unlocked! Complimentary insured shipping across India.</span>
                  ) : (
                    <span>
                      Add <strong className="text-goldLight">{formatINR(remaining)}</strong> more for
                      complimentary shipping
                    </span>
                  )}
                </p>
                <div className="h-1.5 rounded-full bg-ivory/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-gold to-goldLight transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {!cart?.items?.length ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="h-16 w-16 rounded-full bg-cream flex items-center justify-center mb-4">
                    <Gift className="h-8 w-8 text-goldDark" />
                  </div>
                  <h4 className="font-serif text-2xl font-semibold text-emeraldDeep mb-2">
                    Your bag is awaiting something thoughtful
                  </h4>
                  <p className="text-sm text-muted max-w-xs mb-6">
                    Explore our curated hampers, personalized leatherware, and heirloom festive boxes.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="btn-primary"
                  >
                    Explore Collections
                  </Link>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-4 rounded-2xl border border-sand bg-white p-3.5 shadow-soft"
                  >
                    <Link
                      to={`/product/${item.product?.slug}`}
                      onClick={() => setIsCartOpen(false)}
                      className="h-20 w-20 rounded-xl overflow-hidden bg-cream shrink-0"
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
                          className="text-sm font-semibold text-ink hover:text-emeraldDark line-clamp-2 leading-snug"
                        >
                          {item.product?.name}
                        </Link>
                        <button
                          onClick={() => removeCartItem(item._id)}
                          className="text-muted/70 hover:text-rose-600 transition p-0.5 shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {item.variantLabel && (
                        <p className="text-[11px] text-muted mt-0.5">{item.variantLabel}</p>
                      )}
                      {item.giftPackaging?.name && item.packagingPrice > 0 && (
                        <p className="text-[11px] text-goldDark mt-0.5">
                          + {item.giftPackaging.name} ({formatINR(item.packagingPrice)})
                        </p>
                      )}
                      {Object.entries(item.customizationData || {}).filter(([, v]) => v).length >
                        0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {Object.entries(item.customizationData)
                            .filter(([, v]) => v)
                            .map(([k, v]) => (
                              <span
                                key={k}
                                className="inline-block rounded-md bg-cream px-1.5 py-0.5 text-[10px] font-medium text-emeraldDark"
                              >
                                {String(v)}
                              </span>
                            ))}
                        </div>
                      )}
                      {item.giftMessage && (
                        <p className="text-[11px] italic text-muted mt-1 line-clamp-1">
                          “{item.giftMessage}”
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-sand bg-ivory">
                          <button
                            onClick={() => updateCartItemQty(item._id, item.quantity - 1)}
                            className="p-1.5 hover:text-emeraldDark"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateCartItemQty(item._id, item.quantity + 1)}
                            className="p-1.5 hover:text-emeraldDark"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-emeraldDeep">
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
              <div className="border-t border-sand bg-white p-6 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Subtotal (Inclusive of GST)</span>
                  <span className="font-serif text-2xl font-bold text-emeraldDeep">
                    {formatINR(cart.subtotal)}
                  </span>
                </div>
                <p className="text-[11px] text-muted">
                  Coupons, gift recipient note & delivery speed selected at checkout.
                </p>
                <div className="grid grid-cols-1 gap-2 pt-1">
                  <Link
                    to="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="btn-gold w-full"
                  >
                    Proceed to Checkout <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/cart"
                    onClick={() => setIsCartOpen(false)}
                    className="btn-outline w-full py-2.5 text-xs"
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
