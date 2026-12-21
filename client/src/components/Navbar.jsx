import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  Sparkles,
  LogOut,
  Package,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth, useStore } from '../context/AppContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { settings, categories, cart, wishlistIds, setIsCartOpen, setIsSearchOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setCatOpen(false);
    setUserOpen(false);
  }, [location.pathname, location.search]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { label: 'Shop All', to: '/shop' },
    { label: 'Personalized', to: '/shop?category=personalized-gifts' },
    { label: 'Corporate', to: '/shop?category=corporate-gifts' },
    { label: 'Gallery', to: '/gallery' },
    { label: 'Journal', to: '/blog' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  return (
    <header className="no-print sticky top-0 z-50 w-full">
      {/* Announcement Bar */}
      {settings?.announcementEnabled !== false && settings?.heroAnnouncementText && (
        <div className="bg-emeraldDeep text-ivory text-[11px] sm:text-xs font-medium tracking-wide py-2 px-4 text-center border-b border-gold/20">
          <p className="inline-flex items-center justify-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-goldLight shrink-0 hidden sm:inline" />
            <span className="line-clamp-1">{settings.heroAnnouncementText}</span>
          </p>
        </div>
      )}

      {/* Main Navigation */}
      <nav
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-ivory/95 backdrop-blur-lg border-sand shadow-soft py-2.5'
            : 'bg-ivory/90 backdrop-blur-md border-sand/60 py-3.5'
        }`}
      >
        <div className="section-container flex items-center justify-between gap-4">
          {/* Left: Mobile menu + Brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-full p-2 text-emeraldDark hover:bg-cream transition"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo size="md" />
          </div>

          {/* Center: Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6">
            {/* Categories Mega Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCatOpen(true)}
              onMouseLeave={() => setCatOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCatOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-sm font-medium text-ink/85 hover:text-emeraldDark transition py-1"
              >
                Collections
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${catOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {catOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full pt-3 w-[520px]"
                  >
                    <div className="rounded-2xl border border-sand bg-white/98 backdrop-blur-xl shadow-elevated p-5">
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-sand/70">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-goldDark">
                          Curated Gifting Categories
                        </span>
                        <Link
                          to="/shop"
                          className="text-xs font-semibold text-emeraldDark hover:text-goldDark transition"
                        >
                          View All →
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {categories.slice(0, 10).map((cat) => (
                          <Link
                            key={cat._id}
                            to={`/shop?category=${cat.slug}`}
                            className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-ink/85 hover:bg-cream hover:text-emeraldDark transition group"
                          >
                            <span className="font-medium">{cat.name}</span>
                            <span className="text-[11px] text-muted group-hover:text-goldDark">
                              {cat.productCount || 0}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {navLinks.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`text-sm font-medium transition relative py-1 ${
                    active ? 'text-emeraldDark font-semibold' : 'text-ink/80 hover:text-emeraldDark'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-gold" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right: Utility icons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="rounded-full p-2 text-emeraldDark/85 hover:bg-cream hover:text-emeraldDark transition"
              aria-label="Search gifts"
              title="Search gifts"
            >
              <Search className="h-[19px] w-[19px]" />
            </button>

            <Link
              to="/account?tab=wishlist"
              className="relative rounded-full p-2 text-emeraldDark/85 hover:bg-cream hover:text-emeraldDark transition hidden sm:inline-flex"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart className="h-[19px] w-[19px]" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 h-4 min-w-[16px] rounded-full bg-gold px-1 text-[10px] font-bold text-emeraldDeep flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {/* User dropdown */}
            <div className="relative">
              <button
                onClick={() => (user ? setUserOpen((v) => !v) : navigate('/login'))}
                className="inline-flex items-center gap-1.5 rounded-full p-2 sm:px-3 sm:py-1.5 text-emeraldDark/85 hover:bg-cream transition"
                aria-label="Account"
              >
                <User className="h-[19px] w-[19px]" />
                {user && (
                  <span className="hidden xl:inline text-xs font-semibold max-w-[90px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {user && userOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-sand bg-white shadow-elevated p-2 z-50"
                  >
                    <div className="px-3 py-2 border-b border-sand/70 mb-1">
                      <p className="text-sm font-semibold text-ink truncate">{user.name}</p>
                      <p className="text-xs text-muted truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/account"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink/85 hover:bg-cream transition"
                    >
                      <User className="h-4 w-4 text-goldDark" /> My Account
                    </Link>
                    <Link
                      to="/account?tab=orders"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink/85 hover:bg-cream transition"
                    >
                      <Package className="h-4 w-4 text-goldDark" /> My Orders
                    </Link>
                    <Link
                      to="/track-order"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink/85 hover:bg-cream transition"
                    >
                      <Search className="h-4 w-4 text-goldDark" /> Track Order
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-emeraldDark bg-gold/15 hover:bg-gold/25 transition mt-1"
                      >
                        <ShieldCheck className="h-4 w-4 text-goldDark" /> Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-700 hover:bg-rose-50 transition mt-1"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-full bg-emeraldDark px-3.5 py-2 text-ivory hover:bg-emeraldSoft transition shadow-soft"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="h-4 w-4 text-goldLight" />
              <span className="text-xs font-semibold hidden sm:inline">Bag</span>
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold px-1 text-[11px] font-bold text-emeraldDeep">
                {cart?.itemCount || 0}
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-emeraldDeep/50 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 z-50 w-[85%] max-w-sm bg-ivory shadow-2xl flex flex-col lg:hidden overflow-y-auto"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-sand">
                <BrandLogo size="sm" />
                <button
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full p-2 hover:bg-cream"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-5 space-y-5 flex-1">
                <div className="space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.label}
                      to={link.to}
                      className="block rounded-xl px-3 py-2.5 text-base font-medium text-ink hover:bg-cream"
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link
                    to="/track-order"
                    className="block rounded-xl px-3 py-2.5 text-base font-medium text-ink hover:bg-cream"
                  >
                    Track Order
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="block rounded-xl px-3 py-2.5 text-base font-semibold bg-gold/20 text-emeraldDark mt-2"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                </div>

                <div className="border-t border-sand pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-goldDark px-3 mb-2">
                    Shop by Category
                  </p>
                  <div className="space-y-1">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id}
                        to={`/shop?category=${cat.slug}`}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-ink/85 hover:bg-cream"
                      >
                        <span>{cat.name}</span>
                        <span className="text-xs text-muted">{cat.productCount || 0}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-5 border-t border-sand bg-cream/60">
                {user ? (
                  <Link to="/account" className="btn-primary w-full text-center">
                    My Account ({user.name.split(' ')[0]})
                  </Link>
                ) : (
                  <Link to="/login" className="btn-primary w-full text-center">
                    Sign In / Create Account
                  </Link>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
