import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, CheckCircle2, Send } from 'lucide-react';
import api from '../lib/api';
import { useStore, useToast } from '../context/AppContext';

export default function ContactPage() {
  const { settings } = useStore();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    type: searchParams.get('type') || 'general',
    occasion: '',
    estimatedQuantity: '',
    budgetRange: '',
    eventDate: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const isBulk = form.type === 'corporate_gifting' || form.type === 'wedding_bulk' || form.type === 'custom_order';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/inquiries', form);
      setSent(true);
      showToast('Inquiry received! We will contact you soon.');
    } catch (err) {
      showToast(err.userMessage || 'Could not submit inquiry', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="section-container py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="badge-eyebrow mb-3">Contact Us</span>
        <h1 className="font-serif text-5xl font-semibold text-emeraldDeep">
          Connect With Arihant Jewellers
        </h1>
        <p className="text-muted mt-3">
          Questions about custom jewellery, antique metal art, or home decor? We'd love to help you find the perfect piece or create something special for you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl bg-emeraldDeep text-ivory p-8 space-y-6 border border-gold/25">
            <h2 className="font-serif text-3xl font-semibold text-goldLight">Store Details</h2>
            <div className="space-y-4 text-sm text-ivory/85">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-goldLight shrink-0 mt-0.5" />
                <span>{settings?.address || 'Shop No. 1, Riddhi Park, Rajeev Gandhi Bhavan, Sharanpur Rd, Signal, Nashik, Maharashtra 422002'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-goldLight shrink-0" />
                <span>{settings?.phone || '+91 93734 99993'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-goldLight shrink-0" />
                <span>{settings?.email || 'arihantjwels@gmail.com'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-goldLight shrink-0" />
                <span>{settings?.businessHours || 'Open Daily · Closes 9:00 PM'}</span>
              </div>
            </div>
          </div>

          <div className="card-luxury bg-cream/70 p-6 text-sm space-y-2">
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">
              Custom Orders & Services
            </h3>
            <p className="text-muted leading-relaxed">
              We specialize in custom orders for gold, silver, stones, and diamonds. Available services include personalized gifting, gold and silver polishing, wholesale diyas, and custom metal art pieces.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          {sent ? (
            <div className="card-luxury bg-white p-12 text-center space-y-4">
              <CheckCircle2 className="h-14 w-14 text-emerald-700 mx-auto" />
              <h3 className="font-serif text-4xl font-semibold text-emeraldDeep">Thank You!</h3>
              <p className="text-muted max-w-md mx-auto">
                Your message has been received. Expect a reply within 24 business hours.
              </p>
              <button onClick={() => setSent(false)} className="btn-outline mt-2">
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="card-luxury bg-white p-7 sm:p-9 space-y-4">
              <h3 className="font-serif text-3xl font-semibold text-emeraldDeep mb-1">
                Send Us a Note
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Full Name *</label>
                  <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Email *</label>
                  <input type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone / WhatsApp</label>
                  <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Inquiry Type</label>
                  <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} className="input-field">
                    <option value="general">General Question</option>
                    <option value="corporate_gifting">Bulk Orders / Corporate Gifts</option>
                    <option value="wedding_bulk">Wedding Jewellery / Gifts</option>
                    <option value="custom_order">Custom Jewellery Order</option>
                    <option value="support">Order Support</option>
                  </select>
                </div>
              </div>

              {isBulk && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-cream/60 border border-sand">
                  <input placeholder="Company / Family Name" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} className="input-field" />
                  <input placeholder="Occasion (e.g. Diwali, Wedding)" value={form.occasion} onChange={(e) => setForm((f) => ({ ...f, occasion: e.target.value }))} className="input-field" />
                  <input placeholder="Estimated Quantity (e.g. 50 pieces)" value={form.estimatedQuantity} onChange={(e) => setForm((f) => ({ ...f, estimatedQuantity: e.target.value }))} className="input-field" />
                  <input placeholder="Budget per Item (e.g. ₹2,000–₹5,000)" value={form.budgetRange} onChange={(e) => setForm((f) => ({ ...f, budgetRange: e.target.value }))} className="input-field" />
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-muted mb-1">Preferred Delivery / Event Date</label>
                    <input type="date" value={form.eventDate} onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))} className="input-field" />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1">Message *</label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Tell us what you're looking for..."
                  className="input-field"
                />
              </div>
              <button disabled={submitting} className="btn-primary w-full py-3.5">
                <Send className="h-4 w-4" /> {submitting ? 'Sending...' : 'Send Inquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
