import { useState, useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import api, { formatDate, STATUS_COLORS, humanizeStatus } from '../../lib/api';
import { useToast } from '../../context/AppContext';

export default function AdminInquiries() {
  const { showToast } = useToast();
  const [inquiries, setInquiries] = useState([]);

  const load = async () => {
    const { data } = await api.get('/inquiries');
    setInquiries(data.inquiries || []);
  };
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await api.put(`/inquiries/${id}`, { status });
    showToast(`Inquiry marked ${status}`);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this inquiry?')) return;
    await api.delete(`/inquiries/${id}`);
    showToast('Inquiry deleted', 'info');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Concierge & Bulk Inquiries</h2>
        <p className="text-xs text-muted">Manage corporate gifting proposals, wedding hamper leads & support notes.</p>
      </div>

      <div className="space-y-4">
        {inquiries.map((inq) => (
          <div key={inq._id} className="card-luxury bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand pb-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-emeraldDeep">{inq.name}</h4>
                  {inq.company && <span className="text-xs text-muted">({inq.company})</span>}
                  <span className="rounded-full bg-cream px-2.5 py-0.5 text-[10px] font-semibold text-goldDark uppercase">
                    {inq.type.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs text-muted mt-0.5">{inq.email} {inq.phone ? `· ${inq.phone}` : ''} · {formatDate(inq.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={inq.status}
                  onChange={(e) => updateStatus(inq._id, e.target.value)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${STATUS_COLORS[inq.status]}`}
                >
                  {['new', 'contacted', 'quoted', 'converted', 'closed'].map((s) => (
                    <option key={s} value={s}>{humanizeStatus(s)}</option>
                  ))}
                </select>
                <button onClick={() => handleDelete(inq._id)} className="text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
            {(inq.occasion || inq.estimatedQuantity || inq.budgetRange || inq.eventDate) && (
              <div className="flex flex-wrap gap-3 text-xs text-emeraldDeep bg-ivory rounded-xl px-3 py-2 border border-sand/60">
                {inq.occasion && <span><strong>Occasion:</strong> {inq.occasion}</span>}
                {inq.estimatedQuantity && <span><strong>Qty:</strong> {inq.estimatedQuantity}</span>}
                {inq.budgetRange && <span><strong>Budget:</strong> {inq.budgetRange}</span>}
                {inq.eventDate && <span><strong>Event:</strong> {inq.eventDate}</span>}
              </div>
            )}
            <p className="text-sm text-ink/85 leading-relaxed">{inq.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
