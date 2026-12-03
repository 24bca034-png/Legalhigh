import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminRefundsPage() {
  const [refunds, setRefunds] = useState([]);
  const { addToast } = useToast();

  const load = () => {
    api.get('/refunds').then((res) => setRefunds(res.data.data || []));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/refunds/${id}/status`, { status });
      addToast(`Refund #${id} marked ${status}.`);
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Refund Management</h2>
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Order #</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Reason</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {refunds.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-3">#{r.id}</td>
                <td className="p-3">{r.order?.orderNumber}</td>
                <td className="p-3">INR {Number(r.amount).toFixed(2)}</td>
                <td className="p-3">{r.reason}</td>
                <td className="p-3 font-semibold">{r.status}</td>
                <td className="p-3 space-x-2">
                  {r.status === 'REQUESTED' && (
                    <>
                      <button type="button" onClick={() => updateStatus(r.id, 'APPROVED')} className="px-2.5 py-1 rounded bg-slate-900 text-white text-xs font-semibold">Approve</button>
                      <button type="button" onClick={() => updateStatus(r.id, 'REJECTED')} className="px-2.5 py-1 rounded bg-red-700 text-white text-xs font-semibold">Reject</button>
                    </>
                  )}
                  {r.status === 'APPROVED' && (
                    <button type="button" onClick={() => updateStatus(r.id, 'PROCESSED')} className="px-2.5 py-1 rounded bg-emerald-700 text-white text-xs font-semibold">Mark Processed</button>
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
