import { useState, useEffect } from 'react';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api, { formatINR, formatDate, STATUS_COLORS, humanizeStatus } from '../../lib/api';

export default function AdminOverview({ onNavigate }) {
  const [data, setData] = useState(null);
  const [days, setDays] = useState(30);

  useEffect(() => {
    api
      .get('/analytics/overview', { params: { days } })
      .then((res) => setData(res.data))
      .catch(() => setData(null));
  }, [days]);

  if (!data) {
    return <div className="p-8 text-sm text-muted">Loading analytics overview...</div>;
  }

  const { summary, dailyTrend, topProducts, lowStockProducts, recentOrders, paymentBreakdown } = data;

  const kpis = [
    {
      label: 'Total Revenue',
      value: formatINR(summary.totalRevenue),
      sub: `Paid: ${formatINR(summary.paidRevenue)}`,
      icon: IndianRupee,
      tone: 'bg-emeraldDark text-goldLight',
    },
    {
      label: 'Total Orders',
      value: summary.totalOrders,
      sub: `Avg value: ${formatINR(summary.avgOrderValue)}`,
      icon: ShoppingBag,
      tone: 'bg-gold/20 text-goldDark',
    },
    {
      label: 'Customers',
      value: summary.customerCount,
      sub: `${summary.totalProducts} active gifts`,
      icon: Users,
      tone: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Action Required',
      value: summary.pendingVerifications + summary.newInquiries,
      sub: `${summary.pendingVerifications} UPI verify · ${summary.newInquiries} inquiries`,
      icon: CheckCircle2,
      tone: 'bg-amber-50 text-amber-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Executive Overview</h2>
          <p className="text-xs text-muted">Real-time sales, inventory health & gifting workflow metrics.</p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="rounded-xl border border-sand bg-white px-3 py-2 text-xs font-semibold text-emeraldDark"
        >
          <option value={7}>Last 7 Days</option>
          <option value={30}>Last 30 Days</option>
          <option value={90}>Last 90 Days</option>
        </select>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map(({ label, value, sub, icon: Icon, tone }) => (
          <div key={label} className="card-luxury bg-white p-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted">{label}</p>
              <p className="font-serif text-3xl font-bold text-emeraldDeep mt-1">{value}</p>
              <p className="text-[11px] text-muted mt-1">{sub}</p>
            </div>
            <div className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${tone}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Chart + Payment Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 card-luxury bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-goldDark" /> Revenue Trend ({days}d)
            </h3>
            <span className="text-xs font-semibold text-goldDark">
              {formatINR(summary.periodRevenue)} · {summary.periodOrders} orders
            </span>
          </div>
          <div className="h-64 w-full">
            {dailyTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrend}>
                  <defs>
                    <linearGradient id="arihantGold" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B89352" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#B89352" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5DDD0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#645B51' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#645B51' }} />
                  <Tooltip
                    formatter={(val) => [formatINR(val), 'Revenue']}
                    contentStyle={{ borderRadius: '12px', borderColor: '#E5DDD0' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#162620"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#arihantGold)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-muted">
                No revenue data in selected period yet.
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 card-luxury bg-white p-6 space-y-4">
          <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">Payment Mix</h3>
          <div className="space-y-3">
            {paymentBreakdown.map((p) => (
              <div key={p.method} className="rounded-xl bg-ivory p-3.5 border border-sand/60">
                <div className="flex justify-between text-sm font-semibold text-emeraldDeep">
                  <span className="uppercase text-xs">{p.method.replace('_', ' ')}</span>
                  <span>{formatINR(p.amount)}</span>
                </div>
                <p className="text-[11px] text-muted mt-0.5">{p.count} order(s)</p>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-sand space-y-2">
            <button
              onClick={() => onNavigate('payments')}
              className="w-full flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition"
            >
              <span>Pending UPI Verifications</span>
              <span>{summary.pendingVerifications}</span>
            </button>
            <button
              onClick={() => onNavigate('inquiries')}
              className="w-full flex items-center justify-between rounded-xl bg-cream border border-sand px-3.5 py-2.5 text-xs font-semibold text-emeraldDeep hover:bg-gold/20 transition"
            >
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5" /> New Corporate Inquiries
              </span>
              <span>{summary.newInquiries}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top Products & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-luxury bg-white p-6">
          <h3 className="font-serif text-2xl font-semibold text-emeraldDeep mb-4">Top Performing Gifts</h3>
          <div className="space-y-3">
            {topProducts.map((p) => (
              <div key={p._id} className="flex items-center gap-3 text-sm">
                <img
                  src={p.image || '/images/hero-main.jpg'}
                  alt={p.name}
                  className="h-11 w-11 rounded-xl object-cover bg-cream shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-emeraldDeep truncate">{p.name}</p>
                  <p className="text-xs text-muted">{p.unitsSold} units sold</p>
                </div>
                <span className="font-bold text-emeraldDeep">{formatINR(p.revenue)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-luxury bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" /> Low Stock Alerts
            </h3>
            <button onClick={() => onNavigate('products')} className="text-xs font-semibold text-goldDark hover:underline">
              Manage Stock →
            </button>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-muted">All active gifts are comfortably stocked.</p>
          ) : (
            <div className="space-y-2.5">
              {lowStockProducts.map((p) => (
                <div key={p._id} className="flex items-center justify-between rounded-xl bg-amber-50/70 border border-amber-200/80 px-3.5 py-2.5 text-sm">
                  <div>
                    <p className="font-semibold text-ink">{p.name}</p>
                    <p className="text-[11px] text-muted">{p.sku}</p>
                  </div>
                  <span className="rounded-full bg-amber-200/70 text-amber-950 px-2.5 py-0.5 text-xs font-bold">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card-luxury bg-white p-6 overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">Recent Orders</h3>
          <button onClick={() => onNavigate('orders')} className="text-xs font-semibold text-goldDark hover:underline">
            View All Orders →
          </button>
        </div>
        <table className="w-full text-sm min-w-[600px]">
          <thead className="text-left text-[11px] uppercase tracking-wider text-muted border-b border-sand">
            <tr>
              <th className="py-2.5">Order</th>
              <th className="py-2.5">Customer</th>
              <th className="py-2.5">Date</th>
              <th className="py-2.5">Payment</th>
              <th className="py-2.5">Status</th>
              <th className="py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand/60">
            {recentOrders.map((o) => (
              <tr key={o._id}>
                <td className="py-3 font-semibold text-emeraldDeep">{o.orderNumber}</td>
                <td className="py-3">{o.shippingAddress?.fullName}</td>
                <td className="py-3 text-xs text-muted">{formatDate(o.createdAt)}</td>
                <td className="py-3">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[o.paymentStatus]}`}>
                    {humanizeStatus(o.paymentStatus)}
                  </span>
                </td>
                <td className="py-3">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[o.orderStatus]}`}>
                    {humanizeStatus(o.orderStatus)}
                  </span>
                </td>
                <td className="py-3 text-right font-bold">{formatINR(o.totalAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
