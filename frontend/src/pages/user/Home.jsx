import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import ProductCard from '../../components/user/ProductCard';
import { FiArrowRight, FiTruck, FiShield, FiRefreshCw, FiHeadphones } from 'react-icons/fi';

const CATEGORIES = [
  { name: 'Electronics', emoji: '💻', color: 'bg-blue-100 text-blue-600' },
  { name: 'Clothing', emoji: '👕', color: 'bg-pink-100 text-pink-600' },
  { name: 'Books', emoji: '📚', color: 'bg-green-100 text-green-600' },
  { name: 'Home & Garden', emoji: '🏡', color: 'bg-yellow-100 text-yellow-600' },
  { name: 'Sports', emoji: '⚽', color: 'bg-orange-100 text-orange-600' },
  { name: 'Beauty', emoji: '💄', color: 'bg-purple-100 text-purple-600' },
];

const FEATURES = [
  { icon: FiTruck, title: 'Free Shipping', desc: 'On orders above ₹499', color: 'text-blue-500' },
  { icon: FiShield, title: 'Secure Payment', desc: '100% protected transactions', color: 'text-green-500' },
  { icon: FiRefreshCw, title: 'Easy Returns', desc: '30-day hassle-free returns', color: 'text-purple-500' },
  { icon: FiHeadphones, title: '24/7 Support', desc: 'Always here to help you', color: 'text-orange-500' },
];

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   const fetchProducts = async () => {
  //     try {
  //       const [featRes, newRes] = await Promise.all([
  //         api.get('/products?featured=true&limit=8'),
  //         api.get('/products?sort=newest&limit=4'),
  //       ]);
  //       setFeaturedProducts(featRes.data.products);
  //       setNewArrivals(newRes.data.products);
  //     } catch (err) {
  //       console.error(err);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };
  //   fetchProducts();
  // }, []);
useEffect(() => {
  const fetchProducts = async () => {
    try {
      const [featRes, newRes] = await Promise.all([
        api.get('/products?featured=true&limit=8'),
        api.get('/products?sort=newest&limit=4'),
      ]);
      // Safe checks before setting state
      setFeaturedProducts(featRes.data?.products || []);
      setNewArrivals(newRes.data?.products || []);
    } catch (err) {
      console.error('Failed to load products:', err);
      setFeaturedProducts([]);
      setNewArrivals([]);
    } finally {
      setLoading(false);
    }
  };
  fetchProducts();
}, []);
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="bg-gradient-to-br from-orange-50 via-white to-amber-50 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-up">
              <span className="inline-block bg-orange-100 text-orange-600 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">🔥 New Arrivals Weekly</span>
              <h1 className="text-5xl md:text-6xl font-black text-slate-900 leading-tight mb-6">
                Discover<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Premium</span><br />
                Products
              </h1>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed">Shop thousands of products from top brands. Fast delivery, easy returns, unbeatable prices.</p>
              <div className="flex gap-4 flex-wrap">
                <Link to="/products" className="btn-primary flex items-center gap-2">
                  Shop Now <FiArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/products?featured=true" className="btn-outline">View Deals</Link>
              </div>
              <div className="flex items-center gap-8 mt-10">
                {[['50K+', 'Products'], ['100K+', 'Customers'], ['4.9★', 'Rating']].map(([val, label]) => (
                  <div key={label}>
                    <div className="text-2xl font-black text-slate-900">{val}</div>
                    <div className="text-sm text-slate-500">{label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="hidden md:flex justify-center">
              <div className="relative w-96 h-96">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-amber-400 rounded-3xl rotate-6 opacity-20"></div>
                <div className="absolute inset-4 bg-gradient-to-br from-orange-500 to-amber-500 rounded-3xl flex items-center justify-center">
                  <span className="text-8xl">🛍️</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-10 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="flex items-center gap-4 p-4">
                <div className={`p-3 rounded-xl bg-slate-50 ${color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{title}</p>
                  <p className="text-xs text-slate-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-black text-slate-900">Shop by Category</h2>
          <Link to="/products" className="text-orange-500 hover:text-orange-600 font-semibold text-sm flex items-center gap-1">
            View all <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {CATEGORIES.map(({ name, emoji, color }) => (
            <Link key={name} to={`/products?category=${name}`} className={`${color} rounded-2xl p-5 text-center hover:scale-105 transition-transform cursor-pointer`}>
              <div className="text-3xl mb-2">{emoji}</div>
              <div className="text-xs font-semibold">{name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Featured Products</h2>
            <p className="text-slate-500 text-sm mt-1">Hand-picked deals just for you</p>
          </div>
          <Link to="/products?featured=true" className="text-orange-500 hover:text-orange-600 font-semibold text-sm flex items-center gap-1">
            See all <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => <div key={i} className="h-72 bg-slate-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        ) : (
          <div className="text-center py-16 text-slate-500">
            <div className="text-5xl mb-4">🛒</div>
            <p className="font-medium">No products yet. Add some from the admin panel!</p>
          </div>
        )}
      </section>

      {/* Banner */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl font-black mb-4">Ready to Shop?</h2>
          <p className="text-orange-100 mb-8 text-lg">Browse thousands of products and find exactly what you need.</p>
          <Link to="/products" className="bg-white text-orange-500 font-bold px-8 py-3 rounded-xl hover:bg-orange-50 transition-colors inline-flex items-center gap-2">
            Explore Products <FiArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
}
