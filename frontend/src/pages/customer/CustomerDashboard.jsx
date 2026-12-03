import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

export default function CustomerDashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/orders').then((res) => setOrders(res.data.data || [])).catch(() => {});
  }, []);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === 'PENDING').length;
  const completedOrders = orders.filter((o) => o.status === 'DELIVERED').length;
  const totalSpending = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.totalAmount), 0);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Client Dashboard</h2>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase">Total Orders</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalOrders}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase">Pending Orders</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{pendingOrders}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase">Completed Orders</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{completedOrders}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase">Total Spending</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">INR {totalSpending.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900">Recent Orders</h3>
          <Link to="/products" className="text-sm font-semibold text-slate-900 underline">
            Browse Legal Services
          </Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-slate-500">No orders placed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="p-3">Order #</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Total (INR)</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="border-t border-slate-200">
                    <td className="p-3 font-medium">{o.orderNumber}</td>
                    <td className="p-3">{o.status}</td>
                    <td className="p-3">{Number(o.totalAmount).toFixed(2)}</td>
                    <td className="p-3">
                      <Link to={`/orders/${o.id}`} className="text-slate-900 font-semibold underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
