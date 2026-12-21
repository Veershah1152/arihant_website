import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit3, Trash2, X, Search } from 'lucide-react';
import api, { formatINR } from '../../lib/api';
import { useToast } from '../../context/AppContext';
import ImageUploadField from './ImageUploadField';

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  category: '',
  shortDescription: '',
  description: '',
  price: 1999,
  compareAtPrice: 0,
  costPrice: 0,
  gstRate: 12,
  stock: 20,
  lowStockThreshold: 5,
  imageUrl: '/images/hero-main.jpg',
  dispatchDays: '2-3 business days',
  isFeatured: false,
  isBestseller: false,
  isNewArrival: true,
  isCustomizable: false,
  isActive: true,
  allowGiftMessage: true,
  contentsText: '',
  tagsText: '',
  variants: [],
  customizationOptions: [],
};

export default function AdminProducts() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);

  const load = useCallback(async () => {
    const [pRes, cRes] = await Promise.all([
      api.get('/products', { params: { includeInactive: 'true', limit: 100, search: search || undefined } }),
      api.get('/categories', { params: { includeInactive: 'true' } }),
    ]);
    setProducts(pRes.data.products || []);
    setCategories(cRes.data.categories || []);
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_PRODUCT, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      sku: p.sku,
      category: p.category?._id || p.category,
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      price: p.price,
      compareAtPrice: p.compareAtPrice || 0,
      costPrice: p.costPrice || 0,
      gstRate: p.gstRate ?? 12,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold ?? 5,
      imageUrl: p.images?.[0]?.url || '',
      dispatchDays: p.dispatchDays || '2-3 business days',
      isFeatured: Boolean(p.isFeatured),
      isBestseller: Boolean(p.isBestseller),
      isNewArrival: Boolean(p.isNewArrival),
      isCustomizable: Boolean(p.isCustomizable),
      isActive: Boolean(p.isActive),
      allowGiftMessage: p.allowGiftMessage !== false,
      contentsText: (p.contentsIncluded || []).join('\n'),
      tagsText: (p.tags || []).join(', '),
      variants: p.variants || [],
      customizationOptions: p.customizationOptions || [],
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      sku: form.sku,
      category: form.category,
      shortDescription: form.shortDescription,
      description: form.description,
      price: Number(form.price),
      compareAtPrice: Number(form.compareAtPrice) || 0,
      costPrice: Number(form.costPrice) || 0,
      gstRate: Number(form.gstRate) || 12,
      stock: Number(form.stock) || 0,
      lowStockThreshold: Number(form.lowStockThreshold) || 5,
      images: form.imageUrl ? [{ url: form.imageUrl, alt: form.name }] : [],
      dispatchDays: form.dispatchDays,
      isFeatured: form.isFeatured,
      isBestseller: form.isBestseller,
      isNewArrival: form.isNewArrival,
      isCustomizable: form.isCustomizable || form.customizationOptions.length > 0,
      isActive: form.isActive,
      allowGiftMessage: form.allowGiftMessage,
      contentsIncluded: form.contentsText.split('\n').map((s) => s.trim()).filter(Boolean),
      tags: form.tagsText.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
      variants: form.variants,
      customizationOptions: form.customizationOptions,
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        showToast('Product updated');
      } else {
        await api.post('/products', payload);
        showToast('New gift product created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      showToast(err.userMessage || 'Save failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await api.delete(`/products/${id}`);
      showToast('Product deleted', 'info');
      load();
    } catch (err) {
      showToast(err.userMessage || 'Delete failed', 'error');
    }
  };

  const addCustomField = () => {
    setForm((f) => ({
      ...f,
      isCustomizable: true,
      customizationOptions: [
        ...f.customizationOptions,
        { id: `field_${Date.now()}`, label: 'Custom Name / Text', type: 'text', required: false, placeholder: '', extraPrice: 0, options: [] },
      ],
    }));
  };

  const addVariant = () => {
    setForm((f) => ({
      ...f,
      variants: [
        ...f.variants,
        { label: 'New Edition', sku: '', price: Number(f.price), compareAtPrice: 0, stock: 10 },
      ],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Products & Inventory</h2>
          <p className="text-xs text-muted">Manage gift catalogue, prices, stock, variants & customization fields.</p>
        </div>
        <button onClick={openCreate} className="btn-primary py-2.5 px-5 text-xs">
          <Plus className="h-4 w-4" /> Add New Gift
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products or SKU..."
          className="input-field pl-10 py-2 text-xs"
        />
      </div>

      <div className="card-luxury bg-white overflow-x-auto">
        <table className="w-full text-sm min-w-[720px]">
          <thead className="text-left text-[11px] uppercase tracking-wider text-muted border-b border-sand bg-ivory/60">
            <tr>
              <th className="py-3 px-4">Product</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Price</th>
              <th className="py-3 px-3">Stock</th>
              <th className="py-3 px-3">Flags</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand/60">
            {products.map((p) => (
              <tr key={p._id} className={!p.isActive ? 'opacity-55' : ''}>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <img src={p.images?.[0]?.url || '/images/hero-main.jpg'} alt="" className="h-11 w-11 rounded-xl object-cover bg-cream shrink-0" />
                    <div>
                      <p className="font-semibold text-emeraldDeep">{p.name}</p>
                      <p className="text-[11px] text-muted">{p.sku}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-3 text-xs text-muted">{p.category?.name}</td>
                <td className="py-3 px-3 font-semibold">{formatINR(p.price)}</td>
                <td className="py-3 px-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      p.stock <= p.lowStockThreshold ? 'bg-amber-100 text-amber-900' : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    {p.stock}
                  </span>
                </td>
                <td className="py-3 px-3 text-[10px] space-x-1">
                  {p.isBestseller && <span className="rounded-full bg-gold/20 text-goldDark px-2 py-0.5 font-semibold">Best</span>}
                  {p.isCustomizable && <span className="rounded-full bg-purple-50 text-purple-700 px-2 py-0.5 font-semibold">Custom</span>}
                  {!p.isActive && <span className="rounded-full bg-stone-200 text-stone-700 px-2 py-0.5 font-semibold">Hidden</span>}
                </td>
                <td className="py-3 px-4 text-right space-x-1">
                  <button onClick={() => openEdit(p)} className="rounded-lg p-1.5 hover:bg-cream text-emeraldDark">
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(p._id)} className="rounded-lg p-1.5 hover:bg-rose-50 text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Product Editor Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[80] bg-emeraldDeep/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-ivory border border-sand shadow-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-sand">
              <h3 className="font-serif text-3xl font-semibold text-emeraldDeep">
                {editingId ? 'Edit Gift Product' : 'Create New Gift Product'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full p-2 hover:bg-cream">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Product Name *</label>
                <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="input-field py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">SKU (auto if empty)</label>
                <input value={form.sku} onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value.toUpperCase() }))} className="input-field py-2 text-xs uppercase" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Category *</label>
                <select required value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="input-field py-2 text-xs">
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Price (₹) *</label>
                <input type="number" min="0" required value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} className="input-field py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">MRP (₹)</label>
                <input type="number" min="0" value={form.compareAtPrice} onChange={(e) => setForm((f) => ({ ...f, compareAtPrice: e.target.value }))} className="input-field py-2 text-xs" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Stock Qty</label>
                <input type="number" min="0" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} className="input-field py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Low Stock Alert</label>
                <input type="number" min="0" value={form.lowStockThreshold} onChange={(e) => setForm((f) => ({ ...f, lowStockThreshold: e.target.value }))} className="input-field py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">GST %</label>
                <input type="number" min="0" max="28" value={form.gstRate} onChange={(e) => setForm((f) => ({ ...f, gstRate: e.target.value }))} className="input-field py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Dispatch Time</label>
                <input value={form.dispatchDays} onChange={(e) => setForm((f) => ({ ...f, dispatchDays: e.target.value }))} className="input-field py-2 text-xs" />
              </div>
            </div>

            <ImageUploadField label="Primary Product Photo" value={form.imageUrl} onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))} />

            <div>
              <label className="block text-xs font-semibold mb-1">Short Description</label>
              <input value={form.shortDescription} onChange={(e) => setForm((f) => ({ ...f, shortDescription: e.target.value }))} className="input-field py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Full Description</label>
              <textarea rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="input-field py-2 text-xs" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Contents Included (one per line)</label>
                <textarea rows={3} value={form.contentsText} onChange={(e) => setForm((f) => ({ ...f, contentsText: e.target.value }))} className="input-field py-2 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Search Tags (comma separated)</label>
                <textarea rows={3} value={form.tagsText} onChange={(e) => setForm((f) => ({ ...f, tagsText: e.target.value }))} className="input-field py-2 text-xs" />
              </div>
            </div>

            {/* Variants Builder */}
            <div className="rounded-2xl border border-sand bg-white p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-emeraldDeep">Product Variants / Editions</span>
                <button type="button" onClick={addVariant} className="text-xs font-semibold text-goldDark hover:underline">+ Add Variant</button>
              </div>
              {form.variants.map((v, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input value={v.label} onChange={(e) => setForm((f) => { const next = [...f.variants]; next[i] = { ...v, label: e.target.value }; return { ...f, variants: next }; })} placeholder="Label" className="input-field py-1.5 text-xs col-span-5" />
                  <input type="number" value={v.price} onChange={(e) => setForm((f) => { const next = [...f.variants]; next[i] = { ...v, price: Number(e.target.value) }; return { ...f, variants: next }; })} placeholder="Price" className="input-field py-1.5 text-xs col-span-3" />
                  <input type="number" value={v.stock} onChange={(e) => setForm((f) => { const next = [...f.variants]; next[i] = { ...v, stock: Number(e.target.value) }; return { ...f, variants: next }; })} placeholder="Stock" className="input-field py-1.5 text-xs col-span-3" />
                  <button type="button" onClick={() => setForm((f) => ({ ...f, variants: f.variants.filter((_, idx) => idx !== i) }))} className="text-rose-600 col-span-1 flex justify-center"><X className="h-4 w-4" /></button>
                </div>
              ))}
            </div>

            {/* Personalization Builder */}
            <div className="rounded-2xl border border-gold/40 bg-cream/60 p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-emeraldDeep">Customization Fields (Names, Monograms, Notes)</span>
                <button type="button" onClick={addCustomField} className="text-xs font-semibold text-goldDark hover:underline">+ Add Field</button>
              </div>
              {form.customizationOptions.map((opt, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input value={opt.label} onChange={(e) => setForm((f) => { const next = [...f.customizationOptions]; next[i] = { ...opt, label: e.target.value }; return { ...f, customizationOptions: next }; })} placeholder="Field Label" className="input-field py-1.5 text-xs col-span-5" />
                  <select value={opt.type} onChange={(e) => setForm((f) => { const next = [...f.customizationOptions]; next[i] = { ...opt, type: e.target.value }; return { ...f, customizationOptions: next }; })} className="input-field py-1.5 text-xs col-span-3">
                    <option value="text">Text</option>
                    <option value="textarea">Textarea</option>
                    <option value="date">Date</option>
                  </select>
                  <input type="number" value={opt.extraPrice || 0} onChange={(e) => setForm((f) => { const next = [...f.customizationOptions]; next[i] = { ...opt, extraPrice: Number(e.target.value) }; return { ...f, customizationOptions: next }; })} placeholder="+₹" className="input-field py-1.5 text-xs col-span-2" />
                  <label className="col-span-1 flex items-center justify-center text-[10px]" title="Required">
                    <input type="checkbox" checked={opt.required} onChange={(e) => setForm((f) => { const next = [...f.customizationOptions]; next[i] = { ...opt, required: e.target.checked }; return { ...f, customizationOptions: next }; })} />
                  </label>
                  <button type="button" onClick={() => setForm((f) => ({ ...f, customizationOptions: f.customizationOptions.filter((_, idx) => idx !== i) }))} className="text-rose-600 col-span-1 flex justify-center"><X className="h-4 w-4" /></button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-4 text-xs font-medium">
              {[
                ['isActive', 'Active / Visible'],
                ['isFeatured', 'Featured'],
                ['isBestseller', 'Bestseller'],
                ['isNewArrival', 'New Arrival'],
                ['allowGiftMessage', 'Allow Gift Note'],
              ].map(([key, lbl]) => (
                <label key={key} className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={Boolean(form[key])} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.checked }))} />
                  {lbl}
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-sand">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline py-2.5 px-5 text-xs">Cancel</button>
              <button type="submit" className="btn-primary py-2.5 px-6 text-xs">Save Product</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
