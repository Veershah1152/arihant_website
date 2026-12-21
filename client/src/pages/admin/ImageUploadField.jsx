import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import api from '../../lib/api';
import { useToast } from '../../context/AppContext';

export default function ImageUploadField({ label = 'Image URL', value, onChange, placeholder = '/images/hero-main.jpg or https://...' }) {
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    setUploading(true);
    try {
      const { data } = await api.post('/uploads/image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChange(data.url);
      showToast('Image uploaded');
    } catch (err) {
      showToast(err.userMessage || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-emeraldDeep">{label}</label>
      <div className="flex gap-2">
        <input
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="input-field py-2 text-xs flex-1"
        />
        <label className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-cream px-3 py-2 text-xs font-semibold text-emeraldDark cursor-pointer hover:bg-gold/20 transition shrink-0">
          <Upload className="h-3.5 w-3.5" />
          {uploading ? '...' : 'Upload'}
          <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="rounded-xl border border-sand px-2 text-muted hover:text-rose-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {value && (
        <img
          src={value}
          alt="Preview"
          className="h-20 w-28 object-cover rounded-xl border border-sand mt-1"
        />
      )}
    </div>
  );
}
