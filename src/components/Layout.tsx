import { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Play, History, LogOut, Zap } from 'lucide-react';

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/start', icon: Play, label: 'Start Session' },
    { to: '/history', icon: History, label: 'History' },
  ];

  const initial = (user?.email ?? 'U')[0].toUpperCase();

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#0B0F1A' }}>

      {/* ── Sidebar ─────────────────────────────── */}
      <aside
        className="hidden md:flex flex-col w-60 shrink-0 p-4 fixed top-0 left-0 h-screen z-40"
        style={{ background: '#111827', borderRight: '1px solid #1F2937' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-2 py-3 mb-6">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg, #2563EB 0%, #4F46E5 50%, #7C3AED 100%)', boxShadow: '0 0 16px rgba(99,102,241,0.5)' }}
          >
            <Zap size={15} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">EOA Work Engine</p>
            <p className="text-gray-500 text-[10px] leading-none mt-1 tracking-wide">Productivity System</p>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : 'nav-item-inactive'}`}
            >
              <Icon size={15} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User + logout */}
        <div style={{ borderTop: '1px solid #1F2937', paddingTop: '1rem', marginTop: '1rem' }}>
          <div className="flex items-center gap-3 px-3 py-2 mb-1">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
              style={{ background: 'linear-gradient(135deg, #2563EB 0%, #4F46E5 50%, #7C3AED 100%)' }}
            >
              {initial}
            </div>
            <div className="min-w-0">
              <p className="text-gray-200 text-xs font-medium truncate">{user?.email}</p>
              <p className="text-gray-600 text-[10px]">Signed in</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="nav-item nav-item-inactive w-full text-left hover:!text-red-400"
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Mobile bottom bar ───────────────────── */}
      <div
        className="md:hidden fixed bottom-0 left-0 right-0 flex z-50"
        style={{ background: '#111827', borderTop: '1px solid #1F2937' }}
      >
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center gap-1 py-3 text-[10px] font-medium transition-colors ${isActive ? 'text-white' : 'text-gray-600'}`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className="p-1.5 rounded-lg transition-all"
                  style={isActive ? { background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' } : {}}
                >
                  <Icon size={16} />
                </div>
                {label}
              </>
            )}
          </NavLink>
        ))}
        <button
          onClick={handleLogout}
          className="flex-1 flex flex-col items-center gap-1 py-3 text-[10px] font-medium text-gray-600"
        >
          <div className="p-1.5 rounded-lg"><LogOut size={16} /></div>
          Sign out
        </button>
      </div>

      {/* ── Main content ────────────────────────── */}
      <main className="flex-1 overflow-auto pb-24 md:pb-0 min-w-0 md:ml-60">
        {children}
      </main>
    </div>
  );
}
