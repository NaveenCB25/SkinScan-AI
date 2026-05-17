/**
 * Navbar.jsx — Top navigation bar with auth state awareness
 */

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 glass-card rounded-none border-x-0 border-t-0 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-glow group-hover:shadow-glow-lg transition-all duration-300">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1 1 .028 2.664-1.408 2.42l-1.494-.304a15.773 15.773 0 01-8.6 0l-1.494.304c-1.436.244-2.408-1.42-1.408-2.42L5 14.5" />
              </svg>
            </div>
            <span className="font-bold text-lg tracking-tight">
              <span className="gradient-text">SkinScan</span>
              <span className="text-slate-300"> AI</span>
            </span>
          </Link>

          {/* Navigation */}
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {/* New Scan button */}
              <Link
                to="/scan"
                className={`btn-primary py-2 px-4 text-sm ${location.pathname === '/scan' ? 'opacity-75' : ''}`}
              >
                <span className="hidden sm:inline">+ New Scan</span>
                <span className="sm:hidden">Scan</span>
              </Link>

              {/* Dashboard link */}
              <Link
                to="/dashboard"
                className={`hidden sm:block btn-ghost py-2 px-4 text-sm ${location.pathname === '/dashboard' ? 'text-teal-400 border-teal-500/50' : ''}`}
              >
                Dashboard
              </Link>

              {/* User menu */}
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-sm font-medium text-slate-200">{user?.username}</span>
                  <span className="text-xs text-slate-500 truncate max-w-[140px]">{user?.email}</span>
                </div>
                <button
                  onClick={handleLogout}
                  id="logout-btn"
                  className="w-9 h-9 rounded-xl bg-white/5 hover:bg-red-500/15 border border-white/10 hover:border-red-500/30 flex items-center justify-center text-slate-400 hover:text-red-400 transition-all duration-200"
                  title="Logout"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                  </svg>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="btn-ghost py-2 px-4 text-sm">Login</Link>
              <Link to="/register" className="btn-primary py-2 px-4 text-sm">Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
