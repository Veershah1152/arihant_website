import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  User,
  Package,
  Heart,
  MapPin,
  Lock,
  LogOut,
  Trash2,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import api, { formatINR, formatDate, STATUS_COLORS, humanizeStatus } from '../lib/api';
import { useAuth, useToast } from '../context/AppContext';
import ProductCard from '../components/ProductCard';

export default function AccountPage() {
  const { user, isAdmin, logout, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'orders';

  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '' });
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    setProfileForm({ name: user.name || '', phone: user.phone || '' });
    const load = async () => {
      try {
        const [ordRes, wishRes] = await Promise.all([api.get('/orders/my'), api.get('/wishlist')]);
        setOrders(ordRes.data.orders || []);
        setWishlist(wishRes.data.wishlist || []);
      } catch {
        // silent
      }
    };
    load();
  }, [user, navigate]);

  if (!user) return null;

  const tabs = [
    { id: 'orders', label: 'My Orders', icon: Package },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { id: 'profile', label: 'Profile & Security', icon: Lock },
  ];

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', profileForm);
      await refreshUser();
      showToast('Profile updated');
    } catch (err) {
      showToast(err.userMessage || 'Update failed', 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/addresses', addrForm);
      await refreshUser();
      setAddrForm({ label: 'Home', fullName: '', phone: '', addressLine1: '', city: '', state: 'Maharashtra', pincode: '' });
      showToast('Address saved');
    } catch (err) {
      showToast(err.userMessage || 'Could not save address', 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.delete(`/auth/addresses/${id}`);
      await refreshUser();
      showToast('Address removed', 'info');
    } catch {
      showToast('Could not remove address', 'error');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', pwForm);
      setPwForm({ currentPassword: '', newPassword: '' });
      showToast('Password updated successfully');
    } catch (err) {
      showToast(err.userMessage || 'Password update failed', 'error');
    }
  };

  return (
    <div className="section-container py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="badge-eyebrow mb-2">Customer Portal</span>
          <h1 className="font-serif text-4xl font-semibold text-emeraldDeep">
            Hello, {user.name}
          </h1>
          <p className="text-sm text-muted">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <Link to="/admin" className="btn-gold text-xs py-2.5">
              <ShieldCheck className="h-4 w-4" /> Open Admin Studio
            </Link>
          )}
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="btn-outline text-xs py-2.5"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3">
          <div className="card-luxury bg-white p-3 space-y-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setSearchParams({ tab: id })}
                className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  tab === id
                    ? 'bg-emeraldDark text-ivory shadow-sm'
                    : 'text-ink/80 hover:bg-cream'
                }`}
              >
                <Icon className={`h-4 w-4 ${tab === id ? 'text-goldLight' : 'text-goldDark'}`} />
                {label}
              </button>
            ))}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {tab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="card-luxury bg-white p-12 text-center">
                  <Package className="h-10 w-10 text-goldDark mx-auto mb-3" />
                  <h3 className="font-serif text-3xl text-emeraldDeep mb-2">No orders yet</h3>
                  <p className="text-sm text-muted mb-6">
                    Your thoughtful gifting history will appear here once you place your first order.
                  </p>
                  <Link to="/shop" className="btn-primary">
                    Explore Collections
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order._id} className="card-luxury bg-white p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sand">
                      <div>
                        <p className="font-bold text-emeraldDeep">{order.orderNumber}</p>
                        <p className="text-xs text-muted">Placed on {formatDate(order.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                            STATUS_COLORS[order.orderStatus] || 'bg-cream'
                          }`}
                        >
                          {humanizeStatus(order.orderStatus)}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                            STATUS_COLORS[order.paymentStatus] || 'bg-cream'
                          }`}
                        >
                          Payment: {humanizeStatus(order.paymentStatus)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <span className="text-ink">
                            {item.name} × {item.quantity}
                            {item.variantLabel ? (
                              <span className="text-muted text-xs"> ({item.variantLabel})</span>
                            ) : null}
                          </span>
                          <span className="font-semibold">{formatINR(item.lineTotal)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-sand">
                      <span className="font-serif text-2xl font-bold text-emeraldDeep">
                        Total: {formatINR(order.totalAmount)}
                      </span>
                      <div className="flex gap-2">
                        <Link
                          to={`/track-order?order=${order.orderNumber}&contact=${encodeURIComponent(
                            order.guestEmail || user.email
                          )}`}
                          className="btn-outline py-2 px-4 text-xs"
                        >
                          Track Shipment
                        </Link>
                        <Link
                          to={`/invoice/${order._id}`}
                          className="btn-primary py-2 px-4 text-xs"
                        >
                          <Printer className="h-3.5 w-3.5" /> Invoice
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div>
              {wishlist.length === 0 ? (
                <div className="card-luxury bg-white p-12 text-center">
                  <Heart className="h-10 w-10 text-goldDark mx-auto mb-3" />
                  <h3 className="font-serif text-3xl text-emeraldDeep mb-2">Your wishlist is empty</h3>
                  <p className="text-sm text-muted mb-6">Tap the heart on any Arihant gift to save it for later.</p>
                  <Link to="/shop" className="btn-primary">Discover Gifts</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {wishlist.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(user.savedAddresses || []).map((addr) => (
                  <div key={addr._id} className="card-luxury bg-white p-5 flex justify-between gap-3">
                    <div className="text-sm">
                      <p className="font-bold text-emeraldDeep">{addr.label}</p>
                      <p className="text-ink mt-1">{addr.fullName}</p>
                      <p className="text-muted text-xs mt-0.5">
                        {addr.addressLine1}, {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                      <p className="text-muted text-xs mt-0.5">{addr.phone}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="text-muted hover:text-rose-600 self-start"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAddress} className="card-luxury bg-white p-6 space-y-4">
                <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">Add New Address</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input required placeholder="Label (Home/Office)" value={addrForm.label} onChange={(e) => setAddrForm((a) => ({ ...a, label: e.target.value }))} className="input-field" />
                  <input required placeholder="Full Name" value={addrForm.fullName} onChange={(e) => setAddrForm((a) => ({ ...a, fullName: e.target.value }))} className="input-field" />
                  <input required placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm((a) => ({ ...a, phone: e.target.value }))} className="input-field" />
                </div>
                <input required placeholder="Address Line 1" value={addrForm.addressLine1} onChange={(e) => setAddrForm((a) => ({ ...a, addressLine1: e.target.value }))} className="input-field" />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm((a) => ({ ...a, city: e.target.value }))} className="input-field" />
                  <input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm((a) => ({ ...a, state: e.target.value }))} className="input-field" />
                  <input required placeholder="Pincode" value={addrForm.pincode} onChange={(e) => setAddrForm((a) => ({ ...a, pincode: e.target.value }))} className="input-field" />
                </div>
                <button className="btn-primary">Save Address</button>
              </form>
            </div>
          )}

          {tab === 'profile' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveProfile} className="card-luxury bg-white p-6 space-y-4">
                <h3 className="font-serif text-2xl font-semibold text-emeraldDeep flex items-center gap-2">
                  <User className="h-5 w-5 text-goldDark" /> Profile Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input required value={profileForm.name} onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))} className="input-field" placeholder="Full Name" />
                  <input value={profileForm.phone} onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))} className="input-field" placeholder="Phone Number" />
                </div>
                <button className="btn-primary">Update Profile</button>
              </form>

              <form onSubmit={handlePasswordChange} className="card-luxury bg-white p-6 space-y-4">
                <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">Change Password</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input type="password" placeholder="Current Password" value={pwForm.currentPassword} onChange={(e) => setPwForm((p) => ({ ...p, currentPassword: e.target.value }))} className="input-field" />
                  <input type="password" required minLength={6} placeholder="New Password (min 6 chars)" value={pwForm.newPassword} onChange={(e) => setPwForm((p) => ({ ...p, newPassword: e.target.value }))} className="input-field" />
                </div>
                <button className="btn-outline">Update Password</button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
