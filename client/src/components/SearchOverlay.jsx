import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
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
      setTimeout(() => inputRef.current?.focus(), 60);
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
    }, 240);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsSearchOpen(false);
    navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
  };

  const quickTerms = ['Birthday', 'Anniversary', 'Monogram', 'Diwali', 'Corporate', 'Hamper', 'Brass'];

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="no-print fixed inset-0 z-[70] bg-light-inverse-surface/60 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={() => setIsSearchOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-md border border-light-outline-variant bg-light-surface-bright shadow-elevated overflow-hidden"
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 px-5 py-4 border-b border-light-outline-variant"
            >
              <Search className="h-5 w-5 text-light-primary shrink-0" strokeWidth={1.75} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search birthday gifts, brass hampers, monogram journals..."
                className="flex-1 bg-transparent font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
                aria-label="Close search"
              >
                <X className="h-5 w-5" />
              </button>
            </form>

            <div className="p-5 max-h-[60vh] overflow-y-auto bg-light-surface">
              {!query.trim() ? (
                <div>
                  <p className="font-label text-label-sm uppercase tracking-widest text-light-secondary mb-3">
                    Popular Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {quickTerms.map((term) => (
                      <button
                        key={term}
                        onClick={() => setQuery(term)}
                        className="rounded border border-light-outline-variant bg-light-surface-bright px-3.5 py-1.5 font-body text-body-sm text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : loading ? (
                <p className="font-body text-body-md text-light-on-surface-variant text-center py-8">
                  Searching Arihant collections...
                </p>
              ) : results.length === 0 ? (
                <p className="font-body text-body-md text-light-on-surface-variant text-center py-8">
                  No gifts matched “{query}”. Try searching for hampers, brass, or corporate.
                </p>
              ) : (
                <div className="space-y-2">
                  {results.map((product) => (
                    <Link
                      key={product._id}
                      to={`/product/${product.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="flex items-center gap-4 rounded border border-transparent hover:border-light-outline-variant hover:bg-light-surface-bright p-2.5 transition-colors"
                    >
                      <SafeImage
                        src={product.images?.[0]?.url}
                        alt={product.name}
                        className="h-14 w-14 rounded object-cover bg-light-surface-container shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-title text-title-sm text-light-on-surface truncate">
                          {product.name}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {product.category?.name}
                        </p>
                      </div>
                      <span className="font-title text-title-sm text-light-primary tabular-nums shrink-0">
                        {formatINR(product.price)}
                      </span>
                    </Link>
                  ))}
                  <button
                    onClick={handleSubmit}
                    className="btn-primary w-full mt-2 py-2.5"
                  >
                    <span>See all results for “{query}”</span>
                    <ArrowRight className="h-4 w-4" />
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
