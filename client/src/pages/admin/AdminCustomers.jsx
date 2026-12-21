import { useState, useEffect, useCallback } from 'react';
import { Search, UserCheck, UserX } from 'lucide-react';
import api, { formatINR, formatDate } from '../../lib/api';
import { useToast } from '../../context/AppContext';

export default function AdminCustomers() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    const { data } = await api.get('/customers', { params: { search: search || undefined } });
    setCustomers(data.customers || []);
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const toggleActive = async (c) => {
    try {
      await api.put(`/customers/${c._id}/status`, { isActive: !c.isActive });
      showToast(c.isActive ? 'Customer account paused' : 'Customer account reactivated', 'info');
      load();
    } catch {
      showToast('Update failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Customer Directory</h2>
        <p className="text-xs text-muted">Track registered shoppers, lifetime spend & order counts.</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or phone..." className="input-field pl-10 py-2 text-xs" />
      </div>

      <div className="card-luxury bg-white overflow-x-auto">
        <table className="w-full text-sm min-w-[680px]">
          <thead className="text-left text-[11px] uppercase tracking-wider text-muted border-b border-sand bg-ivory/60">
            <tr>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-3">Phone</th>
              <th className="py-3 px-3">Joined</th>
              <th className="py-3 px-3 text-center">Orders</th>
              <th className="py-3 px-3 text-right">Total Spend</th>
              <th className="py-3 px-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand/60">
            {customers.map((c) => (
              <tr key={c._id}>
                <td className="py-3 px-4">
                  <p className="font-semibold text-emeraldDeep">{c.name}</p>
                  <p className="text-xs text-muted">{c.email}</p>
                </td>
                <td className="py-3 px-3 text-xs">{c.phone || '—'}</td>
                <td className="py-3 px-3 text-xs text-muted">{formatDate(c.createdAt)}</td>
                <td className="py-3 px-3 text-center font-semibold">{c.orderCount}</td>
                <td className="py-3 px-3 text-right font-bold text-emeraldDeep">{formatINR(c.totalSpent)}</td>
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => toggleActive(c)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      c.isActive
                        ? 'bg-emerald-50 text-emerald-800 hover:bg-rose-50 hover:text-rose-700'
                        : 'bg-rose-50 text-rose-800 hover:bg-emerald-50 hover:text-emerald-800'
                    }`}
                  >
                    {c.isActive ? <UserCheck className="h-3 w-3" /> : <UserX className="h-3 w-3" />}
                    {c.isActive ? 'Active' : 'Paused'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
