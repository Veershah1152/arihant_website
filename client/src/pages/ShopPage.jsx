import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import api from '../lib/api';
import { useStore } from '../context/AppContext';
import ProductCard from '../components/ProductCard';

export default function ShopPage() {
  const { categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const category = searchParams.get('category') || 'all';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'featured';
  const customizable = searchParams.get('customizable') === 'true';
  const inStock = searchParams.get('inStock') === 'true';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const page = Number(searchParams.get('page') || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [priceDraft, setPriceDraft] = useState({ min: minPrice, max: maxPrice });

  useEffect(() => setSearchInput(search), [search]);

  const updateParam = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([k, v]) => {
        if (v === '' || v === null || v === undefined || v === false || v === 'all') {
          next.delete(k);
        } else {
          next.set(k, String(v));
        }
      });
      if (!('page' in updates)) next.set('page', '1');
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = {
          page,
          limit: 12,
          sort,
        };
        if (category !== 'all') params.category = category;
        if (search) params.search = search;
        if (customizable) params.customizable = 'true';
        if (inStock) params.inStock = 'true';
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;

        const { data } = await api.get('/products', { params });
        setProducts(data.products || []);
        setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [category, search, sort, customizable, inStock, minPrice, maxPrice, page]);

  const activeCategoryDoc = categories.find((c) => c.slug === category);

  const clearAll = () => {
    setSearchInput('');
    setPriceDraft({ min: '', max: '' });
    setSearchParams({});
  };

  const hasFilters = category !== 'all' || search || customizable || inStock || minPrice || maxPrice;

  const filterSidebar = (
    <div className="space-y-7">
      {/* Categories */}
      <div>
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-goldDark mb-3">
          Categories
        </h4>
        <div className="space-y-1">
          <button
            onClick={() => updateParam({ category: 'all' })}
            className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
              category === 'all'
                ? 'bg-emeraldDark text-ivory font-semibold'
                : 'text-ink/80 hover:bg-cream'
            }`}
          >
            <span>All Gifts</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => updateParam({ category: cat.slug })}
              className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                category === cat.slug
                  ? 'bg-emeraldDark text-ivory font-semibold'
                  : 'text-ink/80 hover:bg-cream'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span
                className={`text-xs ${category === cat.slug ? 'text-goldLight' : 'text-muted'}`}
              >
                {cat.productCount || 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-sand pt-6">
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-goldDark mb-3">
          Price Range (₹)
        </h4>
        <div className="grid grid-cols-2 gap-2 mb-3">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={priceDraft.min}
            onChange={(e) => setPriceDraft((p) => ({ ...p, min: e.target.value }))}
            className="input-field py-2 text-xs"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={priceDraft.max}
            onChange={(e) => setPriceDraft((p) => ({ ...p, max: e.target.value }))}
            className="input-field py-2 text-xs"
          />
        </div>
        <button
          onClick={() => updateParam({ minPrice: priceDraft.min, maxPrice: priceDraft.max })}
          className="w-full rounded-xl border border-emeraldDark/25 py-2 text-xs font-semibold text-emeraldDark hover:bg-emeraldDark hover:text-ivory transition"
        >
          Apply Price
        </button>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {[
            { label: 'Under ₹2,000', min: '', max: '2000' },
            { label: '₹2k – ₹4k', min: '2000', max: '4000' },
            { label: '₹4,000+', min: '4000', max: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                setPriceDraft({ min: preset.min, max: preset.max });
                updateParam({ minPrice: preset.min, maxPrice: preset.max });
              }}
              className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-medium text-emeraldDark hover:bg-gold/20 transition"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Preferences */}
      <div className="border-t border-sand pt-6 space-y-3">
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-goldDark">
          Gift Options
        </h4>
        <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={customizable}
            onChange={(e) => updateParam({ customizable: e.target.checked })}
            className="h-4 w-4 rounded border-sand text-emeraldDark focus:ring-gold"
          />
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-goldDark" /> Personalizable Only
          </span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-ink cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateParam({ inStock: e.target.checked })}
            className="h-4 w-4 rounded border-sand text-emeraldDark focus:ring-gold"
          />
          <span>Ready to Ship (In Stock)</span>
        </label>
      </div>

      {hasFilters && (
        <button
          onClick={clearAll}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-50 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
        >
          <X className="h-3.5 w-3.5" /> Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="section-container py-10 sm:py-14">
      {/* Header */}
      <div className="rounded-3xl bg-emeraldDeep text-ivory p-8 sm:p-12 mb-10 border border-gold/20 relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-goldLight mb-3">
            Arihant Curated Catalogue
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold">
            {activeCategoryDoc ? activeCategoryDoc.name : 'All Gifting Collections'}
          </h1>
          <p className="text-sm sm:text-base text-ivory/80 mt-2.5 leading-relaxed">
            {activeCategoryDoc?.description ||
              'Explore luxury hampers, bespoke keepsakes, personalized desk kits, and heirloom festive editions crafted for every celebration.'}
          </p>
        </div>
        <div className="absolute -right-12 -bottom-12 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParam({ search: searchInput.trim() });
          }}
          className="relative flex-1 max-w-md"
        >
          <Search className="h-4 w-4 text-muted absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search gifts by name, occasion, or craft..."
            className="input-field pl-11 pr-10"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                updateParam({ search: '' });
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 rounded-full border border-sand bg-white px-4 py-2.5 text-xs font-semibold text-emeraldDark"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>

          <span className="text-xs text-muted font-medium">
            {pagination.total} gift{pagination.total === 1 ? '' : 's'}
          </span>

          <select
            value={sort}
            onChange={(e) => updateParam({ sort: e.target.value })}
            className="rounded-full border border-sand bg-white px-4 py-2.5 text-xs font-semibold text-emeraldDark focus:border-gold focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="bestseller">Bestsellers</option>
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 card-luxury p-6 bg-white">{filterSidebar}</div>
        </aside>

        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="card-luxury overflow-hidden animate-pulse">
                  <div className="aspect-square bg-cream" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-20 bg-cream rounded" />
                    <div className="h-5 w-3/4 bg-cream rounded" />
                    <div className="h-4 w-1/2 bg-cream rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="card-luxury bg-white p-14 text-center">
              <h3 className="font-serif text-3xl font-semibold text-emeraldDeep mb-2">
                No matching gifts found
              </h3>
              <p className="text-sm text-muted mb-6">
                Try adjusting your price range, category, or search keywords.
              </p>
              <button onClick={clearAll} className="btn-primary">
                View All Gifts
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product, idx) => (
                  <ProductCard key={product._id} product={product} index={idx} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => updateParam({ page: page - 1 })}
                    className="h-10 w-10 rounded-full border border-sand bg-white flex items-center justify-center disabled:opacity-40 hover:border-gold transition"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {[...Array(pagination.totalPages)].map((_, idx) => {
                    const p = idx + 1;
                    return (
                      <button
                        key={p}
                        onClick={() => updateParam({ page: p })}
                        className={`h-10 w-10 rounded-full text-sm font-semibold transition ${
                          p === page
                            ? 'bg-emeraldDark text-ivory shadow-soft'
                            : 'border border-sand bg-white text-ink hover:border-gold'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                  <button
                    disabled={page >= pagination.totalPages}
                    onClick={() => updateParam({ page: page + 1 })}
                    className="h-10 w-10 rounded-full border border-sand bg-white flex items-center justify-center disabled:opacity-40 hover:border-gold transition"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-emeraldDeep/55 backdrop-blur-sm lg:hidden flex justify-end">
          <div className="w-[85%] max-w-sm bg-ivory h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-6 pb-3 border-b border-sand">
              <h3 className="font-serif text-2xl font-semibold text-emeraldDeep">Filter Gifts</h3>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-full p-2 hover:bg-cream"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterSidebar}
          </div>
        </div>
      )}
    </div>
  );
}
