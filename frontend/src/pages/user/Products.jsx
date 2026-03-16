import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../utils/api';
import ProductCard from '../../components/user/ProductCard';
import { FiFilter, FiX, FiChevronDown } from 'react-icons/fi';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page')) || 1;
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12, sort });
      if (keyword) params.set('keyword', keyword);
      if (category) params.set('category', category);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);

      // Fetch products and categories separately so one failing doesn't break both
      const prodRes = await api.get(`/products?${params}`);
      setProducts(Array.isArray(prodRes.data?.products) ? prodRes.data.products : []);
      setTotal(prodRes.data?.total || 0);
      setPages(prodRes.data?.pages || 1);

      try {
        const catRes = await api.get('/products/categories');
        setCategories(Array.isArray(catRes.data?.categories) ? catRes.data.categories : []);
      } catch (catErr) {
        console.error('Categories failed:', catErr);
        setCategories([]);
      }

    } catch (err) {
      console.error('Products failed:', err);
      setProducts([]);
      setTotal(0);
      setPages(1);
    } finally {
      setLoading(false);
    }
  };
  
    fetchData();
  }, [keyword, category, sort, page, minPrice, maxPrice]);

  const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams);
    if (value) p.set(key, value); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            {keyword ? `Results for "${keyword}"` : category || 'All Products'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">{total} products found</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 border border-slate-200 rounded-xl px-4 py-2 text-sm hover:bg-slate-50">
            <FiFilter className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      {/* Active Filters */}
      {(keyword || category || minPrice || maxPrice) && (
        <div className="flex flex-wrap gap-2 mb-4">
          {keyword && <span className="badge bg-orange-100 text-orange-700 gap-1">{keyword} <button onClick={() => updateParam('keyword', '')}><FiX className="w-3 h-3" /></button></span>}
          {category && <span className="badge bg-blue-100 text-blue-700 gap-1">{category} <button onClick={() => updateParam('category', '')}><FiX className="w-3 h-3" /></button></span>}
          {(minPrice || maxPrice) && <span className="badge bg-green-100 text-green-700 gap-1">₹{minPrice||0} - ₹{maxPrice||'∞'} <button onClick={() => { updateParam('minPrice', ''); updateParam('maxPrice', ''); }}><FiX className="w-3 h-3" /></button></span>}
        </div>
      )}

      <div className="flex gap-8">
        {/* Sidebar Filters */}
        {showFilters && (
          <aside className="w-64 shrink-0 animate-slide-up">
            <div className="card p-5 sticky top-20">
              <h3 className="font-bold text-slate-900 mb-4">Filters</h3>

              <div className="mb-6">
                <h4 className="font-semibold text-slate-700 mb-3 text-sm">Categories</h4>
                <div className="space-y-2">
                  <button onClick={() => updateParam('category', '')} className={`block w-full text-left px-3 py-2 rounded-lg text-sm ${!category ? 'bg-orange-50 text-orange-600 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}>All Categories</button>
                  {categories.map(c => (
                    <button key={c} onClick={() => updateParam('category', c)} className={`block w-full text-left px-3 py-2 rounded-lg text-sm ${category === c ? 'bg-orange-50 text-orange-600 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}>{c}</button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-700 mb-3 text-sm">Price Range</h4>
                <div className="flex gap-2">
                  <input type="number" placeholder="Min" value={minPrice} onChange={(e) => updateParam('minPrice', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                  <input type="number" placeholder="Max" value={maxPrice} onChange={(e) => updateParam('maxPrice', e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Products Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(12)].map((_, i) => <div key={i} className="h-72 bg-slate-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
              {/* Pagination */}
              {pages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {[...Array(pages)].map((_, i) => (
                    <button key={i} onClick={() => updateParam('page', i + 1)} className={`w-10 h-10 rounded-xl text-sm font-semibold ${page === i + 1 ? 'bg-orange-500 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>{i + 1}</button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-24">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">No products found</h3>
              <p className="text-slate-500">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
