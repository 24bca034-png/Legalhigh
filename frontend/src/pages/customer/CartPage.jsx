import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function CartPage() {
  const [cart, setCart] = useState({ items: [], subtotal: 0, estimatedGst: 0, grandTotal: 0 });
  const { addToast } = useToast();

  const loadCart = async () => {
    const res = await api.get('/cart');
    setCart(res.data.data);
  };

  useEffect(() => {
    loadCart();
  }, []);

  const updateQty = async (id, quantity) => {
    if (quantity < 1) return;
    try {
      const res = await api.put(`/cart/items/${id}`, { quantity });
      setCart(res.data.data);
    } catch (err) {
      addToast(err.response?.data?.message || 'Error updating quantity', 'error');
    }
  };

  const removeItem = async (id) => {
    const res = await api.delete(`/cart/items/${id}`);
    setCart(res.data.data);
    addToast('Item removed.');
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Shopping Cart</h2>

      {cart.items.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center">
          <p className="text-slate-600 mb-4">Your cart is empty.</p>
          <Link to="/products" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">
            Browse Legal Services
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            {cart.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-slate-900">{item.productName}</h3>
                  <p className="text-xs text-slate-500">INR {item.unitPrice.toFixed(2)} &bull; GST {item.gstRate}%</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => updateQty(item.id, item.quantity - 1)}
                    className="px-2.5 py-1 rounded border border-slate-300 font-bold"
                  >
                    -
                  </button>
                  <span className="font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => updateQty(item.id, item.quantity + 1)}
                    className="px-2.5 py-1 rounded border border-slate-300 font-bold"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-xs font-semibold text-red-700 underline ml-2"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 h-fit">
            <h3 className="text-lg font-bold text-slate-900">Summary</h3>
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>INR {cart.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Estimated GST</span>
              <span>INR {cart.estimatedGst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-bold border-t border-slate-200 pt-3">
              <span>Grand Total</span>
              <span>INR {cart.grandTotal.toFixed(2)}</span>
            </div>
            <Link
              to="/checkout"
              className="block w-full text-center py-2.5 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 mt-4"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
