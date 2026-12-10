import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  User,
  Heart,
  CalendarCheck,
  MessageSquare,
  LayoutDashboard,
  PlusCircle,
  Layers,
  BarChart3,
  Users,
  CheckSquare,
  FileBarChart2,
  LogOut,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MENU_BY_ROLE = {
  customer: [
    { to: '/customer/profile', label: 'Profile', icon: User },
    { to: '/customer/favorites', label: 'Favorites', icon: Heart },
    { to: '/customer/bookings', label: 'Bookings', icon: CalendarCheck },
    { to: '/customer/enquiries', label: 'Enquiries', icon: MessageSquare }
  ],
  owner: [
    { to: '/owner/overview', label: 'Overview', icon: LayoutDashboard },
    { to: '/owner/add-property', label: 'Add Property', icon: PlusCircle },
    { to: '/owner/manage-properties', label: 'Manage Properties', icon: Layers },
    { to: '/owner/enquiries', label: 'Enquiries & Tours', icon: MessageSquare }
  ],
  admin: [
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/approvals', label: 'Property Approvals', icon: CheckSquare },
    { to: '/admin/reports', label: 'Reports', icon: FileBarChart2 }
  ]
};

export default function DashboardLayout({ role, title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = MENU_BY_ROLE[role] || [];

  return (
    <div className="min-h-screen min-w-0 w-full bg-slate-50 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-56 xl:w-64 lg:sticky lg:top-0 lg:h-screen bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between shrink-0">
        <div>
          <div className="h-14 sm:h-16 px-4 sm:px-5 border-b border-slate-100 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5 font-bold text-lg text-slate-900">
              <span className="w-8 h-8 rounded-lg bg-emerald-800 text-white flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </span>
              <span>
                Estate<span className="text-emerald-700">Hub</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                {role}
              </span>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="lg:hidden w-8 h-8 rounded-lg border border-slate-200 text-slate-600 flex items-center justify-center"
                aria-label="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <nav className="p-2 sm:p-3 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible scrollbar-thin">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex shrink-0 lg:w-full items-center gap-2 lg:gap-3 px-3 lg:px-3.5 py-2 lg:py-2.5 rounded-xl text-xs lg:text-sm font-medium transition ${
                      isActive
                        ? 'bg-emerald-800 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="hidden lg:block px-4 py-2">
            <Link
              to="/properties"
              className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 transition"
            >
              <span>Browse Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* User Footer */}
        <div className="hidden lg:block p-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-3">
            <img
              src={
                user?.avatar ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=065f46&color=fff`
              }
              alt={user?.name}
              className="w-9 h-9 rounded-full object-cover border border-slate-200"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 truncate">{user?.name}</div>
              <div className="text-xs text-slate-500 truncate">{user?.email}</div>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 w-full">
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">{title}</h1>
            {subtitle && <p className="hidden sm:block text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
        <div className="w-full max-w-[1400px] mx-auto p-4 sm:p-6">{children}</div>
      </main>
    </div>
  );
}
