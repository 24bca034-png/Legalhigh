import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  ShoppingCart,
  Package,
  FileText,
  RotateCcw,
  User,
  Bell,
  Users,
  BarChart3,
  LogOut,
  Scale,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'ADMIN';

  const customerLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/products', label: 'Legal Services', icon: Briefcase },
    { to: '/cart', label: 'Cart', icon: ShoppingCart },
    { to: '/orders', label: 'My Orders', icon: Package },
    { to: '/invoices', label: 'GST Invoices', icon: FileText },
    { to: '/refunds', label: 'Refunds', icon: RotateCcw },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Overview', icon: LayoutDashboard },
    { to: '/admin/products', label: 'Services & GST', icon: Briefcase },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/orders', label: 'All Orders', icon: Package },
    { to: '/admin/invoices', label: 'All Invoices', icon: FileText },
    { to: '/admin/refunds', label: 'Refund Requests', icon: RotateCcw },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { to: '/profile', label: 'Settings', icon: User },
  ];

  const links = isAdmin ? adminLinks : customerLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-64 bg-slate-900 text-white flex flex-col shrink-0" aria-label="Sidebar Navigation">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="bg-amber-500 text-slate-950 p-2 rounded-lg">
            <Scale className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <Link to="/" className="font-bold tracking-wide text-lg text-white">
              LEGALHIGH
            </Link>
            <p className="text-xs text-amber-400">{isAdmin ? 'Admin Portal' : 'Client Portal'}</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard' || to === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="text-xs text-slate-400 mb-2 truncate">{user?.fullName} ({user?.email})</div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium text-white"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">
            Legalhigh Corporate Law Firm &mdash; Order &amp; GST Invoice System
          </h1>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-900 text-amber-400">
            {user?.role}
          </span>
        </header>
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
