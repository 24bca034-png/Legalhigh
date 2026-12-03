import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const { addToast } = useToast();

  const loadOrder = () => {
    api.get(`/orders/${id}`).then((res) => setOrder(res.data.data));
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const downloadPdf = async (invoiceId, invoiceNumber) => {
    const res = await api.get(`/invoices/${invoiceId}/pdf`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${invoiceNumber.replace(/\//g, '_')}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const requestRefund = async (e) => {
    e.preventDefault();
    try {
      await api.post('/refunds', {
        orderId: order.id,
        amount: Number(refundAmount),
        reason: refundReason,
      });
      addToast('Refund request submitted.');
      setRefundReason('');
      setRefundAmount('');
      loadOrder();
    } catch (err) {
      addToast(err.response?.data?.message || 'Refund request failed.', 'error');
    }
  };

  if (!order) return <p className="text-slate-600">Loading order details...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Order {order.orderNumber}</h2>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-900 text-amber-400">
          {order.status}
        </span>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
        <h3 className="font-bold text-slate-900">Ordered Services</h3>
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between text-sm border-b border-slate-100 pb-2">
            <span>{item.productName} &times; {item.quantity}</span>
            <span>INR {Number(item.lineTotal).toFixed(2)}</span>
          </div>
        ))}
        <div className="flex justify-between text-sm pt-2">
          <span>GST Tax</span>
          <span>INR {Number(order.taxAmount).toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-base">
          <span>Grand Total</span>
          <span>INR {Number(order.totalAmount).toFixed(2)}</span>
        </div>
      </div>

      {order.invoice && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900">GST Invoice: {order.invoice.invoiceNumber}</h3>
            <p className="text-xs text-slate-500">
              CGST: {Number(order.invoice.cgstAmount).toFixed(2)} | SGST: {Number(order.invoice.sgstAmount).toFixed(2)} | IGST: {Number(order.invoice.igstAmount).toFixed(2)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadPdf(order.invoice.id, order.invoice.invoiceNumber)}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold"
          >
            Download PDF
          </button>
        </div>
      )}

      {!['PENDING', 'CANCELLED'].includes(order.status) && (
        <form onSubmit={requestRefund} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
          <h3 className="font-bold text-slate-900">Request Refund</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="number"
              required
              min="1"
              step="0.01"
              placeholder="Refund Amount (INR)"
              aria-label="Refund Amount"
              value={refundAmount}
              onChange={(e) => setRefundAmount(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
            <input
              type="text"
              required
              placeholder="Reason for refund"
              aria-label="Refund Reason"
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-semibold text-sm">
            Submit Refund Request
          </button>
        </form>
      )}
    </div>
  );
}
