import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Film, LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '../context/useAuth';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/top-rated', label: 'Top Rated' },
];

export default function Navbar() {
  const [openForPath, setOpenForPath] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const mobileOpen = openForPath === pathname;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    setOpenForPath(null);
    logout();
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `relative px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
      isActive ? 'text-white' : 'text-zinc-400 hover:text-zinc-100'
    }`;

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/[0.08] bg-[#08080a]/90 backdrop-blur-xl shadow-lg shadow-black/40'
          : 'border-b border-white/[0.05] bg-[#08080a]/75 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label="PADAM Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-600/40 bg-gradient-to-br from-red-600/20 to-red-950/40 text-red-500 transition-transform duration-300 group-hover:scale-105 group-hover:border-red-500/70">
            <Film className="h-4.5 w-4.5" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl font-extrabold tracking-[0.18em] text-white transition-colors group-hover:text-red-50">
              PADAM
            </span>
            <span className="text-[9px] font-medium tracking-[0.22em] text-red-500/90 uppercase">
              Watch · Rate · Review
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Main Navigation">
          {navLinks.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute inset-x-3 -bottom-[19px] h-[2px] rounded-full bg-red-600 shadow-[0_0_10px_rgba(220,38,38,0.8)]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Auth / User Controls */}
        <div className="hidden items-center gap-3 md:flex">
          {isLoading ? (
            <div className="h-9 w-40 animate-pulse rounded-lg bg-white/[0.06]" aria-hidden="true" />
          ) : isAuthenticated && user ? (
            <>
              <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm font-medium text-zinc-200">
                <span className="h-2 w-2 rounded-full bg-red-500" aria-hidden="true" />
                <span>{user.username}</span>
              </span>
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-red-600/15 text-white border border-red-600/35'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                  }`
                }
              >
                <User className="h-4 w-4 text-red-500" />
                <span>Profile</span>
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-zinc-300 transition-colors duration-200 hover:border-red-500/40 hover:bg-red-600/15 hover:text-white"
              >
                <LogOut className="h-4 w-4 text-red-400" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-300 transition-colors duration-200 hover:bg-white/[0.06] hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-red-950/50 transition-all duration-200 hover:bg-red-500 hover:shadow-red-900/60 active:scale-[0.98]"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setOpenForPath((prev) => (prev === pathname ? null : pathname))}
          className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] p-2 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-white/[0.07] bg-[#0c0c10] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-red-600/15 text-white border border-red-600/30'
                      : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {isAuthenticated && user ? (
            <div className="mt-4 space-y-2.5 border-t border-white/[0.07] pt-4">
              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-zinc-300">
                <span>Signed in as</span>
                <span className="font-semibold text-white">{user.username}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/profile"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08]"
                >
                  <User className="h-4 w-4 text-red-500" />
                  <span>Profile</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-500"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/[0.07] pt-4">
              <Link
                to="/login"
                className="rounded-lg border border-white/10 bg-white/[0.04] py-2.5 text-center text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08]"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-red-600 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-red-500"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
