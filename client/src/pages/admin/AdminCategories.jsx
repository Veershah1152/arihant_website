import { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, X } from 'lucide-react';
import api from '../../lib/api';
import { useToast, useStore } from '../../context/AppContext';
import ImageUploadField from './ImageUploadField';

export default function AdminCategories() {
  const { showToast } = useToast();
  const { fetchStoreMeta } = useStore();
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', image: '/images/cat-hampers.jpg', displayOrder: 0, isFeatured: false, isActive: true });

  const load = async () => {
    const { data } = await api.get('/categories', { params: { includeInactive: 'true' } });
    setCategories(data.categories || []);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/categories/${editing}`, form);
      else await api.post('/categories', form);
      showToast(editing ? 'Category updated' : 'Category created');
      setEditing(null);
      setForm({ name: '', description: '', image: '/images/cat-hampers.jpg', displayOrder: 0, isFeatured: false, isActive: true });
      await load();
      await fetchStoreMeta();
    } catch (err) {
      showToast(err.userMessage || 'Save failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      showToast('Category deleted', 'info');
      await load();
      await fetchStoreMeta();
    } catch (err) {
      showToast(err.userMessage || 'Cannot delete category', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Categories & Collections</h2>
        <p className="text-xs text-muted">Add, reorder, or feature gifting categories without touching code.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-4 card-luxury bg-white p-5 space-y-3 h-fit">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">
              {editing ? 'Edit Category' : 'Add Category'}
            </h3>
            {editing && (
              <button type="button" onClick={() => { setEditing(null); setForm({ name: '', description: '', image: '/images/cat-hampers.jpg', displayOrder: 0, isFeatured: false, isActive: true }); }}>
                <X className="h-4 w-4 text-muted" />
              </button>
            )}
          </div>
          <input required placeholder="Category Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="input-field py-2 text-xs" />
          <textarea rows={2} placeholder="Short description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="input-field py-2 text-xs" />
          <ImageUploadField label="Cover Image" value={form.image} onChange={(url) => setForm((f) => ({ ...f, image: url }))} />
          <input type="number" placeholder="Display Order" value={form.displayOrder} onChange={(e) => setForm((f) => ({ ...f, displayOrder: Number(e.target.value) }))} className="input-field py-2 text-xs" />
          <div className="flex gap-4 text-xs">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))} /> Featured</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} /> Active</label>
          </div>
          <button className="btn-primary w-full py-2.5 text-xs">
            <Plus className="h-4 w-4" /> {editing ? 'Update Category' : 'Create Category'}
          </button>
        </form>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {categories.map((cat) => (
            <div key={cat._id} className="card-luxury bg-white p-4 flex gap-3.5 items-center">
              <img src={cat.image || '/images/hero-main.jpg'} alt={cat.name} className="h-16 w-16 rounded-xl object-cover bg-cream shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-emeraldDeep truncate">{cat.name}</p>
                <p className="text-[11px] text-muted">{cat.productCount || 0} products · Order {cat.displayOrder}</p>
                <div className="flex gap-1 mt-1">
                  {cat.isFeatured && <span className="rounded-full bg-gold/20 text-goldDark px-2 py-0.5 text-[10px] font-semibold">Featured</span>}
                  {!cat.isActive && <span className="rounded-full bg-stone-200 text-stone-700 px-2 py-0.5 text-[10px] font-semibold">Hidden</span>}
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => {
                    setEditing(cat._id);
                    setForm({ name: cat.name, description: cat.description || '', image: cat.image || '', displayOrder: cat.displayOrder || 0, isFeatured: cat.isFeatured, isActive: cat.isActive });
                  }}
                  className="p-1.5 rounded-lg hover:bg-cream text-emeraldDark"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(cat._id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
