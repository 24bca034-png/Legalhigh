import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function CheckoutPage() {
  const [form, setForm] = useState({
    billingAddress: '501, Acme Towers, BKC, Mumbai',
    shippingAddress: '501, Acme Towers, BKC, Mumbai',
    placeOfSupplyStateCode: '27',
    placeOfSupplyStateName: 'Maharashtra',
    customerGstin: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/orders', form);
      addToast('Order placed successfully!');
      navigate(`/orders/${res.data.data.id}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Checkout failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Checkout</h2>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <div>
          <label htmlFor="chk-bill" className="block text-sm font-semibold mb-1">Billing Address</label>
          <input
            id="chk-bill"
            required
            value={form.billingAddress}
            onChange={(e) => setForm({ ...form, billingAddress: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label htmlFor="chk-ship" className="block text-sm font-semibold mb-1">Shipping / Service Address</label>
          <input
            id="chk-ship"
            required
            value={form.shippingAddress}
            onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="chk-sc" className="block text-sm font-semibold mb-1">State Code (2 digits)</label>
            <input
              id="chk-sc"
              required
              maxLength={2}
              value={form.placeOfSupplyStateCode}
              onChange={(e) => setForm({ ...form, placeOfSupplyStateCode: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label htmlFor="chk-sn" className="block text-sm font-semibold mb-1">State Name</label>
            <input
              id="chk-sn"
              required
              value={form.placeOfSupplyStateName}
              onChange={(e) => setForm({ ...form, placeOfSupplyStateName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
        </div>
        <div>
          <label htmlFor="chk-gstin" className="block text-sm font-semibold mb-1">Customer GSTIN (Optional)</label>
          <input
            id="chk-gstin"
            value={form.customerGstin}
            onChange={(e) => setForm({ ...form, customerGstin: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800"
        >
          {submitting ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}
