import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { VitLogo } from '../common/VitLogo';
import { useAuth } from '../../context/AuthContext';
import {
  LogIn,
  Search,
  Menu,
  X,
  User,
  LayoutDashboard,
  HelpCircle,
  Info,
  Home,
  PlusCircle,
} from 'lucide-react';

export const PublicNavbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [trackCode, setTrackCode] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackCode.trim()) {
      navigate(`/track/${encodeURIComponent(trackCode.trim().toUpperCase())}`);
    }
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ADMIN':
        return '/admin/dashboard';
      case 'STAFF':
        return '/staff/dashboard';
      default:
        return '/student/dashboard';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3">
            <VitLogo size="md" />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/"
              className={`transition-colors hover:text-vit-700 ${
                location.pathname === '/' ? 'text-vit-800 font-semibold' : 'text-slate-600'
              }`}
            >
              Home
            </Link>
            <Link
              to="/about"
              className={`transition-colors hover:text-vit-700 ${
                location.pathname === '/about' ? 'text-vit-800 font-semibold' : 'text-slate-600'
              }`}
            >
              About & Guidelines
            </Link>
            <Link
              to="/help"
              className={`transition-colors hover:text-vit-700 ${
                location.pathname === '/help' ? 'text-vit-800 font-semibold' : 'text-slate-600'
              }`}
            >
              Help & FAQs
            </Link>
          </nav>

          {/* Public Track Code Form + Login CTA */}
          <div className="hidden lg:flex items-center gap-4">
            <form onSubmit={handleTrackSubmit} className="relative">
              <input
                type="text"
                placeholder="Track ID (e.g. HC-2026-0001)"
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                className="w-56 pl-8 pr-3 py-1.5 text-xs rounded-full border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-vit-600 focus:border-transparent uppercase font-mono"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            {user ? (
              <Link
                to={getDashboardPath()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-vit-900 hover:bg-vit-800 rounded-lg shadow-2xs transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                Go to Dashboard
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login?role=STUDENT"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-vit-800 bg-vit-50 hover:bg-vit-100 border border-vit-200 rounded-lg transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Report Issue
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold text-white bg-vit-900 hover:bg-vit-800 rounded-lg shadow-2xs transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  Login to Portal
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <form onSubmit={handleTrackSubmit} className="relative pb-2">
            <input
              type="text"
              placeholder="Track ID (e.g. HC-2026-0001)"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:bg-white uppercase font-mono"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 -mt-1" />
          </form>

          <Link
            to="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            <Home className="w-4 h-4 text-vit-700" />
            Home
          </Link>
          <Link
            to="/about"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            <Info className="w-4 h-4 text-vit-700" />
            About & Guidelines
          </Link>
          <Link
            to="/help"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            <HelpCircle className="w-4 h-4 text-vit-700" />
            Help & FAQs
          </Link>

          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <Link
                to={getDashboardPath()}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 text-xs font-semibold text-white bg-vit-900 rounded-lg"
              >
                <LayoutDashboard className="w-4 h-4" />
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login?role=STUDENT"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2 text-xs font-semibold text-vit-800 bg-vit-50 border border-vit-200 rounded-lg"
                >
                  <PlusCircle className="w-4 h-4" />
                  Submit a Complaint
                </Link>
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full py-2 text-xs font-semibold text-white bg-vit-900 rounded-lg"
                >
                  <LogIn className="w-4 h-4" />
                  Portal Login
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
