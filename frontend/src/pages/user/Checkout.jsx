import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FiCheck } from 'react-icons/fi';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    country: user?.address?.country || 'India',
    paymentMethod: 'COD',
  });

  const shipping = cartTotal >= 499 ? 0 : 49;
  const tax = Math.round(cartTotal * 0.18);
  const total = cartTotal + shipping + tax;

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return toast.error('Your cart is empty');
    setLoading(true);
    try {
      const orderData = {
        orderItems: cart.map(i => ({ product: i._id, name: i.name, image: i.images?.[0], price: i.price, quantity: i.quantity })),
        shippingAddress: { street: form.street, city: form.city, state: form.state, zipCode: form.zipCode, country: form.country },
        paymentMethod: form.paymentMethod,
        itemsPrice: cartTotal,
        taxPrice: tax,
        shippingPrice: shipping,
        totalPrice: total,
      };
      const { data } = await api.post('/orders', orderData);
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-black text-slate-900 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping */}
            <div className="card p-6">
              <h2 className="font-bold text-slate-900 mb-4 text-lg">Shipping Address</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Street Address</label>
                  <input name="street" value={form.street} onChange={handleChange} className="input-field" placeholder="123 Main Street" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                  <input name="city" value={form.city} onChange={handleChange} className="input-field" placeholder="Mumbai" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">State</label>
                  <input name="state" value={form.state} onChange={handleChange} className="input-field" placeholder="Maharashtra" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">ZIP Code</label>
                  <input name="zipCode" value={form.zipCode} onChange={handleChange} className="input-field" placeholder="400001" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Country</label>
                  <input name="country" value={form.country} onChange={handleChange} className="input-field" required />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="card p-6">
              <h2 className="font-bold text-slate-900 mb-4 text-lg">Payment Method</h2>
              <div className="space-y-3">
                {[
                  { value: 'COD', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive' },
                  { value: 'UPI', label: 'UPI Payment', icon: '📱', desc: 'PhonePe, GPay, Paytm' },
                  { value: 'Card', label: 'Credit/Debit Card', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
                ].map(p => (
                  <label key={p.value} className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-colors ${form.paymentMethod === p.value ? 'border-orange-500 bg-orange-50' : 'border-slate-200 hover:border-slate-300'}`}>
                    <input type="radio" name="paymentMethod" value={p.value} checked={form.paymentMethod === p.value} onChange={handleChange} className="sr-only" />
                    <span className="text-2xl">{p.icon}</span>
                    <div>
                      <p className="font-semibold text-slate-900">{p.label}</p>
                      <p className="text-xs text-slate-500">{p.desc}</p>
                    </div>
                    {form.paymentMethod === p.value && <FiCheck className="ml-auto text-orange-500 w-5 h-5" />}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="card p-6 h-fit sticky top-20">
            <h2 className="font-black text-slate-900 mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
              {cart.map(item => (
                <div key={item._id} className="flex items-center gap-3">
                  <img src={item.images?.[0] || `https://placehold.co/40x40/f97316/white?text=${item.name[0]}`} alt="" className="w-12 h-12 rounded-lg object-cover bg-slate-100" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{item.name}</p>
                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-semibold">₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-100 pt-4 space-y-2 mb-6">
              <div className="flex justify-between text-sm"><span className="text-slate-600">Subtotal</span><span>₹{cartTotal.toLocaleString()}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-600">Shipping</span><span className={shipping === 0 ? 'text-green-600' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-600">Tax</span><span>₹{tax.toLocaleString()}</span></div>
              <div className="flex justify-between font-black text-lg border-t border-slate-100 pt-2">
                <span>Total</span><span className="text-orange-500">₹{total.toLocaleString()}</span>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
              {loading ? 'Placing Order...' : `Place Order • ₹${total.toLocaleString()}`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
