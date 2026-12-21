import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../lib/api';
import { useToast } from '../../context/AppContext';
import ImageUploadField from './ImageUploadField';

export default function AdminGallery() {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', caption: '', category: 'Hampers', image: '/images/cat-hampers.jpg', productLink: '' });

  const load = async () => {
    const { data } = await api.get('/gallery', { params: { includeInactive: 'true' } });
    setItems(data.items || []);
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/gallery', form);
      showToast('Added to Arihant gallery');
      setForm({ title: '', caption: '', category: 'Hampers', image: '/images/cat-hampers.jpg', productLink: '' });
      load();
    } catch (err) {
      showToast(err.userMessage || 'Save failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove image from gallery?')) return;
    await api.delete(`/gallery/${id}`);
    showToast('Removed from gallery', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Gallery Manager</h2>
        <p className="text-xs text-muted">Showcase curated hampers, unboxing photography & custom event setups.</p>
      </div>

      <form onSubmit={handleCreate} className="card-luxury bg-white p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input required placeholder="Title *" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="input-field py-2 text-xs" />
        <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="input-field py-2 text-xs">
          {['Hampers', 'Weddings', 'Corporate', 'Festivals', 'Personalized', 'Unboxing', 'Home Decor'].map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input placeholder="Caption" value={form.caption} onChange={(e) => setForm((f) => ({ ...f, caption: e.target.value }))} className="input-field py-2 text-xs" />
        <input placeholder="Product Link (optional, e.g. /product/...)" value={form.productLink} onChange={(e) => setForm((f) => ({ ...f, productLink: e.target.value }))} className="input-field py-2 text-xs" />
        <div className="sm:col-span-2">
          <ImageUploadField label="Gallery Image *" value={form.image} onChange={(url) => setForm((f) => ({ ...f, image: url }))} />
        </div>
        <button className="btn-primary sm:col-span-2 py-2.5 text-xs"><Plus className="h-4 w-4" /> Add Gallery Photo</button>
      </form>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <div key={item._id} className="card-luxury bg-white overflow-hidden">
            <img src={item.image} alt={item.title} className="aspect-square w-full object-cover" />
            <div className="p-3 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase text-goldDark">{item.category}</p>
                <p className="text-xs font-semibold text-emeraldDeep truncate">{item.title}</p>
              </div>
              <button onClick={() => handleDelete(item._id)} className="text-rose-600 p-1 hover:bg-rose-50 rounded"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
