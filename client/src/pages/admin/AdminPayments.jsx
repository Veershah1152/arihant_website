import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, QrCode } from 'lucide-react';
import api, { formatINR, formatDate } from '../../lib/api';
import { useToast } from '../../context/AppContext';

export default function AdminPayments() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);

  const load = async () => {
    const { data } = await api.get('/orders', {
      params: { paymentStatus: 'verification_pending', limit: 50 },
    });
    setOrders(data.orders || []);
  };

  useEffect(() => { load(); }, []);

  const handleAction = async (orderId, action) => {
    try {
      await api.put(`/orders/${orderId}/verify-payment`, {
        action,
        note: action === 'approve' ? 'UPI reference verified in bank statement.' : 'Transaction reference not matched.',
      });
      showToast(action === 'approve' ? 'Payment approved & order confirmed!' : 'Payment marked failed.', action === 'approve' ? 'success' : 'info');
      load();
    } catch (err) {
      showToast(err.userMessage || 'Action failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Manual Payment Verification</h2>
        <p className="text-xs text-muted">Review customer-submitted UPI UTR / bank transfer references before confirming dispatch.</p>
      </div>

      {orders.length === 0 ? (
        <div className="card-luxury bg-white p-12 text-center space-y-2">
          <QrCode className="h-10 w-10 text-goldDark mx-auto" />
          <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">All caught up!</h3>
          <p className="text-sm text-muted">No manual UPI payments are awaiting verification right now.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {orders.map((o) => (
            <div key={o._id} className="card-luxury bg-white p-6 space-y-4">
              <div className="flex justify-between items-start border-b border-sand pb-3">
                <div>
                  <p className="font-bold text-emeraldDeep">{o.orderNumber}</p>
                  <p className="text-xs text-muted">{o.shippingAddress?.fullName} · {formatDate(o.createdAt)}</p>
                </div>
                <span className="font-serif text-2xl font-bold text-emeraldDeep">{formatINR(o.totalAmount)}</span>
              </div>
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs space-y-1">
                <p>UTR / Reference: <strong className="text-amber-950 font-mono text-sm">{o.manualPaymentReference || 'Not supplied'}</strong></p>
                {o.manualPaymentNote && <p className="text-amber-900">Note: {o.manualPaymentNote}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => handleAction(o._id, 'approve')} className="btn-primary py-2.5 text-xs">
                  <CheckCircle2 className="h-4 w-4" /> Approve & Confirm
                </button>
                <button onClick={() => handleAction(o._id, 'reject')} className="rounded-full border border-rose-300 bg-rose-50 text-rose-800 py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-rose-100">
                  <XCircle className="h-4 w-4" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
