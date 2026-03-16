import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../utils/api';
import { FiArrowLeft, FiCheck } from 'react-icons/fi';

const STATUS_STEPS = ['pending', 'processing', 'shipped', 'delivered'];
const STATUS_COLORS = { pending: 'bg-yellow-100 text-yellow-700', processing: 'bg-blue-100 text-blue-700', shipped: 'bg-purple-100 text-purple-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' };

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-16"><div className="h-96 bg-slate-100 rounded-2xl animate-pulse" /></div>;
  if (!order) return <div className="text-center py-24 text-slate-500">Order not found</div>;

  const stepIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/orders" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-6 text-sm"><FiArrowLeft /> Back to Orders</Link>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="text-slate-500 text-sm">{new Date(order.createdAt).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <span className={`badge text-sm py-1 px-3 ${STATUS_COLORS[order.status]}`}>{order.status}</span>
      </div>

      {/* Progress */}
      {order.status !== 'cancelled' && (
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between">
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${i <= stepIndex ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                    {i < stepIndex ? <FiCheck className="w-5 h-5" /> : i + 1}
                  </div>
                  <span className="text-xs mt-2 text-slate-600 capitalize font-medium">{step}</span>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={`flex-1 h-1 mx-2 rounded ${i < stepIndex ? 'bg-orange-500' : 'bg-slate-100'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Items */}
        <div className="card p-5">
          <h2 className="font-bold text-slate-900 mb-4">Items Ordered</h2>
          <div className="space-y-3">
            {order.orderItems.map(item => (
              <div key={item._id} className="flex items-center gap-3">
                <img src={item.image || `https://placehold.co/50x50/f97316/white?text=${item.name[0]}`} alt={item.name} className="w-14 h-14 rounded-xl object-cover bg-slate-100" />
                <div className="flex-1">
                  <p className="font-medium text-slate-900 text-sm">{item.name}</p>
                  <p className="text-xs text-slate-500">Qty: {item.quantity} × ₹{item.price.toLocaleString()}</p>
                </div>
                <span className="font-semibold text-slate-900">₹{(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {/* Shipping */}
          <div className="card p-5">
            <h2 className="font-bold text-slate-900 mb-3">Delivery Address</h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              {order.shippingAddress.street}, {order.shippingAddress.city},<br />
              {order.shippingAddress.state} - {order.shippingAddress.zipCode},<br />
              {order.shippingAddress.country}
            </p>
          </div>

          {/* Payment */}
          <div className="card p-5">
            <h2 className="font-bold text-slate-900 mb-3">Payment Details</h2>
            <div className="space-y-2">
              <div className="flex justify-between text-sm"><span className="text-slate-500">Method</span><span className="font-medium">{order.paymentMethod}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Items</span><span className="font-medium">₹{order.itemsPrice.toLocaleString()}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Shipping</span><span className="font-medium">{order.shippingPrice === 0 ? 'Free' : `₹${order.shippingPrice}`}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Tax</span><span className="font-medium">₹{order.taxPrice.toLocaleString()}</span></div>
              <div className="flex justify-between font-black text-orange-500 border-t border-slate-100 pt-2"><span>Total</span><span>₹{order.totalPrice.toLocaleString()}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
