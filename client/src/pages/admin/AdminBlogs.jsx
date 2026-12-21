import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, X } from 'lucide-react';
import api, { formatDate } from '../../lib/api';
import { useToast } from '../../context/AppContext';
import ImageUploadField from './ImageUploadField';

const EMPTY = { title: '', category: 'Gifting Guides', excerpt: '', content: '', coverImage: '/images/hero-main.jpg', author: 'Arihant Editorial Team', isPublished: true };

export default function AdminBlogs() {
  const { showToast } = useToast();
  const [posts, setPosts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);

  const load = async () => {
    const { data } = await api.get('/blogs', { params: { includeDrafts: 'true', limit: 50 } });
    setPosts(data.posts || []);
  };
  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/blogs/${editing}`, form);
      else await api.post('/blogs', form);
      showToast(editing ? 'Article updated' : 'Article published');
      setEditing(null);
      setForm(EMPTY);
      load();
    } catch (err) {
      showToast(err.userMessage || 'Save failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this article?')) return;
    await api.delete(`/blogs/${id}`);
    showToast('Article deleted', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Blog & Journal Manager</h2>
        <p className="text-xs text-muted">Publish gifting guides, celebration inspiration & SEO editorial content.</p>
      </div>

      <form onSubmit={handleSave} className="card-luxury bg-white p-6 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">{editing ? 'Edit Article' : 'Write New Article'}</h3>
          {editing && <button type="button" onClick={() => { setEditing(null); setForm(EMPTY); }}><X className="h-4 w-4" /></button>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="Article Title *" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="input-field py-2 text-xs sm:col-span-2" />
          <input placeholder="Category" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="input-field py-2 text-xs" />
        </div>
        <input placeholder="Short excerpt" value={form.excerpt} onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))} className="input-field py-2 text-xs" />
        <ImageUploadField label="Cover Image" value={form.coverImage} onChange={(url) => setForm((f) => ({ ...f, coverImage: url }))} />
        <textarea required rows={6} placeholder="Article content (supports ### Headings, **bold**, *italic*, - bullet lists)" value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} className="input-field py-2 text-xs" />
        <div className="flex items-center justify-between pt-2">
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))} /> Published</label>
          <button className="btn-primary py-2.5 px-6 text-xs"><Plus className="h-4 w-4" /> {editing ? 'Update Article' : 'Publish Article'}</button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {posts.map((p) => (
          <div key={p._id} className="card-luxury bg-white p-4 flex gap-3.5">
            <img src={p.coverImage} alt="" className="h-20 w-24 rounded-xl object-cover bg-cream shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[10px] uppercase tracking-wider text-goldDark font-semibold">{p.category} · {formatDate(p.publishedAt)}</p>
              <h4 className="font-serif text-xl font-semibold text-emeraldDeep line-clamp-1">{p.title}</h4>
              <p className="text-xs text-muted line-clamp-2">{p.excerpt}</p>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => { setEditing(p._id); setForm(p); }} className="p-1.5 hover:bg-cream rounded-lg"><Edit3 className="h-4 w-4 text-emeraldDark" /></button>
              <button onClick={() => handleDelete(p._id)} className="p-1.5 hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4 text-rose-600" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
