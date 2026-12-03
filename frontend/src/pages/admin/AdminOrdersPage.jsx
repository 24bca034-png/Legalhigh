import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const { addToast } = useToast();

  const load = () => {
    api.get('/orders').then((res) => setOrders(res.data.data || []));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      addToast(`Order updated to ${status}.`);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Status update failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Order Management</h2>
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-3">Order #</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Total (INR)</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t">
                <td className="p-3 font-medium">{o.orderNumber}</td>
                <td className="p-3">{o.user?.fullName}</td>
                <td className="p-3">{Number(o.totalAmount).toFixed(2)}</td>
                <td className="p-3 font-semibold">{o.status}</td>
                <td className="p-3 space-x-2">
                  {o.status === 'PENDING' && (
                    <button type="button" onClick={() => updateStatus(o.id, 'CONFIRMED')} className="px-2.5 py-1 rounded bg-slate-900 text-white text-xs font-semibold">
                      Confirm &amp; Invoice
                    </button>
                  )}
                  {o.status === 'CONFIRMED' && (
                    <button type="button" onClick={() => updateStatus(o.id, 'PROCESSING')} className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 text-xs font-semibold">
                      Process
                    </button>
                  )}
                  {o.status === 'PROCESSING' && (
                    <button type="button" onClick={() => updateStatus(o.id, 'SHIPPED')} className="px-2.5 py-1 rounded bg-slate-900 text-white text-xs font-semibold">
                      Ship
                    </button>
                  )}
                  {o.status === 'SHIPPED' && (
                    <button type="button" onClick={() => updateStatus(o.id, 'DELIVERED')} className="px-2.5 py-1 rounded bg-emerald-700 text-white text-xs font-semibold">
                      Deliver
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
