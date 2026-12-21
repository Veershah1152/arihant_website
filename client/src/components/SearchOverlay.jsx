import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import api, { formatINR } from '../lib/api';
import { useStore } from '../context/AppContext';
import SafeImage from './SafeImage';

export default function SearchOverlay() {
  const { isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/products', { params: { search: query.trim(), limit: 6 } });
        setResults(data.products || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsSearchOpen(false);
    navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
  };

  const quickTerms = ['Diwali', 'Monogram', 'Corporate', 'Wedding', 'Birthday', 'Leather', 'Hamper'];

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="no-print fixed inset-0 z-[70] bg-emeraldDeep/65 backdrop-blur-md flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={() => setIsSearchOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl border border-sand bg-ivory shadow-2xl overflow-hidden"
          >
            <form onSubmit={handleSubmit} className="flex items-center gap-3 px-5 py-4 border-b border-sand bg-white">
              <Search className="h-5 w-5 text-goldDark shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search birthday gifts, brass hampers, monogram journals..."
                className="flex-1 bg-transparent text-base text-ink placeholder:text-muted/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="rounded-full p-1.5 text-muted hover:bg-cream"
              >
                <X className="h-5 w-5" />
              </button>
            </form>

            <div className="p-5 max-h-[60vh] overflow-y-auto">
              {!query.trim() ? (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-goldDark mb-3 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" /> Popular Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {quickTerms.map((term) => (
                      <button
                        key={term}
                        onClick={() => setQuery(term)}
                        className="rounded-full border border-sand bg-white px-4 py-1.5 text-xs font-medium text-emeraldDark hover:border-gold hover:bg-gold/10 transition"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : loading ? (
                <p className="text-sm text-muted text-center py-8">Searching Arihant collections...</p>
              ) : results.length === 0 ? (
                <p className="text-sm text-muted text-center py-8">
                  No gifts matched “{query}”. Try searching for hampers, brass, or corporate.
                </p>
              ) : (
                <div className="space-y-2">
                  {results.map((product) => (
                    <Link
                      key={product._id}
                      to={`/product/${product.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="flex items-center gap-4 rounded-2xl p-2.5 hover:bg-white transition border border-transparent hover:border-sand"
                    >
                      <SafeImage
                        src={product.images?.[0]?.url}
                        alt={product.name}
                        className="h-14 w-14 rounded-xl object-cover bg-cream shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-emeraldDeep truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-muted truncate">{product.category?.name}</p>
                      </div>
                      <span className="text-sm font-bold text-emeraldDeep shrink-0">
                        {formatINR(product.price)}
                      </span>
                    </Link>
                  ))}
                  <button
                    onClick={handleSubmit}
                    className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emeraldDark py-2.5 text-xs font-semibold text-ivory hover:bg-emeraldSoft transition"
                  >
                    See all results for “{query}” <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
