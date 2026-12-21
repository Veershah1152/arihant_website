import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api, { formatINR } from '../../lib/api';
import { useToast } from '../../context/AppContext';

export default function AdminCoupons() {
  const { showToast } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({ code: '', description: '', discountType: 'percentage', discountValue: 10, minOrderAmount: 999, maxDiscountAmount: 500 });

  const load = async () => {
    const { data } = await api.get('/coupons');
    setCoupons(data.coupons || []);
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', form);
      showToast('Coupon created');
      setForm({ code: '', description: '', discountType: 'percentage', discountValue: 10, minOrderAmount: 999, maxDiscountAmount: 500 });
      load();
    } catch (err) {
      showToast(err.userMessage || 'Save failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/coupons/${id}`);
    showToast('Coupon deleted', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Coupons & Promotions</h2>
        <p className="text-xs text-muted">Create seasonal festive codes and first-order rewards.</p>
      </div>

      <form onSubmit={handleSave} className="card-luxury bg-white p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input required placeholder="CODE (e.g. DIWALI15)" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))} className="input-field py-2 text-xs uppercase" />
        <select value={form.discountType} onChange={(e) => setForm((f) => ({ ...f, discountType: e.target.value }))} className="input-field py-2 text-xs">
          <option value="percentage">Percentage (%)</option>
          <option value="fixed">Fixed Amount (₹)</option>
        </select>
        <input type="number" required placeholder="Discount Value" value={form.discountValue} onChange={(e) => setForm((f) => ({ ...f, discountValue: Number(e.target.value) }))} className="input-field py-2 text-xs" />
        <input type="number" placeholder="Min Order ₹" value={form.minOrderAmount} onChange={(e) => setForm((f) => ({ ...f, minOrderAmount: Number(e.target.value) }))} className="input-field py-2 text-xs" />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="input-field py-2 text-xs sm:col-span-2" />
        <button className="btn-primary sm:col-span-3 py-2.5 text-xs"><Plus className="h-4 w-4" /> Create Coupon</button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c._id} className="card-luxury bg-white p-5 flex justify-between gap-3">
            <div>
              <p className="font-mono font-bold text-lg text-emeraldDeep">{c.code}</p>
              <p className="text-xs font-semibold text-goldDark">
                {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `${formatINR(c.discountValue)} OFF`}
              </p>
              <p className="text-xs text-muted mt-1">{c.description}</p>
              <p className="text-[11px] text-muted mt-1">Min: {formatINR(c.minOrderAmount)} · Used: {c.usedCount}</p>
            </div>
            <button onClick={() => handleDelete(c._id)} className="text-rose-600 self-start p-1 hover:bg-rose-50 rounded"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
