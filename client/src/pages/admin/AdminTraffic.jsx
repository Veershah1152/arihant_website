import { useState, useEffect } from 'react';
import {
  Users,
  Eye,
  Clock,
  TrendingUp,
  Smartphone,
  Monitor,
  Tablet,
  Globe,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../../lib/api';

const COLORS = ['#162620', '#B89352', '#645B51', '#E5DDD0'];

export default function AdminTraffic() {
  const [data, setData] = useState(null);
  const [days, setDays] = useState(30);

  useEffect(() => {
    api
      .get('/analytics/website', { params: { days } })
      .then((res) => setData(res.data))
      .catch(() => setData(null));
  }, [days]);

  if (!data) {
    return <div className="p-8 text-sm text-muted">Loading website analytics...</div>;
  }

  const { summary, deviceBreakdown, topPages, dailyVisits } = data;

  const kpis = [
    {
      label: 'Total Page Views',
      value: summary.totalPageViews.toLocaleString(),
      sub: `${summary.uniqueVisitors} unique visitors`,
      icon: Eye,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Active Users (5min)',
      value: summary.realtimeUsers,
      sub: 'Currently browsing',
      icon: Activity,
      color: 'bg-green-50 text-green-700',
    },
    {
      label: 'Avg Session Duration',
      value: `${Math.floor(summary.avgSessionDuration / 60)}m ${summary.avgSessionDuration % 60}s`,
      sub: `${summary.totalSessions} total sessions`,
      icon: Clock,
      color: 'bg-purple-50 text-purple-700',
    },
    {
      label: 'Visitor Type',
      value: `${Math.round((summary.returningVisitors / summary.totalSessions) * 100)}%`,
      sub: `${summary.returningVisitors} returning, ${summary.newVisitors} new`,
      icon: Users,
      color: 'bg-amber-50 text-amber-700',
    },
  ];

  const deviceData = deviceBreakdown.map(d => ({
    name: d.device.charAt(0).toUpperCase() + d.device.slice(1),
    value: d.count,
    percentage: d.percentage,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Website Traffic & User Analytics</h2>
          <p className="text-xs text-muted">Real-time visitor data, page views, and user behavior metrics.</p>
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
        {kpis.map(({ label, value, sub, icon: Icon, color }) => (
          <div key={label} className="card-luxury bg-white p-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-muted">{label}</p>
              <p className="font-serif text-3xl font-bold text-emeraldDeep mt-1">{value}</p>
              <p className="text-[11px] text-muted mt-1">{sub}</p>
            </div>
            <div className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Traffic Trend */}
        <div className="lg:col-span-8 card-luxury bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-2xl font-semibold text-emeraldDeep flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-goldDark" /> Daily Traffic Trend
            </h3>
            <span className="text-xs font-semibold text-goldDark">
              {summary.totalPageViews.toLocaleString()} total views
            </span>
          </div>
          <div className="h-64 w-full">
            {dailyVisits.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyVisits}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5DDD0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#645B51' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#645B51' }} />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', borderColor: '#E5DDD0' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="visits"
                    stroke="#162620"
                    strokeWidth={2.5}
                    name="Visits"
                  />
                  <Line
                    type="monotone"
                    dataKey="pageViews"
                    stroke="#B89352"
                    strokeWidth={2.5}
                    name="Page Views"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-muted">
                No traffic data in selected period yet.
              </div>
            )}
          </div>
        </div>

        {/* Device Breakdown */}
        <div className="lg:col-span-4 card-luxury bg-white p-6">
          <h3 className="font-serif text-2xl font-semibold text-emeraldDeep mb-4">Device Breakdown</h3>
          
          {deviceData.length > 0 ? (
            <>
              <div className="h-48 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={deviceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {deviceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="space-y-2 mt-4">
                {deviceData.map((device, index) => {
                  const Icon = device.name === 'Mobile' ? Smartphone : device.name === 'Tablet' ? Tablet : Monitor;
                  return (
                    <div key={device.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <Icon className="h-4 w-4 text-muted" />
                        <span className="font-medium text-emeraldDeep">{device.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-emeraldDeep">{device.percentage}%</span>
                        <span className="text-xs text-muted ml-1">({device.value})</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-muted">
              No device data available.
            </div>
          )}
        </div>
      </div>

      {/* Top Pages */}
      <div className="card-luxury bg-white p-6">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="h-5 w-5 text-goldDark" />
          <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">Most Visited Pages</h3>
        </div>
        
        {topPages.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topPages} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DDD0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#645B51' }} />
                <YAxis dataKey="page" type="category" tick={{ fontSize: 11, fill: '#645B51' }} width={100} />
                <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#E5DDD0' }} />
                <Bar dataKey="views" fill="#B89352" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center text-sm text-muted">
            No page view data available.
          </div>
        )}
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-luxury bg-gradient-to-br from-emeraldDeep to-emeraldSoft text-ivory p-6 text-center">
          <Users className="h-8 w-8 mx-auto mb-2 text-goldLight" />
          <p className="text-3xl font-bold">{summary.newVisitors.toLocaleString()}</p>
          <p className="text-sm text-ivory/80 mt-1">New Visitors</p>
        </div>
        
        <div className="card-luxury bg-gradient-to-br from-gold to-goldLight text-emeraldDeep p-6 text-center">
          <TrendingUp className="h-8 w-8 mx-auto mb-2" />
          <p className="text-3xl font-bold">{summary.returningVisitors.toLocaleString()}</p>
          <p className="text-sm text-emeraldDark/80 mt-1">Returning Visitors</p>
        </div>
        
        <div className="card-luxury bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 text-center">
          <Activity className="h-8 w-8 mx-auto mb-2" />
          <p className="text-3xl font-bold">{summary.realtimeUsers}</p>
          <p className="text-sm text-white/80 mt-1">Active Right Now</p>
        </div>
      </div>
    </div>
  );
}
