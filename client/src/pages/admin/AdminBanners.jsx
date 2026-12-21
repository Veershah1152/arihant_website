import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, X } from 'lucide-react';
import api from '../../lib/api';
import { useToast } from '../../context/AppContext';
import ImageUploadField from './ImageUploadField';

const EMPTY = {
  eyebrow: '', title: '', subtitle: '', image: '/images/hero-main.jpg',
  ctaText: 'Explore Collections', ctaLink: '/shop', secondaryCtaText: '', secondaryCtaLink: '',
  placement: 'hero', displayOrder: 1, isActive: true,
};

export default function AdminBanners() {
  const { showToast } = useToast();
  const [banners, setBanners] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = async () => {
    const { data } = await api.get('/banners', { params: { includeInactive: 'true' } });
    setBanners(data.banners || []);
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/banners/${editing}`, form);
      else await api.post('/banners', form);
      showToast(editing ? 'Banner updated' : 'Banner added');
      setEditing(null);
      setForm(EMPTY);
      load();
    } catch (err) {
      showToast(err.userMessage || 'Save failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    await api.delete(`/banners/${id}`);
    showToast('Banner deleted', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Homepage Banners</h2>
        <p className="text-xs text-muted">Update hero slides, festive campaigns, and promo spotlights dynamically.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-5 card-luxury bg-white p-5 space-y-3 h-fit">
          <div className="flex justify-between items-center">
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">{editing ? 'Edit Banner' : 'Add Banner'}</h3>
            {editing && <button type="button" onClick={() => { setEditing(null); setForm(EMPTY); }}><X className="h-4 w-4" /></button>}
          </div>
          <input placeholder="Eyebrow label" value={form.eyebrow} onChange={(e) => setForm((f) => ({ ...f, eyebrow: e.target.value }))} className="input-field py-2 text-xs" />
          <input required placeholder="Headline Title *" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="input-field py-2 text-xs" />
          <textarea rows={2} placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))} className="input-field py-2 text-xs" />
          <ImageUploadField label="Banner Image *" value={form.image} onChange={(url) => setForm((f) => ({ ...f, image: url }))} />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="CTA Text" value={form.ctaText} onChange={(e) => setForm((f) => ({ ...f, ctaText: e.target.value }))} className="input-field py-2 text-xs" />
            <input placeholder="CTA Link (/shop)" value={form.ctaLink} onChange={(e) => setForm((f) => ({ ...f, ctaLink: e.target.value }))} className="input-field py-2 text-xs" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select value={form.placement} onChange={(e) => setForm((f) => ({ ...f, placement: e.target.value }))} className="input-field py-2 text-xs">
              <option value="hero">Hero Carousel</option>
              <option value="mid_promo">Mid-Page Spotlight</option>
            </select>
            <input type="number" placeholder="Order" value={form.displayOrder} onChange={(e) => setForm((f) => ({ ...f, displayOrder: Number(e.target.value) }))} className="input-field py-2 text-xs" />
          </div>
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} /> Active</label>
          <button className="btn-primary w-full py-2.5 text-xs"><Plus className="h-4 w-4" /> {editing ? 'Update Banner' : 'Create Banner'}</button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {banners.map((b) => (
            <div key={b._id} className="card-luxury bg-white overflow-hidden flex flex-col sm:flex-row">
              <img src={b.image} alt={b.title} className="sm:w-44 h-36 sm:h-auto object-cover bg-cream shrink-0" />
              <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-goldDark">{b.placement} · Order {b.displayOrder}</span>
                  <h4 className="font-serif text-xl font-semibold text-emeraldDeep">{b.title.replace('\n', ' ')}</h4>
                  <p className="text-xs text-muted line-clamp-2">{b.subtitle}</p>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-sand/60">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${b.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-200 text-stone-700'}`}>
                    {b.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditing(b._id); setForm(b); }} className="p-1.5 hover:bg-cream rounded-lg"><Edit3 className="h-4 w-4 text-emeraldDark" /></button>
                    <button onClick={() => handleDelete(b._id)} className="p-1.5 hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4 text-rose-600" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
