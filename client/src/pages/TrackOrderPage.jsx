import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Package, Sparkles, Box, Truck, CheckCircle2, ExternalLink } from 'lucide-react';
import api, { formatINR, formatDate, STATUS_COLORS, humanizeStatus } from '../lib/api';

const STEPS = [
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'personalizing', label: 'Personalizing', icon: Sparkles },
  { key: 'packed', label: 'Packed', icon: Box },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Package },
];

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [contact, setContact] = useState(searchParams.get('contact') || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const lookup = async (num, cnt) => {
    if (!num) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders/track', {
        params: { orderNumber: num.trim(), contact: cnt.trim() },
      });
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      setError(err.userMessage || 'Order not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('order')) {
      lookup(searchParams.get('order'), searchParams.get('contact') || '');
    }
  }, [searchParams]);

  const currentStepIdx = order
    ? Math.max(
        0,
        STEPS.findIndex((s) => s.key === order.orderStatus)
      )
    : -1;

  return (
    <div className="section-container py-12 sm:py-16 max-w-4xl">
      <div className="text-center mb-10">
        <span className="badge-eyebrow mb-3">Live Shipment Status</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
          Track Your Arihant Gift
        </h1>
        <p className="text-sm text-muted mt-2">
          Enter your order number (e.g. ARI-20261215-A101) and email or phone used at checkout.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          lookup(orderNumber, contact);
        }}
        className="card-luxury bg-white p-6 grid grid-cols-1 sm:grid-cols-12 gap-3 mb-8"
      >
        <input
          required
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
          placeholder="Order Number (ARI-...)"
          className="input-field sm:col-span-5 uppercase"
        />
        <input
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="Email or Phone (optional)"
          className="input-field sm:col-span-4"
        />
        <button disabled={loading} className="btn-primary sm:col-span-3">
          <Search className="h-4 w-4" /> {loading ? 'Checking...' : 'Track'}
        </button>
      </form>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="card-luxury bg-white p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-sand">
            <div>
              <p className="text-xs text-muted uppercase tracking-wider font-semibold">Order</p>
              <h2 className="font-serif text-3xl font-bold text-emeraldDeep">{order.orderNumber}</h2>
              <p className="text-xs text-muted mt-1">Placed on {formatDate(order.createdAt)}</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_COLORS[order.orderStatus]}`}>
                {humanizeStatus(order.orderStatus)}
              </span>
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_COLORS[order.paymentStatus]}`}>
                Payment: {humanizeStatus(order.paymentStatus)}
              </span>
            </div>
          </div>

          {/* Stepper */}
          <div className="grid grid-cols-5 gap-2">
            {STEPS.map(({ key, label, icon: Icon }, idx) => {
              const done = idx <= currentStepIdx && order.orderStatus !== 'cancelled';
              return (
                <div key={key} className="text-center">
                  <div
                    className={`h-10 w-10 mx-auto rounded-full flex items-center justify-center border-2 transition ${
                      done
                        ? 'bg-emeraldDark border-emeraldDark text-goldLight'
                        : 'bg-cream border-sand text-muted'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className={`text-[11px] mt-2 font-semibold ${done ? 'text-emeraldDeep' : 'text-muted'}`}>
                    {label}
                  </p>
                </div>
              );
            })}
          </div>

          {order.trackingNumber && (
            <div className="rounded-2xl bg-cream/70 border border-sand p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <p className="text-xs text-muted">Courier Partner & AWB</p>
                <p className="font-bold text-emeraldDeep">
                  {order.courierName || 'Courier'} — {order.trackingNumber}
                </p>
              </div>
              {order.trackingUrl && (
                <a
                  href={order.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline py-2 px-4 text-xs"
                >
                  Open Carrier Tracking <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}

          {/* Status History */}
          <div>
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep mb-3">
              Timeline Updates
            </h3>
            <div className="space-y-3 border-l-2 border-sand pl-4">
              {[...(order.statusHistory || [])].reverse().map((h, i) => (
                <div key={i} className="relative">
                  <span className="h-2.5 w-2.5 rounded-full bg-gold absolute -left-[22px] top-1.5" />
                  <p className="text-sm font-semibold text-emeraldDeep">
                    {humanizeStatus(h.status)}{' '}
                    <span className="text-xs font-normal text-muted">· {formatDate(h.timestamp)}</span>
                  </p>
                  <p className="text-xs text-muted">{h.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-sand flex justify-between items-baseline">
            <span className="text-sm text-muted">Order Total</span>
            <span className="font-serif text-3xl font-bold text-emeraldDeep">
              {formatINR(order.totalAmount)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
