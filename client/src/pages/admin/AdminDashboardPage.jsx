import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderKanban,
  ShoppingBag,
  QrCode,
  Users,
  Image as ImageIcon,
  FileText,
  Camera,
  MessageSquare,
  Tag,
  Settings,
  ArrowLeft,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AppContext';
import BrandLogo from '../../components/BrandLogo';
import AdminOverview from './AdminOverview';
import AdminTraffic from './AdminTraffic';
import AdminProducts from './AdminProducts';
import AdminCategories from './AdminCategories';
import AdminOrders from './AdminOrders';
import AdminPayments from './AdminPayments';
import AdminCustomers from './AdminCustomers';
import AdminBanners from './AdminBanners';
import AdminBlogs from './AdminBlogs';
import AdminGallery from './AdminGallery';
import AdminInquiries from './AdminInquiries';
import AdminCoupons from './AdminCoupons';
import AdminSettings from './AdminSettings';

const NAV = [
  { id: 'overview', label: 'Analytics Overview', icon: LayoutDashboard },
  { id: 'traffic', label: 'Website Traffic', icon: Users },
  { id: 'orders', label: 'Orders & Invoices', icon: ShoppingBag },
  { id: 'payments', label: 'Payment Verification', icon: QrCode },
  { id: 'products', label: 'Products & Stock', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'inquiries', label: 'Inquiries & Leads', icon: MessageSquare },
  { id: 'banners', label: 'Banners', icon: ImageIcon },
  { id: 'blogs', label: 'Blog Journal', icon: FileText },
  { id: 'gallery', label: 'Gallery', icon: Camera },
  { id: 'coupons', label: 'Coupons', icon: Tag },
  { id: 'settings', label: 'Store Settings', icon: Settings },
];

export default function AdminDashboardPage() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [section, setSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-muted">Loading Arihant Studio...</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className="section-container py-24 text-center space-y-4">
        <h1 className="font-serif text-4xl font-semibold text-emeraldDeep">Administrator Access Required</h1>
        <p className="text-muted">Please sign in with an Arihant admin account to manage the store.</p>
        <button onClick={() => navigate('/login')} className="btn-primary">
          Sign In as Admin
        </button>
      </div>
    );
  }

  const renderSection = () => {
    switch (section) {
      case 'traffic': return <AdminTraffic />;
      case 'orders': return <AdminOrders />;
      case 'payments': return <AdminPayments />;
      case 'products': return <AdminProducts />;
      case 'categories': return <AdminCategories />;
      case 'customers': return <AdminCustomers />;
      case 'inquiries': return <AdminInquiries />;
      case 'banners': return <AdminBanners />;
      case 'blogs': return <AdminBlogs />;
      case 'gallery': return <AdminGallery />;
      case 'coupons': return <AdminCoupons />;
      case 'settings': return <AdminSettings />;
      default: return <AdminOverview onNavigate={setSection} />;
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-emeraldDeep text-ivory flex flex-col border-r border-gold/20 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 border-b border-ivory/10 flex items-center justify-between">
          <BrandLogo variant="light" size="sm" to="/" />
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-ivory/70">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                setSection(id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                section === id
                  ? 'bg-gold text-emeraldDeep shadow-gold'
                  : 'text-ivory/80 hover:bg-emeraldSoft hover:text-ivory'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-ivory/10 space-y-2">
          <div className="text-xs">
            <p className="font-semibold text-goldLight truncate">{user.name}</p>
            <p className="text-ivory/55 text-[11px] truncate">{user.email}</p>
          </div>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-ivory/75 hover:text-goldLight">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Storefront
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-sand px-4 py-3 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-cream">
            <Menu className="h-5 w-5 text-emeraldDeep" />
          </button>
          <span className="font-serif text-xl font-semibold text-emeraldDeep">Arihant Admin</span>
          <Link to="/" className="text-xs font-semibold text-goldDark">Store</Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          {renderSection()}
        </main>
      </div>
    </div>
  );
}
