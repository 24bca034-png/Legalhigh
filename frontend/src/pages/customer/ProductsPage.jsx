import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const { addToast } = useToast();

  const loadProducts = async () => {
    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    const res = await api.get('/products', { params });
    setProducts(res.data.data || []);
  };

  useEffect(() => {
    loadProducts();
  }, [category]);

  const handleAdd = async (productId) => {
    try {
      await api.post('/cart/items', { productId, quantity: 1 });
      addToast('Service added to cart.');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not add to cart.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Legal Services Catalog</h2>
        <div className="flex gap-2">
          <input
            type="search"
            aria-label="Search services"
            placeholder="Search services..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          />
          <button
            type="button"
            onClick={loadProducts}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold"
          >
            Search
          </button>
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="">All Categories</option>
            <option value="Corporate Advisory">Corporate Advisory</option>
            <option value="Mergers & Acquisitions">Mergers &amp; Acquisitions</option>
            <option value="Contract Law">Contract Law</option>
            <option value="Intellectual Property">Intellectual Property</option>
            <option value="Employment Law">Employment Law</option>
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => (
          <article key={p.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                {p.category}
              </span>
              <h3 className="text-lg font-bold text-slate-900 mt-3">{p.name}</h3>
              <p className="text-sm text-slate-600 mt-1">{p.description}</p>
              <p className="text-xs text-slate-500 mt-2">HSN/SAC: {p.hsnSacCode} &bull; GST: {Number(p.gstRate)}%</p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-lg font-bold text-slate-900">INR {Number(p.price).toFixed(2)}</span>
              <button
                type="button"
                onClick={() => handleAdd(p.id)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                Add to Cart
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
