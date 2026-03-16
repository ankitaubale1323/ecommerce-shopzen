import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from 'react-icons/fi';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();

  const shipping = cartTotal >= 499 ? 0 : 49;
  const tax = Math.round(cartTotal * 0.18);
  const total = cartTotal + shipping + tax;

  if (cart.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <div className="text-7xl mb-6">🛒</div>
      <h2 className="text-2xl font-black text-slate-900 mb-2">Your cart is empty</h2>
      <p className="text-slate-500 mb-8">Add some products to get started</p>
      <Link to="/products" className="btn-primary inline-flex items-center gap-2">
        <FiShoppingBag /> Start Shopping
      </Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-black text-slate-900">Shopping Cart ({cart.length} items)</h1>
        <button onClick={clearCart} className="text-red-500 hover:text-red-600 text-sm font-medium flex items-center gap-1">
          <FiTrash2 className="w-4 h-4" /> Clear All
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map(item => (
            <div key={item._id} className="card p-4 flex gap-4">
              <img
                src={item.images?.[0] || `https://placehold.co/100x100/f97316/white?text=${item.name[0]}`}
                alt={item.name}
                className="w-24 h-24 object-cover rounded-xl bg-slate-100"
              />
              <div className="flex-1">
                <Link to={`/products/${item._id}`} className="font-semibold text-slate-900 hover:text-orange-500 line-clamp-1">{item.name}</Link>
                <p className="text-sm text-slate-500 mb-3">{item.category}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center border border-slate-200 rounded-xl">
                    <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="p-2 hover:bg-slate-50 rounded-l-xl"><FiMinus className="w-3 h-3" /></button>
                    <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item._id, item.quantity + 1)} className="p-2 hover:bg-slate-50 rounded-r-xl"><FiPlus className="w-3 h-3" /></button>
                  </div>
                  <span className="font-black text-slate-900">₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              </div>
              <button onClick={() => removeFromCart(item._id)} className="text-slate-400 hover:text-red-500 transition-colors self-start">
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="card p-6 h-fit sticky top-20">
          <h2 className="font-black text-slate-900 text-lg mb-6">Order Summary</h2>
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-sm"><span className="text-slate-600">Subtotal</span><span className="font-semibold">₹{cartTotal.toLocaleString()}</span></div>
            <div className="flex justify-between text-sm"><span className="text-slate-600">Shipping</span><span className={shipping === 0 ? 'text-green-600 font-semibold' : 'font-semibold'}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
            <div className="flex justify-between text-sm"><span className="text-slate-600">Tax (18%)</span><span className="font-semibold">₹{tax.toLocaleString()}</span></div>
            {shipping > 0 && <p className="text-xs text-orange-500 bg-orange-50 rounded-lg p-2">Add ₹{(499 - cartTotal).toLocaleString()} more for free shipping!</p>}
          </div>
          <div className="border-t border-slate-100 pt-4 mb-6">
            <div className="flex justify-between text-lg"><span className="font-black text-slate-900">Total</span><span className="font-black text-orange-500">₹{total.toLocaleString()}</span></div>
          </div>
          <Link to="/checkout" className="btn-primary w-full flex items-center justify-center gap-2">
            Proceed to Checkout <FiArrowRight />
          </Link>
          <Link to="/products" className="block text-center text-sm text-slate-500 hover:text-slate-700 mt-4">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
