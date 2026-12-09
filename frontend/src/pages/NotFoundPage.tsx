import React from 'react';
import { Link } from 'react-router-dom';
import { VitLogo } from '../components/common/VitLogo';
import { Home, ArrowLeft, HelpCircle } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6">
        <VitLogo size="md" className="justify-center" />

        <div className="space-y-2">
          <span className="font-mono text-4xl font-extrabold text-vit-700">404</span>
          <h1 className="text-xl font-bold text-slate-900">Page Not Found</h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            The page you requested does not exist or has been moved within the VIT Chennai Hostel Portal.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-vit-900 hover:bg-vit-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-2xs"
          >
            <Home className="w-4 h-4" />
            Home Portal
          </Link>
          <Link
            to="/help"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
            Help Desk
          </Link>
        </div>
      </div>
    </div>
  );
};
