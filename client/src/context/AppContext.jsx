import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../lib/api';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="no-print fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 rounded-md border px-gutter-lg py-gutter-md font-body text-body-md shadow-lg transition-all ${
              toast.type === 'error'
                ? 'border-light-error bg-light-error-container text-light-on-error-container'
                : toast.type === 'info'
                ? 'border-light-outline-variant bg-light-secondary-container text-light-on-secondary-container'
                : 'border-light-outline-variant bg-light-inverse-surface text-light-inverse-on-surface'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full shrink-0 ${
                toast.type === 'error'
                  ? 'bg-light-error'
                  : toast.type === 'info'
                  ? 'bg-light-secondary'
                  : 'bg-accent'
              }`}
            />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);

// Auth Context
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('arihant_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem('arihant_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const syncGuestWishlist = async () => {
    try {
      const localIds = JSON.parse(localStorage.getItem('arihant_wishlist') || '[]');
      if (localIds.length > 0) {
        await api.post('/wishlist/sync', { productIds: localIds });
        localStorage.removeItem('arihant_wishlist');
      }
    } catch {
      // silent
    }
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('arihant_token', data.token);
    await syncGuestWishlist();
    setUser(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('arihant_token', data.token);
    await syncGuestWishlist();
    setUser(data.user);
    return data.user;
  };

  const loginWithGoogle = async (credential) => {
    const { data } = await api.post('/auth/google', { credential });
    localStorage.setItem('arihant_token', data.token);
    await syncGuestWishlist();
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('arihant_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        isAdmin: user?.role === 'admin',
        login,
        register,
        loginWithGoogle,
        logout,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

// Store Context (Cart, Wishlist, Categories, Settings, Cart Drawer)
const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [settings, setSettings] = useState(null);
  const [categories, setCategories] = useState([]);
  const [cart, setCart] = useState({ items: [], itemCount: 0, subtotal: 0 });
  const [wishlistIds, setWishlistIds] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const fetchStoreMeta = useCallback(async () => {
    try {
      const [settingsRes, catRes] = await Promise.all([
        api.get('/settings'),
        api.get('/categories'),
      ]);
      setSettings(settingsRes.data.settings);
      setCategories(catRes.data.categories || []);
    } catch {
      // Backend might be starting
    }
  }, []);

  const fetchCart = useCallback(async () => {
    try {
      const { data } = await api.get('/cart');
      setCart(data.cart || { items: [], itemCount: 0, subtotal: 0 });
    } catch {
      // silent
    }
  }, []);

  const fetchWishlist = useCallback(async () => {
    if (user) {
      try {
        const { data } = await api.get('/wishlist');
        setWishlistIds((data.wishlist || []).map((p) => p._id));
      } catch {
        setWishlistIds([]);
      }
    } else {
      try {
        const saved = JSON.parse(localStorage.getItem('arihant_wishlist') || '[]');
        setWishlistIds(saved);
      } catch {
        setWishlistIds([]);
      }
    }
  }, [user]);

  useEffect(() => {
    fetchStoreMeta();
  }, [fetchStoreMeta]);

  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [user, fetchCart, fetchWishlist]);

  const addToCart = async (payload, openDrawer = true) => {
    const { data } = await api.post('/cart/items', payload);
    setCart(data.cart);
    showToast('Added to your Arihant gift bag');
    if (openDrawer) setIsCartOpen(true);
    return data.cart;
  };

  const updateCartItemQty = async (itemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/items/${itemId}`, { quantity });
      setCart(data.cart);
    } catch (err) {
      showToast(err.userMessage || 'Could not update quantity', 'error');
    }
  };

  const removeCartItem = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/items/${itemId}`);
      setCart(data.cart);
      showToast('Removed from gift bag', 'info');
    } catch (err) {
      showToast(err.userMessage || 'Could not remove item', 'error');
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart');
      setCart({ items: [], itemCount: 0, subtotal: 0 });
    } catch {
      // silent
    }
  };

  const toggleWishlist = async (productId) => {
    if (user) {
      try {
        const { data } = await api.post('/wishlist/toggle', { productId });
        setWishlistIds(data.wishlistIds);
        showToast(data.wishlisted ? 'Saved to your wishlist' : 'Removed from wishlist', 'info');
      } catch (err) {
        showToast(err.userMessage || 'Could not update wishlist', 'error');
      }
    } else {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        localStorage.setItem('arihant_wishlist', JSON.stringify(next));
        showToast(!exists ? 'Saved to your wishlist' : 'Removed from wishlist', 'info');
        return next;
      });
    }
  };

  return (
    <StoreContext.Provider
      value={{
        settings,
        categories,
        cart,
        wishlistIds,
        isCartOpen,
        setIsCartOpen,
        isSearchOpen,
        setIsSearchOpen,
        addToCart,
        updateCartItemQty,
        removeCartItem,
        clearCart,
        fetchCart,
        fetchStoreMeta,
        toggleWishlist,
        isWishlisted: (id) => wishlistIds.includes(id),
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
