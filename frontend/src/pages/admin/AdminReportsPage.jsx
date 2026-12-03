import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function AdminReportsPage() {
  const [reports, setReports] = useState(null);

  useEffect(() => {
    api.get('/admin/reports').then((res) => setReports(res.data.data));
  }, []);

  if (!reports) return <p className="text-slate-600">Loading reports...</p>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Financial &amp; GST Reports</h2>

      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-2">
        <h3 className="font-bold text-slate-900">GST Summary</h3>
        <p className="text-sm">Total Taxable: INR {Number(reports.gstSummary?.taxableAmount || 0).toFixed(2)}</p>
        <p className="text-sm">CGST: INR {Number(reports.gstSummary?.cgstAmount || 0).toFixed(2)} | SGST: INR {Number(reports.gstSummary?.sgstAmount || 0).toFixed(2)} | IGST: INR {Number(reports.gstSummary?.igstAmount || 0).toFixed(2)}</p>
        <p className="text-sm font-bold">Total Invoiced: INR {Number(reports.gstSummary?.grandTotal || 0).toFixed(2)}</p>
      </div>
    </div>
  );
}
