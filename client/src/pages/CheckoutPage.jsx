import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ShieldCheck,
  Tag,
  Truck,
  CreditCard,
  Banknote,
  QrCode,
  Gift,
  ArrowRight,
  Copy,
} from 'lucide-react';
import api, { formatINR } from '../lib/api';
import { useAuth, useStore, useToast } from '../context/AppContext';
import SafeImage from '../components/SafeImage';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, settings, clearCart, fetchCart } = useStore();
  const { showToast } = useToast();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    landmark: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
  });
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [hidePriceOnSlip, setHidePriceOnSlip] = useState(false);
  const [giftRecipientNote, setGiftRecipientNote] = useState('');
  const [manualUtr, setManualUtr] = useState('');
  const [manualNote, setManualNote] = useState('');

  const [quote, setQuote] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      const def = user.savedAddresses?.find((a) => a.isDefault) || user.savedAddresses?.[0];
      setShippingAddress((prev) => ({
        ...prev,
        fullName: def?.fullName || user.name || prev.fullName,
        email: user.email || prev.email,
        phone: def?.phone || user.phone || prev.phone,
        addressLine1: def?.addressLine1 || prev.addressLine1,
        addressLine2: def?.addressLine2 || prev.addressLine2,
        landmark: def?.landmark || prev.landmark,
        city: def?.city || prev.city,
        state: def?.state || prev.state,
        pincode: def?.pincode || prev.pincode,
      }));
    }
  }, [user]);

  useEffect(() => {
    if (settings?.paymentConfig?.razorpayConfigured) {
      setPaymentMethod('razorpay');
    } else if (settings?.paymentConfig?.codEnabled !== false) {
      setPaymentMethod('cod');
    }
  }, [settings]);

  const refreshQuote = useCallback(async () => {
    if (!cart?.items?.length) return;
    try {
      const { data } = await api.post('/orders/quote', {
        items: cart.items.map((i) => ({
          productId: i.product._id,
          variantLabel: i.variantLabel,
          quantity: i.quantity,
          customizationData: i.customizationData,
          giftPackagingId: i.giftPackaging?.id || '',
          giftMessage: i.giftMessage,
        })),
        couponCode: appliedCoupon,
        shippingMethod,
        paymentMethod,
      });
      setQuote(data.quote);
    } catch {
      // ignore
    }
  }, [cart.items, appliedCoupon, shippingMethod, paymentMethod]);

  useEffect(() => {
    refreshQuote();
  }, [refreshQuote]);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const { data } = await api.post('/coupons/validate', {
        code: couponInput.trim(),
        subtotal: cart.subtotal,
      });
      setAppliedCoupon(data.coupon.code);
      setCouponMessage(`Applied ${data.coupon.code} — you save ${formatINR(data.coupon.discountAmount)}!`);
      showToast(`Coupon ${data.coupon.code} applied`);
    } catch (err) {
      setAppliedCoupon('');
      setCouponMessage(err.userMessage || 'Invalid coupon code');
    }
  };

  const handleSelectSavedAddress = (addr) => {
    setShippingAddress((prev) => ({
      ...prev,
      fullName: addr.fullName,
      phone: addr.phone,
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 || '',
      landmark: addr.landmark || '',
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!cart?.items?.length) {
      showToast('Your gift bag is empty', 'error');
      return;
    }
    if (paymentMethod === 'manual_upi' && !manualUtr.trim()) {
      showToast('Please enter your UPI UTR / transaction reference number', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: cart.items.map((i) => ({
          productId: i.product._id,
          variantLabel: i.variantLabel,
          quantity: i.quantity,
          customizationData: i.customizationData,
          giftPackagingId: i.giftPackaging?.id || '',
          giftMessage: i.giftMessage,
        })),
        shippingAddress,
        couponCode: appliedCoupon,
        shippingMethod,
        paymentMethod,
        hidePriceOnSlip,
        giftRecipientNote,
        manualPaymentReference: paymentMethod === 'manual_upi' ? manualUtr.trim() : '',
        manualPaymentNote: paymentMethod === 'manual_upi' ? manualNote.trim() : '',
      };

      const { data } = await api.post('/orders', payload);
      const order = data.order;

      if (paymentMethod === 'razorpay') {
        const rpRes = await api.post('/payments/razorpay/create-order', { orderId: order._id });
        const { keyId, razorpayOrderId, amount, currency } = rpRes.data;

        if (!window.Razorpay) {
          showToast('Razorpay SDK failed to load. Please retry or use UPI / COD.', 'error');
          setSubmitting(false);
          return;
        }

        const rzp = new window.Razorpay({
          key: keyId,
          amount,
          currency,
          name: 'Arihant Gifting',
          description: `Order ${order.orderNumber}`,
          order_id: razorpayOrderId,
          prefill: {
            name: shippingAddress.fullName,
            email: shippingAddress.email,
            contact: shippingAddress.phone,
          },
          theme: { color: '#162620' },
          handler: async (response) => {
            try {
              const verifyRes = await api.post('/payments/razorpay/verify', {
                orderId: order._id,
                ...response,
              });
              setPlacedOrder(verifyRes.data.order);
              await clearCart();
              showToast('Payment verified & order confirmed!');
            } catch (err) {
              showToast(err.userMessage || 'Payment verification failed', 'error');
            }
          },
        });
        rzp.open();
        setSubmitting(false);
        return;
      }

      setPlacedOrder(order);
      await fetchCart();
      showToast('Your Arihant gift order has been placed!');
    } catch (err) {
      showToast(err.userMessage || 'Could not place order. Please review your details.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="section-container py-16 max-w-2xl">
        <div className="card-luxury bg-white p-8 sm:p-12 text-center space-y-5">
          <div className="h-16 w-16 rounded-full bg-emerald-50 border border-emerald-200 mx-auto flex items-center justify-center">
            <CheckCircle2 className="h-9 w-9 text-emerald-700" />
          </div>
          <span className="badge-eyebrow">Order Received</span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
            Thank You for Gifting With Arihant
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            Your order <strong className="text-emeraldDeep">{placedOrder.orderNumber}</strong> has been created.
            {placedOrder.paymentMethod === 'manual_upi' &&
              ' Our studio team will verify your UPI reference and confirm dispatch shortly.'}
          </p>

          <div className="rounded-2xl bg-cream/70 border border-sand p-5 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Order Number</span>
              <span className="font-bold text-emeraldDeep">{placedOrder.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Payment Method</span>
              <span className="font-semibold uppercase text-xs">{placedOrder.paymentMethod.replace('_', ' ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Payment Status</span>
              <span className="font-semibold capitalize">{placedOrder.paymentStatus.replace('_', ' ')}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-sand">
              <span className="font-semibold text-emeraldDeep">Total Amount</span>
              <span className="font-serif text-2xl font-bold text-emeraldDeep">
                {formatINR(placedOrder.totalAmount)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={`/track-order?order=${placedOrder.orderNumber}&contact=${encodeURIComponent(
                placedOrder.guestEmail || ''
              )}`}
              className="btn-primary"
            >
              Track Your Order
            </Link>
            <Link to="/shop" className="btn-outline">
              Continue Browsing
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!cart?.items?.length) {
    return (
      <div className="section-container py-24 text-center">
        <h1 className="font-serif text-4xl font-semibold text-emeraldDeep mb-3">
          No items in your bag
        </h1>
        <p className="text-muted mb-6">Add a thoughtful gift before proceeding to checkout.</p>
        <Link to="/shop" className="btn-primary">
          Explore Gifts
        </Link>
      </div>
    );
  }

  const indianStates = [
    'Maharashtra', 'Karnataka', 'Delhi', 'Gujarat', 'Tamil Nadu', 'Telangana', 'Rajasthan',
    'Uttar Pradesh', 'West Bengal', 'Kerala', 'Punjab', 'Haryana', 'Madhya Pradesh', 'Goa',
    'Andhra Pradesh', 'Bihar', 'Odisha', 'Assam', 'Chandigarh', 'Other',
  ];

  const payCfg = settings?.paymentConfig || {};
  const shipCfg = settings?.shippingConfig || {};

  return (
    <div className="section-container py-10 sm:py-14">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="badge-eyebrow mb-2">
            {user ? 'Express Checkout' : 'Guest Checkout Enabled'}
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
            Complete Your Gift Order
          </h1>
        </div>
        {!user && (
          <Link to="/login" className="text-xs font-semibold text-goldDark hover:underline">
            Already have an account? Sign in →
          </Link>
        )}
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Address, Shipping, Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Saved addresses */}
          {user?.savedAddresses?.length > 0 && (
            <div className="card-luxury bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-goldDark mb-3">
                Saved Addresses
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {user.savedAddresses.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => handleSelectSavedAddress(addr)}
                    className="text-left rounded-xl border border-sand p-3 hover:border-gold hover:bg-cream/50 transition text-xs"
                  >
                    <p className="font-bold text-emeraldDeep mb-0.5">{addr.label} — {addr.fullName}</p>
                    <p className="text-muted line-clamp-2">
                      {addr.addressLine1}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Recipient & Shipping Address */}
          <div className="card-luxury bg-white p-6 space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">
              1. Recipient & Delivery Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name *</label>
                <input
                  required
                  value={shippingAddress.fullName}
                  onChange={(e) => setShippingAddress((a) => ({ ...a, fullName: e.target.value }))}
                  className="input-field"
                  placeholder="Recipient's full name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone Number *</label>
                <input
                  required
                  value={shippingAddress.phone}
                  onChange={(e) => setShippingAddress((a) => ({ ...a, phone: e.target.value }))}
                  className="input-field"
                  placeholder="+91 98XXXXXXXX"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email (for Invoice & Tracking) *</label>
              <input
                type="email"
                required
                value={shippingAddress.email}
                onChange={(e) => setShippingAddress((a) => ({ ...a, email: e.target.value }))}
                className="input-field"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Address Line 1 *</label>
              <input
                required
                value={shippingAddress.addressLine1}
                onChange={(e) => setShippingAddress((a) => ({ ...a, addressLine1: e.target.value }))}
                className="input-field"
                placeholder="Flat / House No., Building, Street"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Address Line 2 / Area</label>
                <input
                  value={shippingAddress.addressLine2}
                  onChange={(e) => setShippingAddress((a) => ({ ...a, addressLine2: e.target.value }))}
                  className="input-field"
                  placeholder="Locality or Apartment"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Landmark</label>
                <input
                  value={shippingAddress.landmark}
                  onChange={(e) => setShippingAddress((a) => ({ ...a, landmark: e.target.value }))}
                  className="input-field"
                  placeholder="Near park / metro"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">City *</label>
                <input
                  required
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress((a) => ({ ...a, city: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">State *</label>
                <select
                  value={shippingAddress.state}
                  onChange={(e) => setShippingAddress((a) => ({ ...a, state: e.target.value }))}
                  className="input-field"
                >
                  {indianStates.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Pincode *</label>
                <input
                  required
                  pattern="\d{6}"
                  maxLength={6}
                  value={shippingAddress.pincode}
                  onChange={(e) =>
                    setShippingAddress((a) => ({
                      ...a,
                      pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                    }))
                  }
                  className="input-field"
                  placeholder="411001"
                />
              </div>
            </div>

            {/* Gift Preferences */}
            <div className="rounded-xl bg-cream/65 border border-sand p-4 space-y-3 mt-2">
              <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={hidePriceOnSlip}
                  onChange={(e) => setHidePriceOnSlip(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-sand text-emeraldDark"
                />
                <span>
                  <strong className="text-emeraldDeep inline-flex items-center gap-1">
                    <Gift className="h-3.5 w-3.5 text-goldDark" /> Send as a surprise gift (hide prices on packing slip)
                  </strong>
                  <span className="block text-xs text-muted">
                    Digital GST invoice will only be sent to your email.
                  </span>
                </span>
              </label>
              <input
                value={giftRecipientNote}
                onChange={(e) => setGiftRecipientNote(e.target.value)}
                placeholder="Special delivery instruction (e.g. Call recipient before arriving, surprise birthday delivery)"
                className="input-field text-xs"
              />
            </div>
          </div>

          {/* Delivery Speed */}
          <div className="card-luxury bg-white p-6 space-y-3">
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep flex items-center gap-2">
              <Truck className="h-5 w-5 text-goldDark" /> 2. Shipping Method
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'standard',
                  title: 'Standard Insured Delivery',
                  desc: shipCfg.estimatedDaysText || '3–6 business days',
                  price:
                    cart.subtotal >= (shipCfg.freeShippingThreshold || 1999)
                      ? 'FREE'
                      : formatINR(shipCfg.standardCharge || 99),
                },
                {
                  id: 'express',
                  title: 'Express Air Priority',
                  desc: '1–3 business days (metro cities)',
                  price: formatINR(shipCfg.expressCharge || 249),
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setShippingMethod(m.id)}
                  className={`text-left rounded-2xl border p-4 transition ${
                    shippingMethod === m.id
                      ? 'border-gold bg-gold/10 shadow-sm'
                      : 'border-sand hover:border-gold/50'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold text-emeraldDeep">{m.title}</span>
                    <span className="text-xs font-bold text-goldDark">{m.price}</span>
                  </div>
                  <p className="text-xs text-muted">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="card-luxury bg-white p-6 space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">
              3. Payment Method
            </h3>
            <div className="space-y-3">
              {/* Razorpay */}
              {payCfg.razorpayEnabled !== false && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`w-full text-left flex items-start gap-3 rounded-2xl border p-4 transition ${
                    paymentMethod === 'razorpay'
                      ? 'border-gold bg-gold/10'
                      : 'border-sand hover:border-gold/50'
                  }`}
                >
                  <CreditCard className="h-5 w-5 text-goldDark shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-emeraldDeep">
                      Pay Online via Razorpay (UPI / Cards / NetBanking / Wallets)
                    </p>
                    <p className="text-xs text-muted mt-0.5">
                      {payCfg.razorpayConfigured
                        ? 'Instant encrypted verification with zero extra fees.'
                        : 'Ready for live/test keys — add Razorpay keys in server/.env to activate popup.'}
                    </p>
                  </div>
                </button>
              )}

              {/* Manual UPI */}
              {payCfg.manualUpiEnabled !== false && (
                <div
                  className={`rounded-2xl border transition ${
                    paymentMethod === 'manual_upi' ? 'border-gold bg-gold/5' : 'border-sand'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('manual_upi')}
                    className="w-full text-left flex items-start gap-3 p-4"
                  >
                    <QrCode className="h-5 w-5 text-goldDark shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-emeraldDeep">
                        Direct UPI / Bank Transfer (Manual Verification)
                      </p>
                      <p className="text-xs text-muted mt-0.5">
                        Transfer directly and share your UTR reference for fast studio verification.
                      </p>
                    </div>
                  </button>
                  {paymentMethod === 'manual_upi' && (
                    <div className="px-4 pb-4 space-y-3 border-t border-sand/60 pt-3">
                      <div className="rounded-xl bg-white border border-sand p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span>
                            UPI ID: <strong className="text-emeraldDeep">{payCfg.upiId || 'arihantgifts@icici'}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(payCfg.upiId || 'arihantgifts@icici');
                              showToast('UPI ID copied');
                            }}
                            className="inline-flex items-center gap-1 text-goldDark font-semibold"
                          >
                            <Copy className="h-3 w-3" /> Copy
                          </button>
                        </div>
                        <p className="text-muted">Payee: {payCfg.upiAccountName || 'Arihant Gifting Studio'}</p>
                        {payCfg.bankDetails && <p className="text-muted">{payCfg.bankDetails}</p>}
                      </div>
                      <input
                        required
                        value={manualUtr}
                        onChange={(e) => setManualUtr(e.target.value)}
                        placeholder="Enter 12-digit UPI UTR / Bank Reference Number *"
                        className="input-field text-xs"
                      />
                      <input
                        value={manualNote}
                        onChange={(e) => setManualNote(e.target.value)}
                        placeholder="App used or sender name (optional)"
                        className="input-field text-xs"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Cash on Delivery */}
              {payCfg.codEnabled !== false && shipCfg.codEnabled !== false && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`w-full text-left flex items-start gap-3 rounded-2xl border p-4 transition ${
                    paymentMethod === 'cod'
                      ? 'border-gold bg-gold/10'
                      : 'border-sand hover:border-gold/50'
                  }`}
                >
                  <Banknote className="h-5 w-5 text-goldDark shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-emeraldDeep">Cash on Delivery (COD)</p>
                    <p className="text-xs text-muted mt-0.5">
                      Pay in cash or UPI upon delivery
                      {shipCfg.codCharge > 0 ? ` (+${formatINR(shipCfg.codCharge)} handling fee)` : ''}.
                    </p>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right column: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="card-luxury bg-white p-6 sticky top-28 space-y-5">
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep pb-3 border-b border-sand">
              Order Summary ({cart.itemCount})
            </h3>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item._id} className="flex gap-3 text-sm">
                  <SafeImage
                    src={item.product?.images?.[0]?.url}
                    alt={item.product?.name}
                    className="h-14 w-14 rounded-xl object-cover bg-cream shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-ink line-clamp-1">{item.product?.name}</p>
                    <p className="text-xs text-muted">
                      Qty {item.quantity} {item.variantLabel ? `· ${item.variantLabel}` : ''}
                    </p>
                  </div>
                  <span className="font-semibold text-emeraldDeep shrink-0">
                    {formatINR(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="pt-3 border-t border-sand space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="h-3.5 w-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon (e.g. ARIHANT10)"
                    className="input-field pl-9 py-2 text-xs uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-xl bg-emeraldDark px-4 py-2 text-xs font-semibold text-ivory hover:bg-emeraldSoft"
                >
                  Apply
                </button>
              </div>
              {couponMessage && (
                <p className={`text-xs font-medium ${appliedCoupon ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {couponMessage}
                </p>
              )}
            </div>

            {/* Totals */}
            <div className="space-y-2 pt-3 border-t border-sand text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span>{formatINR(quote?.subtotal ?? cart.subtotal)}</span>
              </div>
              {quote?.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount ({quote.couponCode})</span>
                  <span>-{formatINR(quote.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span className={quote?.shippingCharge === 0 ? 'text-emerald-700 font-semibold' : ''}>
                  {quote?.shippingCharge === 0 ? 'FREE' : formatINR(quote?.shippingCharge || 0)}
                </span>
              </div>
              {quote?.codCharge > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted">COD Handling</span>
                  <span>{formatINR(quote.codCharge)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-muted">
                <span>Estimated GST Included</span>
                <span>{formatINR(quote?.taxAmount || 0)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-sand">
                <span className="font-semibold text-emeraldDeep">Total Payable</span>
                <span className="font-serif text-3xl font-bold text-emeraldDeep">
                  {formatINR(quote?.totalAmount ?? cart.subtotal)}
                </span>
              </div>
            </div>

            <button disabled={submitting} type="submit" className="btn-gold w-full py-4 text-sm">
              {submitting
                ? 'Placing Your Order...'
                : paymentMethod === 'razorpay'
                ? `Pay Securely · ${formatINR(quote?.totalAmount ?? cart.subtotal)}`
                : `Confirm Order · ${formatINR(quote?.totalAmount ?? cart.subtotal)}`}
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-muted">
              <ShieldCheck className="h-4 w-4 text-goldDark" />
              <span>SSL Encrypted · Insured Gift Transit</span>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
