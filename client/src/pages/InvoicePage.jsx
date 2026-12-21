import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer, ArrowLeft, Gift } from 'lucide-react';
import api, { formatINR, formatDate } from '../lib/api';
import BrandLogo from '../components/BrandLogo';

export default function InvoicePage() {
  const { orderId } = useParams();
  const [data, setData] = useState(null);
  const [mode, setMode] = useState('invoice'); // 'invoice' | 'packing'

  useEffect(() => {
    api
      .get(`/orders/${orderId}/invoice`)
      .then((res) => setData(res.data))
      .catch(() => setData(null));
  }, [orderId]);

  if (!data) {
    return (
      <div className="section-container py-20 text-center text-muted">
        Loading printable document... (Please sign in if prompted.)
      </div>
    );
  }

  const { order, store } = data;
  const hidePrices = mode === 'packing' && order.hidePriceOnSlip;

  return (
    <div className="section-container py-8 max-w-4xl">
      {/* Screen-only toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
        <Link to={-1} className="inline-flex items-center gap-1.5 text-sm font-semibold text-emeraldDark hover:text-goldDark">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full border border-sand bg-white p-1">
            <button
              onClick={() => setMode('invoice')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                mode === 'invoice' ? 'bg-emeraldDark text-ivory' : 'text-muted'
              }`}
            >
              Tax Invoice
            </button>
            <button
              onClick={() => setMode('packing')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                mode === 'packing' ? 'bg-emeraldDark text-ivory' : 'text-muted'
              }`}
            >
              Packing / Gift Slip
            </button>
          </div>
          <button onClick={() => window.print()} className="btn-gold py-2 px-5 text-xs">
            <Printer className="h-4 w-4" /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Printable Sheet */}
      <div className="print-sheet card-luxury bg-white p-8 sm:p-12 space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-sand pb-6">
          <div className="space-y-2">
            <BrandLogo size="lg" to="" />
            <p className="text-xs text-muted max-w-xs">{store.address}</p>
            <p className="text-xs text-muted">
              {store.email} · {store.phone}
            </p>
            {mode === 'invoice' && store.gstNumber && (
              <p className="text-xs font-semibold text-emeraldDeep">GSTIN: {store.gstNumber}</p>
            )}
          </div>
          <div className="text-right space-y-1">
            <h1 className="font-serif text-3xl font-bold text-emeraldDeep uppercase tracking-wider">
              {mode === 'invoice' ? 'Tax Invoice' : 'Packing & Gift Slip'}
            </h1>
            {mode === 'invoice' && (
              <p className="text-xs font-semibold text-goldDark">Invoice: {order.invoiceNumber}</p>
            )}
            <p className="text-xs text-muted">Order: <strong className="text-ink">{order.orderNumber}</strong></p>
            <p className="text-xs text-muted">Date: {formatDate(order.invoiceDate || order.createdAt)}</p>
            <p className="text-xs text-muted uppercase">
              Payment: {order.paymentMethod.replace('_', ' ')} ({order.paymentStatus.replace('_', ' ')})
            </p>
          </div>
        </div>

        {/* Addresses */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="rounded-xl bg-ivory/70 p-4 border border-sand/60">
            <p className="text-[10px] font-bold uppercase tracking-widest text-goldDark mb-1">
              Deliver To
            </p>
            <p className="font-semibold text-emeraldDeep">{order.shippingAddress.fullName}</p>
            <p className="text-xs text-ink/80 mt-0.5">
              {order.shippingAddress.addressLine1}
              {order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}
            </p>
            <p className="text-xs text-ink/80">
              {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
            </p>
            <p className="text-xs text-muted mt-1">{order.shippingAddress.phone}</p>
          </div>
          <div className="rounded-xl bg-ivory/70 p-4 border border-sand/60">
            <p className="text-[10px] font-bold uppercase tracking-widest text-goldDark mb-1">
              Dispatch Notes
            </p>
            <p className="text-xs text-ink/80">Method: <strong className="capitalize">{order.shippingMethod}</strong></p>
            {order.courierName && <p className="text-xs text-ink/80">Courier: {order.courierName}</p>}
            {order.trackingNumber && <p className="text-xs text-ink/80">AWB: {order.trackingNumber}</p>}
            {order.hidePriceOnSlip && (
              <p className="text-xs font-semibold text-goldDark mt-1 inline-flex items-center gap-1">
                <Gift className="h-3.5 w-3.5" /> Surprise Gift — Prices hidden on packing slip
              </p>
            )}
            {order.giftRecipientNote && (
              <p className="text-xs italic text-muted mt-1">“{order.giftRecipientNote}”</p>
            )}
          </div>
        </div>

        {/* Line items */}
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-emeraldDark text-left text-[11px] uppercase tracking-wider text-emeraldDeep">
              <th className="py-2.5 pr-3">Gift Item & Personalization</th>
              <th className="py-2.5 px-2 text-center">Qty</th>
              {!hidePrices && (
                <>
                  <th className="py-2.5 px-2 text-right">Unit</th>
                  <th className="py-2.5 pl-2 text-right">Total</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-sand">
            {order.items.map((item, i) => (
              <tr key={i} className="align-top">
                <td className="py-3 pr-3">
                  <p className="font-semibold text-emeraldDeep">{item.name}</p>
                  <p className="text-xs text-muted">
                    SKU: {item.sku} {item.variantLabel ? `· ${item.variantLabel}` : ''}
                  </p>
                  {item.giftPackagingName && (
                    <p className="text-xs text-goldDark">Wrap: {item.giftPackagingName}</p>
                  )}
                  {Object.entries(item.customizationData || {}).filter(([, v]) => v).length > 0 && (
                    <p className="text-xs text-ink/80 mt-0.5">
                      Personalization:{' '}
                      {Object.entries(item.customizationData)
                        .filter(([, v]) => v)
                        .map(([k, v]) => `${k.replace(/_/g, ' ')}=${v}`)
                        .join(' | ')}
                    </p>
                  )}
                  {item.giftMessage && (
                    <p className="text-xs italic text-muted mt-0.5">Card Note: “{item.giftMessage}”</p>
                  )}
                </td>
                <td className="py-3 px-2 text-center font-semibold">{item.quantity}</td>
                {!hidePrices && (
                  <>
                    <td className="py-3 px-2 text-right">{formatINR(item.unitPrice + item.customizationPrice + item.packagingPrice)}</td>
                    <td className="py-3 pl-2 text-right font-semibold">{formatINR(item.lineTotal)}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        {!hidePrices && (
          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({order.couponCode})</span>
                  <span>-{formatINR(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span>{order.shippingCharge === 0 ? 'FREE' : formatINR(order.shippingCharge)}</span>
              </div>
              {order.codCharge > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted">COD Fee</span>
                  <span>{formatINR(order.codCharge)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-muted">
                <span>GST Included</span>
                <span>{formatINR(order.taxAmount)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t-2 border-emeraldDark font-bold text-base text-emeraldDeep">
                <span>Grand Total</span>
                <span>{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="text-center pt-6 border-t border-sand text-xs text-muted">
          Thank you for celebrating with <strong className="text-emeraldDeep">Arihant</strong> — crafted with care, wrapped by hand.
        </div>
      </div>
    </div>
  );
}
