// Orders.jsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { FiPackage, FiArrowRight } from 'react-icons/fi';

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/my').then(({ data }) => setOrders(data.orders)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-16"><div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-28 bg-slate-100 rounded-2xl animate-pulse" />)}</div></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-black text-slate-900 mb-8">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-24">
          <FiPackage className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 mb-2">No orders yet</h3>
          <Link to="/products" className="btn-primary mt-4 inline-block">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order._id} className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-bold text-slate-900">Order #{order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge ${STATUS_COLORS[order.status]}`}>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                  <Link to={`/orders/${order._id}`} className="text-orange-500 hover:text-orange-600 flex items-center gap-1 text-sm font-semibold">
                    View <FiArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {order.orderItems.slice(0, 4).map(item => (
                  <img key={item._id} src={item.image || `https://placehold.co/50x50/f97316/white?text=${item.name[0]}`} alt={item.name} className="w-14 h-14 rounded-xl object-cover bg-slate-100 shrink-0" />
                ))}
                {order.orderItems.length > 4 && <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-600 shrink-0">+{order.orderItems.length - 4}</div>}
              </div>
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100">
                <span className="text-sm text-slate-500">{order.orderItems.length} items • {order.paymentMethod}</span>
                <span className="font-black text-orange-500">₹{order.totalPrice.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
