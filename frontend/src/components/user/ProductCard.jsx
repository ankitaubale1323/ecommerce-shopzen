import { Link } from 'react-router-dom';
import { FiShoppingCart, FiStar, FiHeart } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product, 1);
    toast.success(`${product.name} added to cart!`);
  };

  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link to={`/products/${product._id}`} className="card group block">
      <div className="relative overflow-hidden rounded-t-2xl bg-slate-100">
        <img
          src={product.images?.[0] || `https://placehold.co/400x300/f97316/white?text=${encodeURIComponent(product.name)}`}
          alt={product.name}
          className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 badge bg-red-500 text-white">-{discount}%</span>
        )}
        {product.featured && (
          <span className="absolute top-3 right-3 badge bg-orange-500 text-white">Featured</span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-semibold">Out of Stock</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <p className="text-xs text-orange-500 font-semibold uppercase tracking-wide mb-1">{product.category}</p>
        <h3 className="font-semibold text-slate-900 text-sm line-clamp-2 mb-2 group-hover:text-orange-600 transition-colors">{product.name}</h3>

        <div className="flex items-center gap-1 mb-3">
          <div className="flex">
            {[1,2,3,4,5].map(i => (
              <FiStar key={i} className={`w-3 h-3 ${i <= Math.round(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}`} />
            ))}
          </div>
          <span className="text-xs text-slate-500">({product.numReviews})</span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-lg font-black text-slate-900">₹{product.price.toLocaleString()}</span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-slate-400 line-through ml-2">₹{product.originalPrice.toLocaleString()}</span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="p-2.5 bg-orange-50 hover:bg-orange-500 text-orange-500 hover:text-white rounded-xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FiShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Link>
  );
}
