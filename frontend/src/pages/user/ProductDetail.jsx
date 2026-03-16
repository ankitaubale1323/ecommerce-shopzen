import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { FiShoppingCart, FiStar, FiMinus, FiPlus, FiArrowLeft, FiTruck, FiShield } from 'react-icons/fi';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [selectedImg, setSelectedImg] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
      } catch (err) { toast.error('Product not found'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, qty);
    toast.success(`${qty}x ${product.name} added to cart!`);
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please login to review');
    setSubmittingReview(true);
    try {
      await api.post(`/products/${id}/reviews`, reviewForm);
      toast.success('Review submitted!');
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting review');
    } finally { setSubmittingReview(false); }
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-16 animate-pulse">
      <div className="grid md:grid-cols-2 gap-12">
        <div className="h-96 bg-slate-100 rounded-2xl" />
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-8 bg-slate-100 rounded-xl" />)}
        </div>
      </div>
    </div>
  );

  if (!product) return <div className="text-center py-24 text-slate-500">Product not found</div>;

  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <Link to="/products" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-6 text-sm">
        <FiArrowLeft className="w-4 h-4" /> Back to Products
      </Link>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Images */}
        <div>
          <div className="bg-slate-100 rounded-2xl overflow-hidden mb-4 aspect-square">
            <img
              src={product.images?.[selectedImg] || `https://placehold.co/600x600/f97316/white?text=${encodeURIComponent(product.name)}`}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImg(i)} className={`w-20 h-20 rounded-xl overflow-hidden border-2 ${selectedImg === i ? 'border-orange-500' : 'border-transparent'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <span className="badge bg-orange-100 text-orange-600 mb-3">{product.category}</span>
          <h1 className="text-3xl font-black text-slate-900 mb-3">{product.name}</h1>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex">
              {[1,2,3,4,5].map(i => <FiStar key={i} className={`w-5 h-5 ${i <= Math.round(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}`} />)}
            </div>
            <span className="text-slate-600 text-sm">{product.rating.toFixed(1)} ({product.numReviews} reviews)</span>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <span className="text-4xl font-black text-slate-900">₹{product.price.toLocaleString()}</span>
            {discount > 0 && <>
              <span className="text-xl text-slate-400 line-through">₹{product.originalPrice.toLocaleString()}</span>
              <span className="badge bg-red-100 text-red-600 text-sm">{discount}% OFF</span>
            </>}
          </div>

          <p className="text-slate-600 mb-6 leading-relaxed">{product.description}</p>

          {product.brand && <p className="text-sm text-slate-500 mb-4"><span className="font-semibold">Brand:</span> {product.brand}</p>}

          <div className="flex items-center gap-3 mb-6">
            <span className={`badge ${product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
            {product.sold > 0 && <span className="badge bg-slate-100 text-slate-600">{product.sold} sold</span>}
          </div>

          {product.stock > 0 && (
            <>
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center border border-slate-200 rounded-xl">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 hover:bg-slate-50 rounded-l-xl"><FiMinus className="w-4 h-4" /></button>
                  <span className="w-12 text-center font-semibold">{qty}</span>
                  <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="p-3 hover:bg-slate-50 rounded-r-xl"><FiPlus className="w-4 h-4" /></button>
                </div>
              </div>
              <button onClick={handleAddToCart} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mb-4">
                <FiShoppingCart className="w-5 h-5" /> Add to Cart
              </button>
            </>
          )}

          <div className="flex gap-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-sm text-slate-500"><FiTruck className="w-4 h-4 text-blue-500" /> Free delivery over ₹499</div>
            <div className="flex items-center gap-2 text-sm text-slate-500"><FiShield className="w-4 h-4 text-green-500" /> Secure checkout</div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-16">
        <h2 className="text-2xl font-black text-slate-900 mb-8">Customer Reviews</h2>
        <div className="grid md:grid-cols-2 gap-8">
          {/* Review Form */}
          {user && (
            <div className="card p-6">
              <h3 className="font-bold text-slate-900 mb-4">Write a Review</h3>
              <form onSubmit={handleReview}>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Rating</label>
                  <div className="flex gap-2">
                    {[1,2,3,4,5].map(i => (
                      <button key={i} type="button" onClick={() => setReviewForm(f => ({ ...f, rating: i }))}>
                        <FiStar className={`w-7 h-7 transition-colors ${i <= reviewForm.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                  className="input-field mb-4 h-28 resize-none" placeholder="Share your experience..." required
                />
                <button type="submit" disabled={submittingReview} className="btn-primary w-full">
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          )}

          {/* Reviews List */}
          <div className="space-y-4">
            {product.reviews.length === 0 ? (
              <p className="text-slate-500 py-8 text-center">No reviews yet. Be the first to review!</p>
            ) : product.reviews.map((r) => (
              <div key={r._id} className="card p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold text-sm">{r.name[0]}</div>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{r.name}</p>
                    <div className="flex">{[1,2,3,4,5].map(i => <FiStar key={i} className={`w-3 h-3 ${i <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}`} />)}</div>
                  </div>
                  <span className="ml-auto text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-slate-600 text-sm">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
