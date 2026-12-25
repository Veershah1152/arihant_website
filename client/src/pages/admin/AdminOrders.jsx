import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Printer, Truck, Search, X, Sparkles, Package, CheckCircle, XCircle, Clock, AlertCircle, Download, Calendar, Filter, TrendingUp, Trash2, Archive } from 'lucide-react';
import api, { formatINR, formatDate, STATUS_COLORS, humanizeStatus } from '../../lib/api';
import { useToast } from '../../context/AppContext';

const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending', icon: Clock, color: 'text-yellow-600', next: ['confirmed', 'cancelled'] },
  { value: 'confirmed', label: 'Confirmed', icon: CheckCircle, color: 'text-blue-600', next: ['personalizing', 'packed', 'cancelled'] },
  { value: 'personalizing', label: 'Personalizing', icon: Sparkles, color: 'text-purple-600', next: ['packed', 'cancelled'] },
  { value: 'packed', label: 'Packed', icon: Package, color: 'text-indigo-600', next: ['shipped', 'cancelled'] },
  { value: 'shipped', label: 'Shipped', icon: Truck, color: 'text-cyan-600', next: ['out_for_delivery', 'delivered'] },
  { value: 'out_for_delivery', label: 'Out for Delivery', icon: Truck, color: 'text-blue-700', next: ['delivered', 'returned'] },
  { value: 'delivered', label: 'Delivered', icon: CheckCircle, color: 'text-green-600', next: ['returned'] },
  { value: 'cancelled', label: 'Cancelled', icon: XCircle, color: 'text-red-600', next: [] },
  { value: 'returned', label: 'Returned', icon: AlertCircle, color: 'text-orange-600', next: [] },
];

// Get suggested next statuses for workflow
const getNextStatuses = (currentStatus) => {
  const status = ORDER_STATUSES.find(s => s.value === currentStatus);
  return status?.next || [];
};

export default function AdminOrders() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [shipForm, setShipForm] = useState({ courierName: 'BlueDart Express', trackingNumber: '', provider: 'manual' });
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [sortBy, setSortBy] = useState('date-desc'); // date-desc, date-asc, amount-desc, amount-asc
  const [selectedOrders, setSelectedOrders] = useState(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showBin, setShowBin] = useState(false);
  const [binOrders, setBinOrders] = useState([]);

  const load = useCallback(async () => {
    const { data } = await api.get('/orders', {
      params: { status: statusFilter, search: search || undefined, limit: 200 },
    });
    setOrders(data.orders || []);
  }, [statusFilter, search]);

  // Load bin orders
  const loadBin = useCallback(async () => {
    try {
      const { data } = await api.get('/orders/bin/list');
      setBinOrders(data.orders || []);
    } catch (err) {
      console.error('Failed to load bin:', err);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Load bin orders on mount
  useEffect(() => {
    loadBin();
  }, [loadBin]);

  // Reload bin when modal opens
  useEffect(() => {
    if (showBin) {
      loadBin();
    }
  }, [showBin, loadBin]);

  // Calculate statistics - ONLY count valid paid orders
  const stats = useMemo(() => {
    // Filter out deleted, cancelled, failed payment orders
    const validOrders = orders.filter(o => 
      !o.isDeleted && 
      o.orderStatus !== 'cancelled' && 
      o.paymentStatus !== 'failed' &&
      o.paymentStatus !== 'refunded'
    );
    
    const totalRevenue = validOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const paidOrders = validOrders.filter(o => o.paymentStatus === 'paid');
    const paidRevenue = paidOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const pendingOrders = validOrders.filter(o => o.orderStatus === 'pending' || o.orderStatus === 'confirmed');
    const shippedOrders = validOrders.filter(o => ['shipped', 'out_for_delivery', 'delivered'].includes(o.orderStatus));
    
    return {
      total: validOrders.length,
      totalRevenue,
      paidCount: paidOrders.length,
      paidRevenue,
      pendingCount: pendingOrders.length,
      shippedCount: shippedOrders.length,
      avgOrderValue: validOrders.length > 0 ? totalRevenue / validOrders.length : 0
    };
  }, [orders]);

  // Filter and sort orders
  const filteredOrders = useMemo(() => {
    let filtered = [...orders];

    // Payment filter
    if (paymentFilter !== 'all') {
      filtered = filtered.filter(o => o.paymentStatus === paymentFilter);
    }

    // Date range filter
    if (dateRange.start) {
      filtered = filtered.filter(o => new Date(o.createdAt) >= new Date(dateRange.start));
    }
    if (dateRange.end) {
      const endDate = new Date(dateRange.end);
      endDate.setHours(23, 59, 59, 999); // Include full end day
      filtered = filtered.filter(o => new Date(o.createdAt) <= endDate);
    }

    // Sorting
    switch (sortBy) {
      case 'date-asc':
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'date-desc':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'amount-asc':
        filtered.sort((a, b) => (a.totalAmount || 0) - (b.totalAmount || 0));
        break;
      case 'amount-desc':
        filtered.sort((a, b) => (b.totalAmount || 0) - (a.totalAmount || 0));
        break;
      default:
        break;
    }

    return filtered;
  }, [orders, paymentFilter, dateRange, sortBy]);

  const [updating, setUpdating] = useState(null); // Track which order is being updated

  const updateStatus = async (orderId, orderStatus, paymentStatus) => {
    setUpdating(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { 
        orderStatus: orderStatus || undefined, 
        paymentStatus: paymentStatus || undefined 
      });
      
      const statusMsg = orderStatus 
        ? `Order ${humanizeStatus(orderStatus)}` 
        : `Payment ${humanizeStatus(paymentStatus)}`;
      showToast(statusMsg);
      
      if (selected && selected._id === orderId) {
        setSelected(data.order);
      }
      load();
    } catch (err) {
      showToast(err.userMessage || 'Update failed', 'error');
    } finally {
      setUpdating(null);
    }
  };

  const handleShip = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/orders/${selected._id}/ship`, shipForm);
      showToast('Shipment dispatched & tracking updated!');
      setSelected(data.order);
      load();
    } catch (err) {
      showToast(err.userMessage || 'Dispatch failed', 'error');
    }
  };

  // Toggle select all
  const toggleSelectAll = () => {
    if (selectedOrders.size === filteredOrders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(filteredOrders.map(o => o._id)));
    }
  };

  // Toggle individual selection
  const toggleSelect = (orderId) => {
    const newSelected = new Set(selectedOrders);
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId);
    } else {
      newSelected.add(orderId);
    }
    setSelectedOrders(newSelected);
  };

  // Bulk status update
  const bulkUpdateStatus = async (orderStatus, paymentStatus) => {
    if (selectedOrders.size === 0) {
      showToast('No orders selected', 'error');
      return;
    }

    try {
      const updatePromises = Array.from(selectedOrders).map(orderId =>
        api.put(`/orders/${orderId}/status`, { 
          orderStatus: orderStatus || undefined, 
          paymentStatus: paymentStatus || undefined 
        })
      );
      await Promise.all(updatePromises);
      showToast(`${selectedOrders.size} orders updated successfully`);
      setSelectedOrders(new Set());
      setShowBulkActions(false);
      load();
    } catch (err) {
      showToast(err.userMessage || 'Bulk update failed', 'error');
    }
  };

  // Export to CSV
  const exportToCSV = () => {
    if (filteredOrders.length === 0) {
      showToast('No orders to export', 'error');
      return;
    }

    const headers = ['Order Number', 'Date', 'Customer', 'Phone', 'City', 'Items', 'Total', 'Payment Status', 'Payment Method', 'Order Status', 'Tracking'];
    const rows = filteredOrders.map(o => [
      o.orderNumber,
      formatDate(o.createdAt),
      o.shippingAddress?.fullName || '',
      o.shippingAddress?.phone || '',
      o.shippingAddress?.city || '',
      o.items?.length || 0,
      o.totalAmount || 0,
      o.paymentStatus,
      o.paymentMethod,
      o.orderStatus,
      o.trackingNumber || ''
    ]);

    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arihant-orders-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    showToast('Orders exported successfully');
  };

  // Move order to bin
  const moveOrderToBin = async (orderId) => {
    if (!confirm('Move this order to bin? You can restore it later.')) return;
    
    try {
      await api.delete(`/orders/${orderId}`);
      showToast('Order moved to bin');
      setSelected(null);
      load();
    } catch (err) {
      showToast(err.userMessage || 'Failed to move order to bin', 'error');
    }
  };

  // Restore order from bin
  const restoreOrder = async (orderId) => {
    try {
      await api.put(`/orders/${orderId}/restore`);
      showToast('Order restored successfully');
      loadBin();
      load();
    } catch (err) {
      showToast(err.userMessage || 'Failed to restore order', 'error');
    }
  };

  // Bulk delete
  const bulkDelete = async () => {
    if (selectedOrders.size === 0) {
      showToast('No orders selected', 'error');
      return;
    }

    if (!confirm(`Move ${selectedOrders.size} orders to bin?`)) return;

    try {
      const deletePromises = Array.from(selectedOrders).map(orderId =>
        api.delete(`/orders/${orderId}`)
      );
      await Promise.all(deletePromises);
      showToast(`${selectedOrders.size} orders moved to bin`);
      setSelectedOrders(new Set());
      setShowBulkActions(false);
      load();
    } catch (err) {
      showToast(err.userMessage || 'Bulk delete failed', 'error');
    }
  };

  // Empty bin (permanently delete all)
  const emptyBin = async () => {
    if (binOrders.length === 0) {
      showToast('Bin is already empty', 'error');
      return;
    }

    if (!confirm(`PERMANENTLY DELETE all ${binOrders.length} orders from bin? This action cannot be undone!`)) return;

    try {
      const { data } = await api.delete('/orders/bin/empty');
      showToast(data.message || 'Bin emptied successfully');
      setBinOrders([]);
      loadBin();
    } catch (err) {
      showToast(err.userMessage || 'Failed to empty bin', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-emeraldDeep">Order Management & Fulfillment</h2>
        <p className="text-xs text-muted">Advanced order processing with analytics, bulk actions & export capabilities</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card-luxury bg-gradient-to-br from-blue-50 to-white p-4">
          <div className="flex items-center justify-between mb-2">
            <Package className="h-5 w-5 text-blue-600" />
            <TrendingUp className="h-4 w-4 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-emeraldDeep">{stats.total}</p>
          <p className="text-xs text-muted font-semibold">Total Orders</p>
        </div>

        <div className="card-luxury bg-gradient-to-br from-green-50 to-white p-4">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-emeraldDeep">{formatINR(stats.paidRevenue)}</p>
          <p className="text-xs text-muted font-semibold">{stats.paidCount} Paid Orders</p>
        </div>

        <div className="card-luxury bg-gradient-to-br from-yellow-50 to-white p-4">
          <div className="flex items-center justify-between mb-2">
            <Clock className="h-5 w-5 text-yellow-600" />
          </div>
          <p className="text-2xl font-bold text-emeraldDeep">{stats.pendingCount}</p>
          <p className="text-xs text-muted font-semibold">Pending Action</p>
        </div>

        <div className="card-luxury bg-gradient-to-br from-purple-50 to-white p-4">
          <div className="flex items-center justify-between mb-2">
            <Truck className="h-5 w-5 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-emeraldDeep">{stats.shippedCount}</p>
          <p className="text-xs text-muted font-semibold">In Transit</p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-wrap gap-3 items-end">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            placeholder="Search order #, name, AWB..." 
            className="input-field pl-10 py-2 text-xs" 
          />
        </div>

        <select 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)} 
          className="rounded-xl border border-sand bg-white px-3 py-2 text-xs font-semibold"
        >
          <option value="all">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>

        <select 
          value={paymentFilter} 
          onChange={(e) => setPaymentFilter(e.target.value)} 
          className="rounded-xl border border-sand bg-white px-3 py-2 text-xs font-semibold"
        >
          <option value="all">All Payment Statuses</option>
          <option value="pending">Pending</option>
          <option value="verification_pending">Verification Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>

        <select 
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value)} 
          className="rounded-xl border border-sand bg-white px-3 py-2 text-xs font-semibold"
        >
          <option value="date-desc">Latest First</option>
          <option value="date-asc">Oldest First</option>
          <option value="amount-desc">Highest Amount</option>
          <option value="amount-asc">Lowest Amount</option>
        </select>

        <div className="flex gap-2">
          <input 
            type="date" 
            value={dateRange.start} 
            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
            className="rounded-xl border border-sand bg-white px-3 py-2 text-xs"
            placeholder="Start Date"
          />
          <input 
            type="date" 
            value={dateRange.end} 
            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
            className="rounded-xl border border-sand bg-white px-3 py-2 text-xs"
            placeholder="End Date"
          />
        </div>

        <button 
          onClick={exportToCSV}
          className="btn-outline py-2 text-xs flex items-center gap-2"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>

        <button 
          onClick={() => setShowBin(true)}
          className="btn-outline py-2 text-xs flex items-center gap-2 border-orange-300 text-orange-700 hover:bg-orange-50"
        >
          <Archive className="h-4 w-4" /> Bin ({binOrders.length})
        </button>

        {selectedOrders.size > 0 && (
          <button 
            onClick={() => setShowBulkActions(!showBulkActions)}
            className="btn-gold py-2 text-xs flex items-center gap-2"
          >
            <Filter className="h-4 w-4" /> Bulk Actions ({selectedOrders.size})
          </button>
        )}
      </div>

      {/* Bulk Actions Panel */}
      {showBulkActions && selectedOrders.size > 0 && (
        <div className="card-luxury bg-gradient-to-r from-goldLight to-cream p-4">
          <p className="text-xs font-semibold text-emeraldDeep mb-3">Bulk Update {selectedOrders.size} Selected Orders</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => bulkUpdateStatus('confirmed', null)} className="btn-sm bg-blue-600 text-white hover:bg-blue-700">
              Mark Confirmed
            </button>
            <button onClick={() => bulkUpdateStatus('packed', null)} className="btn-sm bg-indigo-600 text-white hover:bg-indigo-700">
              Mark Packed
            </button>
            <button onClick={() => bulkUpdateStatus('shipped', null)} className="btn-sm bg-cyan-600 text-white hover:bg-cyan-700">
              Mark Shipped
            </button>
            <button onClick={() => bulkUpdateStatus('delivered', null)} className="btn-sm bg-green-600 text-white hover:bg-green-700">
              Mark Delivered
            </button>
            <button onClick={() => bulkUpdateStatus(null, 'paid')} className="btn-sm bg-emerald-600 text-white hover:bg-emerald-700">
              Mark Paid
            </button>
            <button onClick={() => bulkUpdateStatus('cancelled', null)} className="btn-sm bg-red-600 text-white hover:bg-red-700">
              Cancel Orders
            </button>
            <button onClick={bulkDelete} className="btn-sm bg-orange-600 text-white hover:bg-orange-700">
              <Trash2 className="h-3 w-3 inline mr-1" /> Move to Bin
            </button>
            <button onClick={() => { setSelectedOrders(new Set()); setShowBulkActions(false); }} className="btn-sm bg-gray-500 text-white hover:bg-gray-600">
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Orders Table */}
      <div className="card-luxury bg-white overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead className="text-left text-[11px] uppercase tracking-wider text-muted border-b border-sand bg-ivory/60">
            <tr>
              <th className="py-3 px-4 w-12">
                <input 
                  type="checkbox" 
                  checked={selectedOrders.size === filteredOrders.length && filteredOrders.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-sand"
                />
              </th>
              <th className="py-3 px-4">Order</th>
              <th className="py-3 px-3">Customer</th>
              <th className="py-3 px-3">Items</th>
              <th className="py-3 px-3">Payment</th>
              <th className="py-3 px-3">Fulfillment</th>
              <th className="py-3 px-3 text-right">Total</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand/60">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="8" className="py-12 text-center text-muted">
                  <Package className="h-12 w-12 mx-auto mb-3 text-sand" />
                  <p className="font-semibold">No orders found</p>
                  <p className="text-xs">Try adjusting your filters</p>
                </td>
              </tr>
            ) : (
              filteredOrders.map((o) => (
                <tr key={o._id} className={`hover:bg-ivory/40 ${selectedOrders.has(o._id) ? 'bg-goldLight/20' : ''}`}>
                  <td className="py-3 px-4">
                    <input 
                      type="checkbox" 
                      checked={selectedOrders.has(o._id)}
                      onChange={() => toggleSelect(o._id)}
                      className="rounded border-sand"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-emeraldDeep">{o.orderNumber}</p>
                    <p className="text-[11px] text-muted">{formatDate(o.createdAt)}</p>
                  </td>
                  <td className="py-3 px-3">
                    <p className="font-medium text-ink">{o.shippingAddress?.fullName}</p>
                    <p className="text-[11px] text-muted">{o.shippingAddress?.city}</p>
                  </td>
                  <td className="py-3 px-3 text-xs">{o.items?.length || 0} item(s)</td>
                  <td className="py-3 px-3">
                    <select
                      value={o.paymentStatus}
                      onChange={(e) => updateStatus(o._id, null, e.target.value)}
                      disabled={updating === o._id}
                      className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${STATUS_COLORS[o.paymentStatus]} ${
                        updating === o._id ? 'opacity-50 cursor-wait' : 'cursor-pointer'
                      }`}
                      style={{ maxWidth: '140px' }}
                    >
                      <option value="pending">Pending</option>
                      <option value="verification_pending">Verification Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                    <p className="text-[10px] text-muted uppercase mt-0.5">{o.paymentMethod.replace('_', ' ')}</p>
                  </td>
                  <td className="py-3 px-3">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => updateStatus(o._id, e.target.value, null)}
                      disabled={updating === o._id}
                      className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${STATUS_COLORS[o.orderStatus]} ${
                        updating === o._id ? 'opacity-50 cursor-wait' : 'cursor-pointer'
                      }`}
                      style={{ maxWidth: '150px' }}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="personalizing">Personalizing</option>
                      <option value="packed">Packed</option>
                      <option value="shipped">Shipped</option>
                      <option value="out_for_delivery">Out for Delivery</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="returned">Returned</option>
                    </select>
                  </td>
                  <td className="py-3 px-3 text-right font-bold">{formatINR(o.totalAmount)}</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button 
                      onClick={() => { 
                        setSelected(o); 
                        setShipForm({ 
                          courierName: o.courierName || 'BlueDart Express', 
                          trackingNumber: o.trackingNumber || '', 
                          provider: o.shippingProvider || 'manual' 
                        }); 
                      }} 
                      className="text-xs font-semibold text-goldDark hover:underline"
                    >
                      Manage
                    </button>
                    <Link to={`/invoice/${o._id}`} className="inline-flex items-center text-emeraldDark hover:text-goldDark" title="Invoice & Packing Slip">
                      <Printer className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Results Summary */}
      <div className="text-center text-xs text-muted">
        Showing {filteredOrders.length} of {orders.length} orders
        {(paymentFilter !== 'all' || dateRange.start || dateRange.end) && ' (filtered)'}
        {selectedOrders.size > 0 && ` · ${selectedOrders.size} selected`}
      </div>

      {/* Order Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-[80] bg-emeraldDeep/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-lg bg-ivory h-full overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-sand pb-4">
              <div>
                <h3 className="font-serif text-3xl font-semibold text-emeraldDeep">{selected.orderNumber}</h3>
                <p className="text-xs text-muted">{selected.shippingAddress?.fullName} · {selected.shippingAddress?.phone}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-full p-2 hover:bg-cream"><X className="h-5 w-5" /></button>
            </div>

            {/* Order Status Timeline */}
            <div className="card-luxury bg-white p-4">
              <p className="text-xs font-semibold text-emeraldDeep uppercase tracking-wider mb-3">Order Timeline</p>
              <div className="space-y-2">
                {selected.statusHistory?.slice().reverse().map((history, idx) => (
                  <div key={idx} className="flex gap-3 text-xs">
                    <div className="flex flex-col items-center">
                      <div className={`w-2 h-2 rounded-full ${idx === 0 ? 'bg-goldDark' : 'bg-sand'}`} />
                      {idx < (selected.statusHistory.length - 1) && (
                        <div className="w-0.5 h-full bg-sand/50 my-1" />
                      )}
                    </div>
                    <div className="flex-1 pb-3">
                      <div className="flex items-center justify-between">
                        <span className={`font-semibold ${idx === 0 ? 'text-goldDark' : 'text-muted'}`}>
                          {humanizeStatus(history.status)}
                        </span>
                        <span className="text-[10px] text-muted">
                          {formatDate(history.timestamp)}
                        </span>
                      </div>
                      {history.note && (
                        <p className="text-muted mt-0.5">{history.note}</p>
                      )}
                      <p className="text-[10px] text-muted mt-0.5">By: {history.updatedBy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Status Switcher - Enhanced */}
            <div className="card-luxury bg-white p-4 space-y-4">
              <p className="text-xs font-semibold text-emeraldDeep uppercase tracking-wider">Order Status Management</p>
              
              {/* Visual Status Buttons */}
              <div>
                <label className="block text-[11px] font-semibold text-muted mb-2">Fulfillment Status</label>
                <div className="grid grid-cols-3 gap-2">
                  {ORDER_STATUSES.map((status) => {
                    const Icon = status.icon;
                    const isActive = selected.orderStatus === status.value;
                    return (
                      <button
                        key={status.value}
                        onClick={() => updateStatus(selected._id, status.value, selected.paymentStatus)}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                          isActive
                            ? 'border-goldDark bg-gold/10'
                            : 'border-sand bg-white hover:border-gold/50'
                        }`}
                      >
                        <Icon className={`h-5 w-5 ${isActive ? 'text-goldDark' : status.color}`} />
                        <span className={`text-[10px] font-semibold text-center leading-tight ${
                          isActive ? 'text-emeraldDeep' : 'text-muted'
                        }`}>
                          {status.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Status */}
              <div>
                <label className="block text-[11px] font-semibold text-muted mb-2">Payment Status</label>
                <select
                  value={selected.paymentStatus}
                  onChange={(e) => updateStatus(selected._id, selected.orderStatus, e.target.value)}
                  className="input-field py-2.5 text-xs w-full"
                >
                  <option value="pending">Pending</option>
                  <option value="verification_pending">Verification Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>

              {/* Quick Actions */}
              <div className="pt-2 space-y-2">
                <div className="flex gap-2">
                  <Link to={`/invoice/${selected._id}`} className="btn-outline flex-1 py-2 text-xs justify-center">
                    <Printer className="h-3.5 w-3.5" /> Invoice
                  </Link>
                  <button 
                    onClick={() => updateStatus(selected._id, 'confirmed', null)}
                    className="btn-gold flex-1 py-2 text-xs"
                    disabled={selected.orderStatus === 'confirmed' || updating === selected._id}
                  >
                    {updating === selected._id ? 'Updating...' : 'Confirm Order'}
                  </button>
                </div>

                {/* Quick Status Actions based on current status */}
                {getNextStatuses(selected.orderStatus).length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    <p className="text-[10px] text-muted uppercase tracking-wider w-full">Quick Actions:</p>
                    {getNextStatuses(selected.orderStatus).map(nextStatus => {
                      const statusDef = ORDER_STATUSES.find(s => s.value === nextStatus);
                      if (!statusDef) return null;
                      const Icon = statusDef.icon;
                      return (
                        <button
                          key={nextStatus}
                          onClick={() => updateStatus(selected._id, nextStatus, null)}
                          disabled={updating === selected._id}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-sand bg-white hover:border-goldDark hover:bg-goldLight/20 text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-wait"
                        >
                          <Icon className={`h-3.5 w-3.5 ${statusDef.color}`} />
                          {statusDef.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Items & Personalization Details */}
            <div className="card-luxury bg-white p-4 space-y-3">
              <p className="text-xs font-semibold text-emeraldDeep flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-goldDark" /> Gift Items & Personalization
              </p>
              {selected.items?.map((item, i) => (
                <div key={i} className="rounded-xl bg-ivory p-3 border border-sand/60 text-xs space-y-1">
                  <div className="flex justify-between font-semibold text-emeraldDeep">
                    <span>{item.name} × {item.quantity}</span>
                    <span>{formatINR(item.lineTotal)}</span>
                  </div>
                  {item.variantLabel && <p className="text-muted">Edition: {item.variantLabel}</p>}
                  {item.giftPackagingName && <p className="text-goldDark">Wrap: {item.giftPackagingName}</p>}
                  {Object.entries(item.customizationData || {}).filter(([, v]) => v).length > 0 && (
                    <p className="text-ink bg-white px-2 py-1 rounded border border-sand">
                      {Object.entries(item.customizationData).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                    </p>
                  )}
                  {item.giftMessage && <p className="italic text-muted">Note: "{item.giftMessage}"</p>}
                </div>
              ))}
            </div>

            {/* Dispatch Form */}
            <form onSubmit={handleShip} className="card-luxury bg-white p-4 space-y-3">
              <p className="text-xs font-semibold text-emeraldDeep flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-goldDark" /> Dispatch Shipment
              </p>
              <select value={shipForm.provider} onChange={(e) => setShipForm((s) => ({ ...s, provider: e.target.value }))} className="input-field py-2 text-xs">
                <option value="manual">Manual Courier Assignment</option>
                <option value="shiprocket">Shiprocket Integration</option>
                <option value="delhivery">Delhivery Integration</option>
              </select>
              <input value={shipForm.courierName} onChange={(e) => setShipForm((s) => ({ ...s, courierName: e.target.value }))} placeholder="Courier Name (BlueDart, Delhivery...)" className="input-field py-2 text-xs" />
              <input value={shipForm.trackingNumber} onChange={(e) => setShipForm((s) => ({ ...s, trackingNumber: e.target.value }))} placeholder="Tracking / AWB Number" className="input-field py-2 text-xs" />
              <button className="btn-gold w-full py-2.5 text-xs">Mark Shipped & Save Tracking</button>
            </form>

            {/* Delete Order */}
            <div className="card-luxury bg-red-50 border-2 border-red-200 p-4">
              <p className="text-xs font-semibold text-red-900 mb-2 flex items-center gap-1.5">
                <Trash2 className="h-3.5 w-3.5" /> Danger Zone
              </p>
              <p className="text-xs text-red-700 mb-3">Move this order to bin. You can restore it later from the bin section.</p>
              <button 
                onClick={() => moveOrderToBin(selected._id)}
                className="w-full py-2 text-xs font-semibold rounded-xl border-2 border-red-600 bg-white text-red-700 hover:bg-red-600 hover:text-white transition-colors"
              >
                <Trash2 className="h-3 w-3 inline mr-1.5" /> Move to Bin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bin Modal */}
      {showBin && (
        <div className="fixed inset-0 z-[90] bg-emeraldDeep/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between border-b border-sand p-6">
              <div className="flex items-center gap-3">
                <Archive className="h-6 w-6 text-orange-600" />
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">Order Bin</h3>
                  <p className="text-xs text-muted">Deleted orders - Restore or permanently remove</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {binOrders.length > 0 && (
                  <button 
                    onClick={emptyBin}
                    className="px-4 py-2 rounded-xl border-2 border-red-600 bg-white text-red-700 hover:bg-red-600 hover:text-white transition-colors text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Empty Bin
                  </button>
                )}
                <button onClick={() => setShowBin(false)} className="rounded-full p-2 hover:bg-cream">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {binOrders.length === 0 ? (
                <div className="text-center py-12">
                  <Archive className="h-16 w-16 text-sand mx-auto mb-4" />
                  <p className="font-semibold text-muted">Bin is empty</p>
                  <p className="text-xs text-muted mt-1">Deleted orders will appear here</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {binOrders.map((order) => (
                    <div key={order._id} className="card-luxury bg-orange-50/50 p-4 border-2 border-orange-200">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <p className="font-semibold text-emeraldDeep">{order.orderNumber}</p>
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[order.orderStatus]}`}>
                              {humanizeStatus(order.orderStatus)}
                            </span>
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[order.paymentStatus]}`}>
                              {humanizeStatus(order.paymentStatus)}
                            </span>
                          </div>
                          <p className="text-sm text-ink">
                            {order.shippingAddress?.fullName} · {order.shippingAddress?.phone}
                          </p>
                          <p className="text-xs text-muted mt-1">
                            {order.items?.length || 0} items · {formatINR(order.totalAmount)} · 
                            Deleted {formatDate(order.deletedAt)}
                          </p>
                        </div>
                        <button
                          onClick={() => restoreOrder(order._id)}
                          className="btn-gold py-2 px-4 text-xs whitespace-nowrap"
                        >
                          <CheckCircle className="h-3 w-3 inline mr-1" /> Restore
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
