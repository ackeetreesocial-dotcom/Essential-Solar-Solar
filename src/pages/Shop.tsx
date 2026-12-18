import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useStoreSettings } from '../context/StoreSettingsContext';
import { COLLECTIONS } from '../data';
import ProductCard from '../components/ProductCard';
import { Search, SlidersHorizontal, ChevronDown, LayoutGrid, List, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { db } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { matchProductToRules } from '../lib/collections';
import SEO from '../components/SEO';

export default function Shop() {
  const { products } = useProducts();
  const { inventoryManagementEnabled } = useStoreSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (val) {
      searchParams.set('q', val);
    } else {
      searchParams.delete('q');
    }
    setSearchParams(searchParams, { replace: true });
  };

  const [collections, setCollections] = useState<any[]>([]);
  const [collectionProducts, setCollectionProducts] = useState<any[]>([]);

  useEffect(() => {
    const unsubColl = onSnapshot(
      collection(db, 'collections'),
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((d) => {
          list.push({ id: d.id, ...d.data() });
        });
        setCollections(list.length > 0 ? list : COLLECTIONS);
      },
      (error) => {
        console.warn('Unable to fetch collections, falling back to seed data', error);
        setCollections(COLLECTIONS);
      }
    );

    const unsubLinks = onSnapshot(
      collection(db, 'collection_products'),
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((d) => {
          list.push({ id: d.id, ...d.data() });
        });
        setCollectionProducts(list);
      },
      (error) => {
        console.warn('Unable to fetch collection products mapping:', error);
      }
    );

    return () => {
      unsubColl();
      unsubLinks();
    };
  }, []);

  const activeCollection = searchParams.get('collection') || 'all';

  const filteredProducts = useMemo(() => {
    let result = products;

    if (activeCollection !== 'all') {
      const col = collections.find((c) => c.id === activeCollection);
      if (col) {
        const type = col.collection_type || col.type;
        if (type === 'automated') {
          const ruleSet =
            col.rule_set || { conditions: col.conditions || [], match: col.conditionOperator || 'all' };
          result = result.filter((p) => matchProductToRules(p, ruleSet));
        } else {
          const mappedProductIds = collectionProducts
            .filter((link: any) => link.collection_id === col.id)
            .map((link: any) => link.product_id);
          result = result.filter((p) => mappedProductIds.includes(p.id));
        }
      } else {
        result = result.filter((p) =>
          p.tags?.some((t) => t.toLowerCase() === activeCollection.toLowerCase())
        );
      }
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q)
      );
    }

    if (minPrice) {
      const min = parseFloat(minPrice);
      if (!isNaN(min)) {
        result = result.filter((p) => p.price >= min);
      }
    }

    if (maxPrice) {
      const max = parseFloat(maxPrice);
      if (!isNaN(max)) {
        result = result.filter((p) => p.price <= max);
      }
    }

    if (inventoryManagementEnabled && inStockOnly) {
      result = result.filter((p) => p.inStock);
    }

    if (sortBy === 'price-low') result = [...result].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-high') result = [...result].sort((a, b) => b.price - a.price);

    return result;
  }, [
    products,
    collections,
    collectionProducts,
    activeCollection,
    searchQuery,
    sortBy,
    minPrice,
    maxPrice,
    inStockOnly,
    inventoryManagementEnabled,
  ]);

  const handleCollectionChange = (collId: string) => {
    if (collId === 'all') {
      searchParams.delete('collection');
    } else {
      searchParams.set('collection', collId);
    }
    setSearchParams(searchParams);
  };

  return (
    <div className="min-h-screen bg-[#EAE4D9] pb-24">
      <SEO
        title="Shop Solar Equipment, Batteries & Street Lights Jamaica"
        description="Browse Essential Solar Jamaica's equipment catalogue: portable solar boxes, hybrid starter kits, LiFePO4 battery systems, and commercial solar street lights."
        canonicalPath="/shop"
      />
      {/* Editorial Charcoal Header */}
      <div className="surface-dark bg-[#232522] text-[#F7F4ED] py-14 border-b border-[#F7F4ED]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <span className="h-[1.5px] w-6 bg-[#B7A486]" aria-hidden="true" />
            <span className="text-[12px] font-medium uppercase tracking-[0.10em] text-[#D4C3A6]">
              Essential Solar Store
            </span>
          </div>
          <h1 className="font-sans font-semibold text-3xl sm:text-4xl md:text-5xl text-[#F7F4ED] tracking-[-0.02em] leading-[1.08] mb-3">
            {inventoryManagementEnabled ? 'Inventory catalogue' : 'Equipment catalogue'}
          </h1>
          <p className="text-[#F7F4ED]/80 max-w-2xl text-sm md:text-base leading-relaxed">
            {inventoryManagementEnabled
              ? 'Browse solar street lighting, energy storage systems, and hybrid solar starter kits with islandwide Jamaica delivery.'
              : 'Browse active solar street lighting, energy storage systems, and hybrid kits. Add items to your quote request or enquire directly for custom pricing.'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 space-y-6 hidden lg:block shrink-0">
            <div className="bg-[#F7F4ED] p-5 rounded-lg border border-[#D6CCB9]">
              <h2 className="font-sans text-[12px] font-medium text-[#6B502B] uppercase tracking-[0.10em] mb-4 pb-2.5 border-b border-[#D6CCB9]">
                Collections
              </h2>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleCollectionChange('all')}
                  className={cn(
                    'w-full text-left px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer',
                    activeCollection === 'all'
                      ? 'bg-[#232522] text-[#F7F4ED]'
                      : 'text-[#54524C] hover:bg-[#EAE4D9] hover:text-[#232522]'
                  )}
                >
                  All Products
                </button>
                {collections.map((col) => (
                  <button
                    type="button"
                    key={col.id}
                    onClick={() => handleCollectionChange(col.id)}
                    className={cn(
                      'w-full text-left px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer',
                      activeCollection === col.id
                        ? 'bg-[#232522] text-[#F7F4ED]'
                        : 'text-[#54524C] hover:bg-[#EAE4D9] hover:text-[#232522]'
                    )}
                  >
                    {col.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#F7F4ED] p-5 rounded-lg border border-[#D6CCB9]">
              <h2 className="font-sans text-[12px] font-medium text-[#6B502B] uppercase tracking-[0.10em] mb-4 pb-2.5 border-b border-[#D6CCB9]">
                Price Range
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label htmlFor="min-price" className="text-[11px] font-semibold text-[#54524C] block">
                    Min (J$)
                  </label>
                  <input
                    id="min-price"
                    type="number"
                    placeholder="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    className="w-full bg-white border border-[#C8BFA8] rounded-md py-2 px-3 text-sm text-[#232522] placeholder:text-[#54524C]/60 focus:border-[#232522] focus:ring-2 focus:ring-[#232522]/15 outline-none tabular-nums transition-colors"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="max-price" className="text-[11px] font-semibold text-[#54524C] block">
                    Max (J$)
                  </label>
                  <input
                    id="max-price"
                    type="number"
                    placeholder="1500000"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full bg-white border border-[#C8BFA8] rounded-md py-2 px-3 text-sm text-[#232522] placeholder:text-[#54524C]/60 focus:border-[#232522] focus:ring-2 focus:ring-[#232522]/15 outline-none tabular-nums transition-colors"
                  />
                </div>
              </div>
            </div>

            {inventoryManagementEnabled && (
              <div className="bg-[#F7F4ED] p-5 rounded-lg border border-[#D6CCB9]">
                <h2 className="font-sans text-[12px] font-medium text-[#6B502B] uppercase tracking-[0.10em] mb-4 pb-2.5 border-b border-[#D6CCB9]">
                  Availability
                </h2>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 accent-[#232522] cursor-pointer"
                  />
                  <span className="text-sm font-medium text-[#232522]">In stock only</span>
                </label>
              </div>
            )}
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {!inventoryManagementEnabled && (
              <div className="mb-5 p-4 rounded-lg bg-[#F7F4ED] border border-[#D6CCB9] flex items-start gap-3 text-xs sm:text-sm text-[#54524C]">
                <Info size={18} className="text-[#785B32] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#232522]">Enquiry &amp; Quotation Mode:</span>{' '}
                  Send a direct enquiry on any product or add items to your quotation basket to
                  submit a formal quote request.
                </div>
              </div>
            )}

            {/* Search and Sort Toolbar */}
            <div className="bg-[#F7F4ED] p-3.5 rounded-lg border border-[#D6CCB9] mb-7 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
              <div className="relative flex-1 group">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#54524C] group-focus-within:text-[#232522] transition-colors"
                  size={18}
                />
                <input
                  type="text"
                  aria-label="Search products"
                  placeholder="Search by name, SKU, or keyword..."
                  className="w-full bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md py-2.5 pl-10 pr-4 text-sm text-[#232522] placeholder:text-[#54524C]/65 outline-none focus:bg-[#F7F4ED] focus:border-[#232522] transition-colors"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2.5">
                <div className="relative flex-1 md:flex-initial">
                  <ChevronDown
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#54524C] pointer-events-none"
                    size={16}
                  />
                  <select
                    aria-label="Sort products"
                    className="w-full appearance-none bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md py-2.5 pl-3.5 pr-10 outline-none text-sm font-medium text-[#232522] focus:bg-[#F7F4ED] focus:border-[#232522] transition-colors cursor-pointer"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="newest">Sort: Newest First</option>
                    <option value="price-low">Sort: Price Low to High</option>
                    <option value="price-high">Sort: Price High to Low</option>
                    <option value="popular">Sort: Most Popular</option>
                  </select>
                </div>

                <div className="hidden sm:flex bg-[#EAE4D9]/65 border border-[#D6CCB9] p-1 rounded-md">
                  <button
                    type="button"
                    aria-label="Grid view"
                    onClick={() => setViewMode('grid')}
                    className={cn(
                      'p-1.5 rounded transition-colors cursor-pointer',
                      viewMode === 'grid' ? 'bg-[#232522] text-[#F7F4ED]' : 'text-[#54524C] hover:text-[#232522]'
                    )}
                  >
                    <LayoutGrid size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="List view"
                    onClick={() => setViewMode('list')}
                    className={cn(
                      'p-1.5 rounded transition-colors cursor-pointer',
                      viewMode === 'list' ? 'bg-[#232522] text-[#F7F4ED]' : 'text-[#54524C] hover:text-[#232522]'
                    )}
                  >
                    <List size={18} />
                  </button>
                </div>

                <button
                  type="button"
                  aria-label="Toggle product filters"
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-[#232522] text-[#F7F4ED] rounded-md cursor-pointer"
                >
                  <SlidersHorizontal size={18} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Mobile Filters Overlay */}
            <AnimatePresence>
              {isFilterOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="lg:hidden bg-[#F7F4ED] p-6 rounded-lg border border-[#D6CCB9] mb-7 grid grid-cols-1 sm:grid-cols-2 gap-6"
                >
                  <div>
                    <h2 className="font-sans font-semibold text-[#232522] text-sm mb-3">Collection</h2>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleCollectionChange('all')}
                        className={cn(
                          'px-3.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer',
                          activeCollection === 'all'
                            ? 'bg-[#232522] border-[#232522] text-[#F7F4ED]'
                            : 'border-[#D6CCB9] bg-[#EAE4D9] text-[#232522]'
                        )}
                      >
                        All Products
                      </button>
                      {collections.map((col) => (
                        <button
                          type="button"
                          key={col.id}
                          onClick={() => handleCollectionChange(col.id)}
                          className={cn(
                            'px-3.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer',
                            activeCollection === col.id
                              ? 'bg-[#232522] border-[#232522] text-[#F7F4ED]'
                              : 'border-[#D6CCB9] bg-[#EAE4D9] text-[#232522]'
                          )}
                        >
                          {col.title}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h2 className="font-sans font-semibold text-[#232522] text-sm mb-3">Price Range</h2>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <input
                        type="number"
                        placeholder="Min Price"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        className="w-full bg-white border border-[#C8BFA8] rounded-md py-2 px-3 text-sm text-[#232522] placeholder:text-[#54524C]/60 focus:border-[#232522] outline-none tabular-nums"
                      />
                      <input
                        type="number"
                        placeholder="Max Price"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="w-full bg-white border border-[#C8BFA8] rounded-md py-2 px-3 text-sm text-[#232522] placeholder:text-[#54524C]/60 focus:border-[#232522] outline-none tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsFilterOpen(false)}
                      className="es-btn-primary w-full py-2.5 rounded-md text-sm cursor-pointer"
                    >
                      Apply Filters
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Product Grid */}
            {filteredProducts.length > 0 ? (
              <div
                className={cn(
                  'grid gap-6',
                  viewMode === 'list'
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                )}
              >
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-24 bg-[#F7F4ED] rounded-lg border border-dashed border-[#D6CCB9]">
                <Search size={40} className="text-[#B7A486] mx-auto mb-4" />
                <h2 className="font-sans font-semibold text-xl text-[#232522] mb-1">
                  No matching products found
                </h2>
                <p className="text-[#54524C] text-sm mb-6">
                  Try adjusting your filters or search terms.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    handleCollectionChange('all');
                    setMinPrice('');
                    setMaxPrice('');
                    setInStockOnly(false);
                  }}
                  className="es-btn-primary px-6 py-3 rounded-md text-sm mx-auto cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
