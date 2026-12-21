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
    const onScroll = () => setScrolled(window.scrollY > 12);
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
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/shop' },
    { label: 'Personalized Gifts', to: '/shop?customizable=true' },
    { label: 'Collections', to: '/shop?featured=true' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  const announcementText =
    settings?.heroAnnouncementText ||
    'Complimentary Silk Ribbon Wrapping & Wax-Sealed Gift Note on Orders Above ₹1,999 • Pan-India Express Delivery';

  return (
    <header className="no-print sticky top-0 z-40 w-full">
      {/* 1. Announcement Bar */}
      {settings?.announcementEnabled !== false && (
        <div className="bg-light-surface-container-low text-light-on-surface border-b border-light-outline-variant py-gutter-sm px-gutter-md text-center">
          <p className="font-body text-body-sm tracking-wide line-clamp-1">
            {announcementText}
          </p>
        </div>
      )}

      {/* 2. Primary Navigation */}
      <nav
        className={`bg-light-surface-bright border-b border-light-outline-variant transition-shadow duration-state-change ${
          scrolled ? 'shadow-soft' : ''
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin h-20 flex items-center justify-between gap-gutter-lg">
          {/* Left: Mobile toggle + Brand */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo size="md" />
          </div>

          {/* Center: Desktop Navigation Links */}
          <div aria-label="Main navigation" className="hidden xl:flex items-center gap-gutter-lg">
            <Link
              to="/"
              className={`text-sm transition-colors duration-state-change pb-1 ${
                location.pathname === '/'
                  ? 'font-label text-label-lg text-light-primary border-b-2 border-light-primary'
                  : 'font-body text-body-md text-light-on-surface hover:text-light-primary'
              }`}
            >
              Home
            </Link>

            <Link
              to="/shop"
              className={`text-sm transition-colors duration-state-change pb-1 ${
                location.pathname === '/shop' && !location.search
                  ? 'font-label text-label-lg text-light-primary border-b-2 border-light-primary'
                  : 'font-body text-body-md text-light-on-surface hover:text-light-primary'
              }`}
            >
              Shop
            </Link>

            {/* Categories Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCatOpen(true)}
              onMouseLeave={() => setCatOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCatOpen((v) => !v)}
                className="inline-flex items-center gap-1 font-body text-body-md text-light-on-surface hover:text-light-primary transition-colors duration-state-change py-1"
              >
                Categories
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-state-change ${
                    catOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {catOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 top-full pt-3 w-[480px]"
                  >
                    <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-elevated p-5">
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-light-outline-variant">
                        <span className="font-label text-label-sm uppercase tracking-widest text-light-secondary">
                          Curated Departments
                        </span>
                        <Link
                          to="/shop"
                          className="font-label text-label-sm text-light-primary hover:underline"
                        >
                          View All
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {categories.slice(0, 10).map((cat) => (
                          <Link
                            key={cat._id}
                            to={`/shop?category=${cat.slug}`}
                            className="flex items-center justify-between rounded px-3 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container hover:text-light-primary transition-colors"
                          >
                            <span className="truncate">{cat.name}</span>
                            <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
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

            {navLinks.slice(2).map((link) => {
              const active =
                location.pathname + location.search === link.to ||
                (link.to === '/about' && location.pathname === '/about') ||
                (link.to === '/contact' && location.pathname === '/contact');
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`transition-colors duration-state-change pb-1 whitespace-nowrap ${
                    active
                      ? 'font-label text-label-lg text-light-primary border-b-2 border-light-primary'
                      : 'font-body text-body-md text-light-on-surface hover:text-light-primary'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right: Circular Utility Icon Buttons with Numeric Badges */}
          <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm shrink-0">
            <button
              onClick={() => setIsSearchOpen(true)}
              type="button"
              aria-label="Search gifts"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <Search className="h-[19px] w-[19px]" strokeWidth={1.75} />
            </button>

            <div className="relative">
              <button
                onClick={() => (user ? setUserOpen((v) => !v) : navigate('/login'))}
                type="button"
                aria-label="Customer account"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <User className="h-[19px] w-[19px]" strokeWidth={1.75} />
              </button>

              <AnimatePresence>
                {user && userOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-full mt-2 w-56 rounded-md border border-light-outline-variant bg-light-surface-container-lowest shadow-elevated p-2 z-50"
                  >
                    <div className="px-3 py-2 border-b border-light-outline-variant mb-1">
                      <p className="font-title text-title-sm text-light-on-surface truncate">
                        {user.name}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      to="/account"
                      className="flex items-center gap-2.5 rounded px-3 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container transition-colors"
                    >
                      <User className="h-4 w-4 text-light-secondary" /> My Account
                    </Link>
                    <Link
                      to="/account?tab=orders"
                      className="flex items-center gap-2.5 rounded px-3 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container transition-colors"
                    >
                      <Package className="h-4 w-4 text-light-secondary" /> My Orders
                    </Link>
                    <Link
                      to="/track-order"
                      className="flex items-center gap-2.5 rounded px-3 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container transition-colors"
                    >
                      <Search className="h-4 w-4 text-light-secondary" /> Track Order
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 rounded px-3 py-2 font-label text-label-md text-light-on-primary-container bg-light-primary-container hover:opacity-90 transition mt-1"
                      >
                        <ShieldCheck className="h-4 w-4 text-light-primary" /> Admin Studio
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 rounded px-3 py-2 font-body text-body-md text-light-error hover:bg-light-error-container/50 transition mt-1"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/account?tab=wishlist"
              aria-label={`Wishlist (${wishlistIds.length} items)`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <Heart className="h-[19px] w-[19px]" strokeWidth={1.75} />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-secondary text-light-on-secondary font-label text-[10px] tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setIsCartOpen(true)}
              type="button"
              aria-label={`Shopping bag (${cart?.itemCount || 0} items)`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.75} />
              <span className="absolute top-1 right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-primary text-light-on-primary font-label text-[10px] tabular-nums">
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
              className="fixed inset-0 z-50 bg-light-inverse-surface/55 backdrop-blur-sm xl:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-[85%] max-w-sm bg-light-surface-bright border-r border-light-outline-variant shadow-elevated flex flex-col xl:hidden overflow-y-auto"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-light-outline-variant">
                <BrandLogo size="sm" />
                <button
                  onClick={() => setMobileOpen(false)}
                  className="w-9 h-9 rounded-full inline-flex items-center justify-center hover:bg-light-surface-container"
                  aria-label="Close menu"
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
                      className="block rounded px-3 py-2.5 font-body text-body-lg text-light-on-surface hover:bg-light-surface-container hover:text-light-primary"
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link
                    to="/gallery"
                    className="block rounded px-3 py-2.5 font-body text-body-lg text-light-on-surface hover:bg-light-surface-container"
                  >
                    Gallery
                  </Link>
                  <Link
                    to="/blog"
                    className="block rounded px-3 py-2.5 font-body text-body-lg text-light-on-surface hover:bg-light-surface-container"
                  >
                    Journal
                  </Link>
                  <Link
                    to="/track-order"
                    className="block rounded px-3 py-2.5 font-body text-body-lg text-light-on-surface hover:bg-light-surface-container"
                  >
                    Track Order
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="block rounded px-3 py-2.5 font-label text-label-lg bg-light-primary-container text-light-on-primary-container mt-2"
                    >
                      Admin Studio
                    </Link>
                  )}
                </div>

                <div className="border-t border-light-outline-variant pt-4">
                  <p className="font-label text-label-sm uppercase tracking-widest text-light-secondary px-3 mb-2">
                    Shop by Category
                  </p>
                  <div className="space-y-1">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id}
                        to={`/shop?category=${cat.slug}`}
                        className="flex items-center justify-between rounded px-3 py-2 font-body text-body-md text-light-on-surface hover:bg-light-surface-container"
                      >
                        <span>{cat.name}</span>
                        <span className="text-body-sm text-light-on-surface-variant tabular-nums">
                          {cat.productCount || 0}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-5 border-t border-light-outline-variant bg-light-surface-container-low">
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
