import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useAuth, useStore, useToast } from '../context/AppContext';
import BrandLogo from '../components/BrandLogo';

export default function AuthPage({ defaultMode = 'login' }) {
  const [mode, setMode] = useState(defaultMode);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login, register, loginWithGoogle, user } = useAuth();
  const { settings } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);

  useEffect(() => {
    if (user) navigate(user.role === 'admin' ? '/admin' : '/account');
  }, [user, navigate]);

  useEffect(() => {
    const clientId =
      import.meta.env.VITE_GOOGLE_CLIENT_ID || settings?.authConfig?.googleClientId || '';
    if (!clientId || clientId.startsWith('your_google_') || !window.google?.accounts?.id || !googleBtnRef.current) {
      return;
    }
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        try {
          const logged = await loginWithGoogle(response.credential);
          showToast(`Welcome, ${logged.name}!`);
          navigate(logged.role === 'admin' ? '/admin' : '/account');
        } catch (err) {
          showToast(err.userMessage || 'Google Sign-In failed', 'error');
        }
      },
    });
    window.google.accounts.id.renderButton(googleBtnRef.current, {
      theme: 'outline',
      size: 'large',
      width: 340,
      shape: 'pill',
    });
  }, [settings, loginWithGoogle, showToast, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const logged =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form);
      showToast(`Welcome${mode === 'register' ? ' to Arihant' : ' back'}, ${logged.name}!`);
      navigate(logged.role === 'admin' ? '/admin' : '/account');
    } catch (err) {
      showToast(err.userMessage || 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] grid grid-cols-1 lg:grid-cols-12">
      {/* Left editorial panel */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-emeraldDeep text-ivory overflow-hidden flex-col justify-between p-12">
        <img
          src="/images/hero-main.jpg"
          alt="Arihant Luxury Gifting"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative z-10">
          <BrandLogo variant="light" size="lg" />
        </div>
        <div className="relative z-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-goldLight">
            <Sparkles className="h-3.5 w-3.5" /> Member Privileges
          </span>
          <h2 className="font-serif text-4xl font-semibold leading-tight">
            Thoughtful Gifting, Effortlessly Saved.
          </h2>
          <p className="text-sm text-ivory/80 leading-relaxed">
            Save recipient addresses, track personalized orders, revisit your wishlist, and access exclusive festive releases.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-7">
          <div>
            <h1 className="font-serif text-4xl font-semibold text-emeraldDeep">
              {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
            </h1>
            <p className="text-sm text-muted mt-1.5">
              {mode === 'login'
                ? 'Sign in to manage orders, wishlists, and saved addresses.'
                : 'Join Arihant for seamless personalized gifting.'}
            </p>
          </div>

          <div className="grid grid-cols-2 rounded-full bg-cream p-1 border border-sand">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-full py-2 text-xs font-semibold transition ${
                mode === 'login' ? 'bg-emeraldDark text-ivory shadow-sm' : 'text-muted'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`rounded-full py-2 text-xs font-semibold transition ${
                mode === 'register' ? 'bg-emeraldDark text-ivory shadow-sm' : 'text-muted'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Full Name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="input-field"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Phone Number</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    className="input-field"
                    placeholder="+91 98XXXXXXXX"
                  />
                </div>
              </>
            )}
            <div>
              <label className="block text-xs font-semibold mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                className="input-field"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                className="input-field"
                placeholder="Minimum 6 characters"
              />
            </div>

            <button disabled={loading} className="btn-primary w-full py-3.5">
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Arihant Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Google Sign-In mount point */}
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-xs text-muted">
              <div className="h-px flex-1 bg-sand" />
              <span>or</span>
              <div className="h-px flex-1 bg-sand" />
            </div>
            <div ref={googleBtnRef} className="flex justify-center min-h-[42px]" />
            <p className="text-[11px] text-center text-muted">
              Continue as a guest anytime —{' '}
              <Link to="/shop" className="text-goldDark font-semibold hover:underline">
                browse gifts without signing in
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
