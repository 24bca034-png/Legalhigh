import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: '',
    category: 'Corporate Advisory',
    hsnSacCode: '998211',
    price: '',
    gstRate: '18',
    stock: '100',
  });
  const { addToast } = useToast();

  const load = () => {
    api.get('/products', { params: { includeInactive: true } }).then((res) => setProducts(res.data.data || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/products', {
        ...form,
        price: Number(form.price),
        gstRate: Number(form.gstRate),
        stock: Number(form.stock),
      });
      addToast('Service created.');
      setForm({ name: '', category: 'Corporate Advisory', hsnSacCode: '998211', price: '', gstRate: '18', stock: '100' });
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Error creating service.', 'error');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/products/${id}`);
    addToast('Service removed.');
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Manage Legal Services &amp; GST</h2>

      <form onSubmit={handleCreate} className="bg-white p-6 rounded-xl border border-slate-200 grid sm:grid-cols-3 gap-4">
        <input required placeholder="Service Name" aria-label="Service Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
        <input required placeholder="Category" aria-label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
        <input required placeholder="HSN/SAC Code" aria-label="HSN/SAC Code" value={form.hsnSacCode} onChange={(e) => setForm({ ...form, hsnSacCode: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
        <input required type="number" min="1" placeholder="Price (INR)" aria-label="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
        <input required type="number" min="0" max="28" placeholder="GST %" aria-label="GST Rate" value={form.gstRate} onChange={(e) => setForm({ ...form, gstRate: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">Add Service</button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">GST %</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-3 font-medium">{p.name}</td>
                <td className="p-3">{p.category}</td>
                <td className="p-3">INR {Number(p.price).toFixed(2)}</td>
                <td className="p-3">{Number(p.gstRate)}%</td>
                <td className="p-3">
                  <button type="button" onClick={() => handleDelete(p.id)} className="text-red-700 font-semibold underline">
                    Delete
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
