import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, Gift, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/AppContext';
import { formatINR } from '../lib/api';
import SafeImage from '../components/SafeImage';

export default function CartPage() {
  const { cart, updateCartItemQty, removeCartItem, settings } = useStore();
  const threshold = settings?.shippingConfig?.freeShippingThreshold || 1999;
  const estShipping = cart.subtotal >= threshold ? 0 : settings?.shippingConfig?.standardCharge || 99;

  if (!cart?.items?.length) {
    return (
      <div className="section-container py-24 text-center">
        <div className="h-20 w-20 rounded-full bg-cream mx-auto flex items-center justify-center mb-5">
          <Gift className="h-9 w-9 text-goldDark" />
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep mb-3">
          Your Gift Bag is Empty
        </h1>
        <p className="text-muted max-w-md mx-auto mb-8">
          Explore curated hampers, monogrammed keepsakes, and festive luxury boxes crafted by Arihant.
        </p>
        <Link to="/shop" className="btn-primary">
          Explore Collections <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="section-container py-12">
      <div className="mb-8">
        <span className="badge-eyebrow mb-2">Review Selection</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
          Your Gift Bag ({cart.itemCount})
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item._id}
              className="card-luxury bg-white p-5 flex flex-col sm:flex-row gap-5"
            >
              <Link
                to={`/product/${item.product?.slug}`}
                className="h-28 w-28 rounded-2xl overflow-hidden bg-cream shrink-0"
              >
                <SafeImage
                  src={item.product?.images?.[0]?.url}
                  alt={item.product?.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex-1 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link
                      to={`/product/${item.product?.slug}`}
                      className="font-serif text-2xl font-semibold text-emeraldDeep hover:text-goldDark transition"
                    >
                      {item.product?.name}
                    </Link>
                    {item.variantLabel && (
                      <p className="text-xs text-muted mt-0.5">Edition: {item.variantLabel}</p>
                    )}
                    {item.giftPackaging?.name && (
                      <p className="text-xs text-goldDark mt-0.5">
                        Packaging: {item.giftPackaging.name}{' '}
                        {item.packagingPrice > 0 ? `(+${formatINR(item.packagingPrice)})` : '(Complimentary)'}
                      </p>
                    )}
                    {Object.entries(item.customizationData || {}).filter(([, v]) => v).length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {Object.entries(item.customizationData)
                          .filter(([, v]) => v)
                          .map(([k, v]) => (
                            <span
                              key={k}
                              className="rounded-lg bg-cream px-2.5 py-1 text-[11px] font-medium text-emeraldDark"
                            >
                              {k.replace(/_/g, ' ')}: {String(v)}
                            </span>
                          ))}
                      </div>
                    )}
                    {item.giftMessage && (
                      <p className="text-xs italic text-muted mt-2 bg-ivory rounded-lg px-3 py-1.5 border border-sand/60">
                        Note: “{item.giftMessage}”
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => removeCartItem(item._id)}
                    className="rounded-full p-2 text-muted hover:bg-rose-50 hover:text-rose-600 transition"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-sand/60">
                  <div className="inline-flex items-center rounded-full border border-sand bg-ivory">
                    <button
                      onClick={() => updateCartItemQty(item._id, item.quantity - 1)}
                      className="p-2 hover:text-emeraldDark"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateCartItemQty(item._id, item.quantity + 1)}
                      className="p-2 hover:text-emeraldDark"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="font-serif text-2xl font-bold text-emeraldDeep">
                    {formatINR(item.lineTotal)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="card-luxury bg-white p-6 sticky top-28 space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep pb-3 border-b border-sand">
              Order Summary
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Items Subtotal</span>
                <span className="font-semibold">{formatINR(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Estimated Shipping</span>
                <span className={estShipping === 0 ? 'text-emerald-700 font-semibold' : 'font-semibold'}>
                  {estShipping === 0 ? 'FREE' : formatINR(estShipping)}
                </span>
              </div>
            </div>
            <div className="pt-3 border-t border-sand flex items-baseline justify-between">
              <span className="font-semibold text-emeraldDeep">Estimated Total</span>
              <span className="font-serif text-3xl font-bold text-emeraldDeep">
                {formatINR(cart.subtotal + estShipping)}
              </span>
            </div>
            <p className="text-[11px] text-muted">
              Taxes included. Apply coupon codes & choose gift slip privacy at checkout.
            </p>
            <Link to="/checkout" className="btn-gold w-full py-3.5">
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="flex items-center gap-2 text-[11px] text-muted pt-1 justify-center">
              <ShieldCheck className="h-4 w-4 text-goldDark" />
              <span>Secure checkout · Razorpay, UPI & COD</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
