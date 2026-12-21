import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import api from '../../lib/api';
import { useToast, useStore } from '../../context/AppContext';

export default function AdminSettings() {
  const { showToast } = useToast();
  const { fetchStoreMeta } = useStore();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/settings').then((res) => setForm(res.data.settings));
  }, []);

  if (!form) return <div className="p-8 text-sm text-muted">Loading settings...</div>;

  const setNested = (section, key, val) => {
    setForm((prev) => ({
      ...prev,
      [section]: { ...(prev[section] || {}), [key]: val },
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', form);
      await fetchStoreMeta();
      showToast('Website settings saved & published live!');
    } catch (err) {
      showToast(err.userMessage || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Website Settings & Policies</h2>
          <p className="text-xs text-muted">Configure store identity, shipping fees, UPI details, GST & legal pages.</p>
        </div>
        <button disabled={saving} className="btn-gold py-2.5 px-6 text-xs">
          <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      {/* Store Identity */}
      <div className="card-luxury bg-white p-6 space-y-4">
        <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">Brand & Contact Identity</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input placeholder="Store Name" value={form.storeName || ''} onChange={(e) => setForm({ ...form, storeName: e.target.value })} className="input-field py-2 text-xs" />
          <input placeholder="GST Number" value={form.gstNumber || ''} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} className="input-field py-2 text-xs" />
          <input placeholder="Contact Email" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field py-2 text-xs" />
          <input placeholder="Phone" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field py-2 text-xs" />
          <input placeholder="WhatsApp Number (91XXXXXXXXXX)" value={form.whatsappNumber || ''} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="input-field py-2 text-xs" />
          <input placeholder="Business Hours" value={form.businessHours || ''} onChange={(e) => setForm({ ...form, businessHours: e.target.value })} className="input-field py-2 text-xs" />
        </div>
        <input placeholder="Store Address" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field py-2 text-xs" />
        <input placeholder="Announcement Bar Text" value={form.heroAnnouncementText || ''} onChange={(e) => setForm({ ...form, heroAnnouncementText: e.target.value })} className="input-field py-2 text-xs" />
        <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={Boolean(form.announcementEnabled)} onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })} /> Show top announcement bar</label>
      </div>

      {/* Shipping */}
      <div className="card-luxury bg-white p-6 space-y-4">
        <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">Shipping & Delivery Charges</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-muted mb-1">Free Shipping ≥ ₹</label>
            <input type="number" value={form.shippingConfig?.freeShippingThreshold ?? 1999} onChange={(e) => setNested('shippingConfig', 'freeShippingThreshold', Number(e.target.value))} className="input-field py-2 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted mb-1">Standard Fee (₹)</label>
            <input type="number" value={form.shippingConfig?.standardCharge ?? 99} onChange={(e) => setNested('shippingConfig', 'standardCharge', Number(e.target.value))} className="input-field py-2 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted mb-1">Express Fee (₹)</label>
            <input type="number" value={form.shippingConfig?.expressCharge ?? 249} onChange={(e) => setNested('shippingConfig', 'expressCharge', Number(e.target.value))} className="input-field py-2 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted mb-1">COD Fee (₹)</label>
            <input type="number" value={form.shippingConfig?.codCharge ?? 59} onChange={(e) => setNested('shippingConfig', 'codCharge', Number(e.target.value))} className="input-field py-2 text-xs" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select value={form.shippingConfig?.activeProvider || 'manual'} onChange={(e) => setNested('shippingConfig', 'activeProvider', e.target.value)} className="input-field py-2 text-xs">
            <option value="manual">Manual Dispatch Workflow</option>
            <option value="shiprocket">Shiprocket Integration Adapter</option>
            <option value="delhivery">Delhivery Integration Adapter</option>
          </select>
          <input placeholder="Estimated Delivery Text" value={form.shippingConfig?.estimatedDaysText || ''} onChange={(e) => setNested('shippingConfig', 'estimatedDaysText', e.target.value)} className="input-field py-2 text-xs" />
        </div>
      </div>

      {/* Payment */}
      <div className="card-luxury bg-white p-6 space-y-4">
        <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">Payment Methods & UPI Details</h3>
        <div className="flex flex-wrap gap-5 text-xs font-medium">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.paymentConfig?.razorpayEnabled !== false} onChange={(e) => setNested('paymentConfig', 'razorpayEnabled', e.target.checked)} /> Enable Razorpay Online</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.paymentConfig?.manualUpiEnabled !== false} onChange={(e) => setNested('paymentConfig', 'manualUpiEnabled', e.target.checked)} /> Enable Manual UPI/Bank</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.paymentConfig?.codEnabled !== false} onChange={(e) => setNested('paymentConfig', 'codEnabled', e.target.checked)} /> Enable Cash on Delivery</label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input placeholder="UPI ID (e.g. arihantgifts@icici)" value={form.paymentConfig?.upiId || ''} onChange={(e) => setNested('paymentConfig', 'upiId', e.target.value)} className="input-field py-2 text-xs" />
          <input placeholder="UPI Account Name" value={form.paymentConfig?.upiAccountName || ''} onChange={(e) => setNested('paymentConfig', 'upiAccountName', e.target.value)} className="input-field py-2 text-xs" />
        </div>
        <input placeholder="Bank Details Summary" value={form.paymentConfig?.bankDetails || ''} onChange={(e) => setNested('paymentConfig', 'bankDetails', e.target.value)} className="input-field py-2 text-xs" />
      </div>

      {/* Policy Editor */}
      <div className="card-luxury bg-white p-6 space-y-4">
        <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">About & Legal Policies</h3>
        {[
          ['aboutStory', 'About Us Story'],
          ['privacy', 'Privacy Policy'],
          ['shipping', 'Shipping Policy'],
          ['returns', 'Return Policy'],
          ['refunds', 'Refund Policy'],
          ['terms', 'Terms & Conditions'],
        ].map(([key, label]) => (
          <div key={key}>
            <label className="block text-xs font-semibold text-emeraldDeep mb-1">{label}</label>
            <textarea
              rows={3}
              value={form.policies?.[key] || ''}
              onChange={(e) => setNested('policies', key, e.target.value)}
              className="input-field py-2 text-xs"
            />
          </div>
        ))}
      </div>
    </form>
  );
}
