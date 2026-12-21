import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Printer, Truck, Search, X, Sparkles } from 'lucide-react';
import api, { formatINR, formatDate, STATUS_COLORS, humanizeStatus } from '../../lib/api';
import { useToast } from '../../context/AppContext';

const ORDER_STATUSES = [
  'pending', 'confirmed', 'personalizing', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned',
];

export default function AdminOrders() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [shipForm, setShipForm] = useState({ courierName: 'BlueDart Express', trackingNumber: '', provider: 'manual' });

  const load = useCallback(async () => {
    const { data } = await api.get('/orders', {
      params: { status: statusFilter, search: search || undefined, limit: 50 },
    });
    setOrders(data.orders || []);
  }, [statusFilter, search]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (orderId, orderStatus, paymentStatus) => {
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { orderStatus, paymentStatus });
      showToast(`Order updated to ${humanizeStatus(orderStatus || data.order.orderStatus)}`);
      setSelected(data.order);
      load();
    } catch (err) {
      showToast(err.userMessage || 'Update failed', 'error');
    }
  };

  const handleShip = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/orders/${selected._id}/ship`, shipForm);
      showToast('Shipment dispatched & tracking updated!');
      setSelected(data.order);
      load();
    } catch (err) {
      showToast(err.userMessage || 'Dispatch failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Order Management & Fulfillment</h2>
        <p className="text-xs text-muted">Review personalization notes, assign couriers, print invoices & packing slips.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order #, name, AWB..." className="input-field pl-10 py-2 text-xs" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-sand bg-white px-3 py-2 text-xs font-semibold">
          <option value="all">All Statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{humanizeStatus(s)}</option>)}
        </select>
      </div>

      <div className="card-luxury bg-white overflow-x-auto">
        <table className="w-full text-sm min-w-[760px]">
          <thead className="text-left text-[11px] uppercase tracking-wider text-muted border-b border-sand bg-ivory/60">
            <tr>
              <th className="py-3 px-4">Order</th>
              <th className="py-3 px-3">Customer</th>
              <th className="py-3 px-3">Items</th>
              <th className="py-3 px-3">Payment</th>
              <th className="py-3 px-3">Fulfillment</th>
              <th className="py-3 px-3 text-right">Total</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand/60">
            {orders.map((o) => (
              <tr key={o._id} className="hover:bg-ivory/40">
                <td className="py-3 px-4">
                  <p className="font-semibold text-emeraldDeep">{o.orderNumber}</p>
                  <p className="text-[11px] text-muted">{formatDate(o.createdAt)}</p>
                </td>
                <td className="py-3 px-3">
                  <p className="font-medium text-ink">{o.shippingAddress?.fullName}</p>
                  <p className="text-[11px] text-muted">{o.shippingAddress?.city}</p>
                </td>
                <td className="py-3 px-3 text-xs">{o.items?.length || 0} item(s)</td>
                <td className="py-3 px-3">
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[o.paymentStatus]}`}>
                    {humanizeStatus(o.paymentStatus)}
                  </span>
                  <p className="text-[10px] text-muted uppercase mt-0.5">{o.paymentMethod.replace('_', ' ')}</p>
                </td>
                <td className="py-3 px-3">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[o.orderStatus]}`}>
                    {humanizeStatus(o.orderStatus)}
                  </span>
                </td>
                <td className="py-3 px-3 text-right font-bold">{formatINR(o.totalAmount)}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button onClick={() => { setSelected(o); setShipForm({ courierName: o.courierName || 'BlueDart Express', trackingNumber: o.trackingNumber || '', provider: o.shippingProvider || 'manual' }); }} className="text-xs font-semibold text-goldDark hover:underline">
                    Manage
                  </button>
                  <Link to={`/invoice/${o._id}`} className="inline-flex items-center text-emeraldDark hover:text-goldDark" title="Invoice & Packing Slip">
                    <Printer className="h-4 w-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-[80] bg-emeraldDeep/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-lg bg-ivory h-full overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-sand pb-4">
              <div>
                <h3 className="font-serif text-3xl font-semibold text-emeraldDeep">{selected.orderNumber}</h3>
                <p className="text-xs text-muted">{selected.shippingAddress?.fullName} · {selected.shippingAddress?.phone}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-full p-2 hover:bg-cream"><X className="h-5 w-5" /></button>
            </div>

            {/* Status Switcher */}
            <div className="card-luxury bg-white p-4 space-y-3">
              <p className="text-xs font-semibold text-emeraldDeep">Update Fulfillment & Payment</p>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={selected.orderStatus}
                  onChange={(e) => updateStatus(selected._id, e.target.value, selected.paymentStatus)}
                  className="input-field py-2 text-xs"
                >
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{humanizeStatus(s)}</option>)}
                </select>
                <select
                  value={selected.paymentStatus}
                  onChange={(e) => updateStatus(selected._id, selected.orderStatus, e.target.value)}
                  className="input-field py-2 text-xs"
                >
                  {['pending', 'verification_pending', 'paid', 'failed', 'refunded'].map((s) => (
                    <option key={s} value={s}>{humanizeStatus(s)}</option>
                  ))}
                </select>
              </div>
              <Link to={`/invoice/${selected._id}`} className="btn-outline w-full py-2 text-xs">
                <Printer className="h-3.5 w-3.5" /> Open Printable Invoice / Gift Slip
              </Link>
            </div>

            {/* Items & Personalization Details */}
            <div className="card-luxury bg-white p-4 space-y-3">
              <p className="text-xs font-semibold text-emeraldDeep flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-goldDark" /> Gift Items & Personalization
              </p>
              {selected.items?.map((item, i) => (
                <div key={i} className="rounded-xl bg-ivory p-3 border border-sand/60 text-xs space-y-1">
                  <div className="flex justify-between font-semibold text-emeraldDeep">
                    <span>{item.name} × {item.quantity}</span>
                    <span>{formatINR(item.lineTotal)}</span>
                  </div>
                  {item.variantLabel && <p className="text-muted">Edition: {item.variantLabel}</p>}
                  {item.giftPackagingName && <p className="text-goldDark">Wrap: {item.giftPackagingName}</p>}
                  {Object.entries(item.customizationData || {}).filter(([, v]) => v).length > 0 && (
                    <p className="text-ink bg-white px-2 py-1 rounded border border-sand">
                      {Object.entries(item.customizationData).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                    </p>
                  )}
                  {item.giftMessage && <p className="italic text-muted">Note: “{item.giftMessage}”</p>}
                </div>
              ))}
            </div>

            {/* Dispatch Form */}
            <form onSubmit={handleShip} className="card-luxury bg-white p-4 space-y-3">
              <p className="text-xs font-semibold text-emeraldDeep flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-goldDark" /> Dispatch Shipment
              </p>
              <select value={shipForm.provider} onChange={(e) => setShipForm((s) => ({ ...s, provider: e.target.value }))} className="input-field py-2 text-xs">
                <option value="manual">Manual Courier Assignment</option>
                <option value="shiprocket">Shiprocket Integration</option>
                <option value="delhivery">Delhivery Integration</option>
              </select>
              <input value={shipForm.courierName} onChange={(e) => setShipForm((s) => ({ ...s, courierName: e.target.value }))} placeholder="Courier Name (BlueDart, Delhivery...)" className="input-field py-2 text-xs" />
              <input value={shipForm.trackingNumber} onChange={(e) => setShipForm((s) => ({ ...s, trackingNumber: e.target.value }))} placeholder="Tracking / AWB Number" className="input-field py-2 text-xs" />
              <button className="btn-gold w-full py-2.5 text-xs">Mark Shipped & Save Tracking</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
