import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { FiShoppingBag, FiDollarSign, FiPackage, FiUsers, FiTrendingUp } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const STATUS_COLORS = { pending: 'bg-yellow-100 text-yellow-700', processing: 'bg-blue-100 text-blue-700', shipped: 'bg-purple-100 text-purple-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' };
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/admin/stats').then(({ data }) => setStats(data.stats)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-slate-100 rounded-2xl animate-pulse" />)}</div>
      <div className="h-72 bg-slate-100 rounded-2xl animate-pulse" />
    </div>
  );

  const chartData = stats?.salesByMonth?.slice(0, 6).reverse().map(s => ({
    name: MONTHS[s._id.month - 1],
    sales: Math.round(s.sales),
    orders: s.count,
  })) || [];

  const STAT_CARDS = [
    { icon: FiShoppingBag, label: 'Total Orders', value: stats?.totalOrders || 0, color: 'bg-blue-50 text-blue-600' },
    { icon: FiDollarSign, label: 'Revenue', value: `₹${(stats?.totalRevenue || 0).toLocaleString()}`, color: 'bg-green-50 text-green-600' },
    { icon: FiPackage, label: 'Products', value: stats?.totalProducts || 0, color: 'bg-orange-50 text-orange-600' },
    { icon: FiTrendingUp, label: 'Pending Orders', value: stats?.pendingOrders || 0, color: 'bg-yellow-50 text-yellow-600' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card p-5">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${color}`}>
              <Icon className="w-6 h-6" />
            </div>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-2xl font-black text-slate-900 mt-1">{value}</p>
          </div>
        ))}
      </div>

      {/* Sales Chart */}
      {chartData.length > 0 && (
        <div className="card p-6">
          <h2 className="font-bold text-slate-900 mb-6">Sales Overview</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value, name) => [name === 'sales' ? `₹${value.toLocaleString()}` : value, name === 'sales' ? 'Revenue' : 'Orders']} />
              <Bar dataKey="sales" fill="#f97316" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Orders */}
      {stats?.recentOrders?.length > 0 && (
        <div className="card p-6">
          <h2 className="font-bold text-slate-900 mb-4">Recent Orders</h2>
          <div className="space-y-3">
            {stats.recentOrders.map(order => (
              <div key={order._id} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                <div>
                  <p className="font-semibold text-slate-900 text-sm">#{order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-slate-500">{order.user?.name} • {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge text-xs ${STATUS_COLORS[order.status]}`}>{order.status}</span>
                  <span className="font-bold text-orange-500">₹{order.totalPrice?.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
