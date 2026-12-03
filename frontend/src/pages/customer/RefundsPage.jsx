import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function RefundsPage() {
  const [refunds, setRefunds] = useState([]);

  useEffect(() => {
    api.get('/refunds').then((res) => setRefunds(res.data.data || []));
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Refund History</h2>
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="p-3">Refund #</th>
              <th className="p-3">Order #</th>
              <th className="p-3">Amount (INR)</th>
              <th className="p-3">Reason</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {refunds.map((r) => (
              <tr key={r.id} className="border-t border-slate-200">
                <td className="p-3 font-medium">#{r.id}</td>
                <td className="p-3">{r.order?.orderNumber}</td>
                <td className="p-3">{Number(r.amount).toFixed(2)}</td>
                <td className="p-3">{r.reason}</td>
                <td className="p-3 font-semibold">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
