import { useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { addToast } = useToast();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/auth/profile', { fullName, phone });
      setUser(res.data.data);
      localStorage.setItem('lh_user', JSON.stringify(res.data.data));
      addToast('Profile updated.');
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Profile &amp; Settings</h2>
      <form onSubmit={handleUpdate} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <div>
          <label htmlFor="prof-email" className="block text-sm font-semibold mb-1">Email</label>
          <input id="prof-email" disabled value={user?.email || ''} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-100" />
        </div>
        <div>
          <label htmlFor="prof-name" className="block text-sm font-semibold mb-1">Full Name</label>
          <input id="prof-name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        </div>
        <div>
          <label htmlFor="prof-phone" className="block text-sm font-semibold mb-1">Phone</label>
          <input id="prof-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
        </div>
        <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">
          Save Profile
        </button>
      </form>
    </div>
  );
}
