import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const { addToast } = useToast();

  const load = () => {
    api.get('/admin/customers').then((res) => setCustomers(res.data.data || []));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (id, current) => {
    await api.patch(`/admin/customers/${id}/status`, { isActive: !current });
    addToast('Customer status updated.');
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Customer Management</h2>
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Orders</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-3 font-medium">{c.fullName}</td>
                <td className="p-3">{c.email}</td>
                <td className="p-3">{c._count?.orders || 0}</td>
                <td className="p-3">{c.isActive ? 'Active' : 'Inactive'}</td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => toggleStatus(c.id, c.isActive)}
                    className="text-slate-900 font-semibold underline"
                  >
                    {c.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
