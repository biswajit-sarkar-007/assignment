import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, Boxes, LayoutDashboard, BarChart3, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/authContextValue';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/products', label: 'Products', icon: Boxes },
    { to: '/sales', label: 'Sales Report', icon: BarChart3 },
  ];

  if (user?.role === 'admin') {
    navItems.push({ to: '/admin/owners', label: 'Owners', icon: ShieldCheck });
  }

  const linkClass = ({ isActive }) =>
    `inline-flex min-h-[40px] items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#1e2329] text-[#FCD535]'
        : 'text-[#eaecef] hover:bg-[#1e2329] hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#2b3139] bg-[#0b0e11]">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="StockSmart logo" className="h-8 w-8" />
            <span className="text-base font-bold tracking-tight text-[#FCD535]">
              STOCKSMART
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClass}>
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user && (
            <div className="text-right">
              <p className="text-xs font-semibold text-white">{user.shopName}</p>
              <p className="text-xs text-[#707a8a]">{user.name}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#2b3139] bg-[#1e2329] px-3.5 text-sm font-semibold text-[#eaecef] hover:bg-[#2b3139]"
          >
            <LogOut className="h-4 w-4 text-[#929aa5]" />
            Logout
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#2b3139] bg-[#1e2329] text-[#eaecef] md:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#2b3139] bg-[#0b0e11] px-4 py-4 md:hidden">
          {user && (
            <div className="mb-3 rounded-lg border border-[#2b3139] bg-[#1e2329] p-3">
              <p className="text-sm font-semibold text-white">{user.shopName}</p>
              <p className="text-xs text-[#707a8a]">
                {user.name} · {user.email}
              </p>
            </div>
          )}
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={linkClass}
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-md bg-[#FCD535] px-4 text-sm font-semibold text-[#181a20] hover:bg-[#f0b90b]"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
