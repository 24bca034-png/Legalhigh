import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    api.get('/invoices').then((res) => setInvoices(res.data.data || []));
  }, []);

  const downloadPdf = async (id, invoiceNumber) => {
    const res = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${invoiceNumber.replace(/\//g, '_')}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">GST Invoices</h2>
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="p-3">Invoice #</th>
              <th className="p-3">Date</th>
              <th className="p-3">Taxable (INR)</th>
              <th className="p-3">GST (INR)</th>
              <th className="p-3">Grand Total</th>
              <th className="p-3">PDF</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id} className="border-t border-slate-200">
                <td className="p-3 font-medium">{inv.invoiceNumber}</td>
                <td className="p-3">{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                <td className="p-3">{Number(inv.taxableAmount).toFixed(2)}</td>
                <td className="p-3">{Number(inv.totalTaxAmount).toFixed(2)}</td>
                <td className="p-3 font-bold">{Number(inv.grandTotal).toFixed(2)}</td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => downloadPdf(inv.id, inv.invoiceNumber)}
                    className="text-slate-900 font-semibold underline"
                  >
                    Download PDF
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
