import { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { FiEye, FiTrash2, FiX } from 'react-icons/fi';

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLORS = { pending: 'bg-yellow-100 text-yellow-700', processing: 'bg-blue-100 text-blue-700', shipped: 'bg-purple-100 text-purple-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewOrder, setViewOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchOrders = () => {
    setLoading(true);
    api.get('/orders/admin/all').then(({ data }) => setOrders(data.orders)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/orders/admin/${id}/status`, { status });
      toast.success('Status updated!');
      fetchOrders();
      if (viewOrder?._id === id) setViewOrder(prev => ({ ...prev, status }));
    } catch (err) { toast.error('Failed to update status'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this order?')) return;
    try {
      await api.delete(`/orders/admin/${id}`);
      toast.success('Order deleted');
      fetchOrders();
      setViewOrder(null);
    } catch (err) { toast.error('Failed to delete'); }
  };

  const filtered = statusFilter ? orders.filter(o => o.status === statusFilter) : orders;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Orders</h1>
          <p className="text-slate-500 text-sm">{orders.length} total orders</p>
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400">
          <option value="">All Status</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>{['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Date', 'Actions'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                [...Array(5)].map((_, i) => <tr key={i}><td colSpan={7} className="px-4 py-4"><div className="h-8 bg-slate-100 rounded animate-pulse" /></td></tr>)
              ) : filtered.map(order => (
                <tr key={order._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-sm text-slate-700">#{order._id.slice(-8).toUpperCase()}</td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-slate-900">{order.user?.name}</p>
                    <p className="text-xs text-slate-500">{order.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{order.orderItems?.length} items</td>
                  <td className="px-4 py-3 font-bold text-orange-500">₹{order.totalPrice?.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <select value={order.status} onChange={e => handleStatusChange(order._id, e.target.value)} className={`badge text-xs border-0 cursor-pointer focus:outline-none ${STATUS_COLORS[order.status]} pr-2`}>
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => setViewOrder(order)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><FiEye className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(order._id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><FiTrash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && <div className="text-center py-12 text-slate-500">No orders found</div>}
        </div>
      </div>

      {/* Order Detail Modal */}
      {viewOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white">
              <h2 className="font-black text-slate-900">Order #{viewOrder._id.slice(-8).toUpperCase()}</h2>
              <button onClick={() => setViewOrder(null)} className="p-2 hover:bg-slate-100 rounded-xl"><FiX /></button>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <select value={viewOrder.status} onChange={e => handleStatusChange(viewOrder._id, e.target.value)} className="border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400">
                  {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
                <span className="text-sm text-slate-500">{new Date(viewOrder.createdAt).toLocaleString()}</span>
              </div>

              <div>
                <h3 className="font-semibold text-slate-900 mb-3">Customer</h3>
                <p className="text-sm">{viewOrder.user?.name} • {viewOrder.user?.email}</p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-900 mb-3">Items</h3>
                <div className="space-y-2">
                  {viewOrder.orderItems?.map(item => (
                    <div key={item._id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                      <img src={item.image || `https://placehold.co/40x40/f97316/white?text=${item.name[0]}`} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.name}</p>
                        <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                      </div>
                      <span className="font-semibold">₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-slate-900 mb-3">Shipping Address</h3>
                <p className="text-sm text-slate-600">{viewOrder.shippingAddress?.street}, {viewOrder.shippingAddress?.city}, {viewOrder.shippingAddress?.state} {viewOrder.shippingAddress?.zipCode}</p>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-1">
                <div className="flex justify-between text-sm"><span className="text-slate-500">Subtotal</span><span>₹{viewOrder.itemsPrice?.toLocaleString()}</span></div>
                <div className="flex justify-between text-sm"><span className="text-slate-500">Shipping</span><span>₹{viewOrder.shippingPrice}</span></div>
                <div className="flex justify-between text-sm"><span className="text-slate-500">Tax</span><span>₹{viewOrder.taxPrice?.toLocaleString()}</span></div>
                <div className="flex justify-between font-black text-orange-500 text-lg"><span>Total</span><span>₹{viewOrder.totalPrice?.toLocaleString()}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
