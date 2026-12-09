import React from 'react';
import { Link } from 'react-router-dom';
import { VitLogo } from '../common/VitLogo';
import { Phone, Mail, MapPin, ShieldAlert, Clock, ExternalLink } from 'lucide-react';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          {/* Col 1: University Brand & Info */}
          <div className="space-y-4">
            <VitLogo size="md" variant="white" />
            <p className="text-xs text-slate-400 leading-relaxed mt-2">
              Official centralized hostel complaint resolution and maintenance tracking platform for VIT Chennai campus residents, wardens, and facilities management.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <MapPin className="w-4 h-4 text-vit-400 flex-shrink-0" />
              <span>Vandalur - Kelambakkam Road, Chennai - 600 127</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home Portal
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Maintenance SLAs
                </Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-white transition-colors">
                  Help Desk & FAQs
                </Link>
              </li>
              <li>
                <Link to="/login?role=STUDENT" className="hover:text-white transition-colors">
                  Student Login
                </Link>
              </li>
              <li>
                <Link to="/login?role=STAFF" className="hover:text-white transition-colors">
                  Staff & Technician Login
                </Link>
              </li>
              <li>
                <Link to="/login?role=ADMIN" className="hover:text-white transition-colors">
                  Hostel Administration Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Maintenance SLAs */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Standard Turnaround SLAs
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="text-red-400 font-semibold">Critical Emergencies</span>
                <span className="font-mono text-slate-300">&lt; 4 Hours</span>
              </li>
              <li className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="text-amber-400 font-semibold">High Priority Issues</span>
                <span className="font-mono text-slate-300">&lt; 12 Hours</span>
              </li>
              <li className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="text-sky-400 font-semibold">Medium Issues</span>
                <span className="font-mono text-slate-300">&lt; 24 Hours</span>
              </li>
              <li className="flex items-center justify-between pb-1.5">
                <span className="text-slate-400">General Maintenance</span>
                <span className="font-mono text-slate-300">&lt; 48 Hours</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Emergency Contacts */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              Campus Emergency Helplines
            </h4>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
                <p className="text-[11px] text-slate-400">Hostel Office Control Desk</p>
                <p className="font-bold text-white font-mono mt-0.5">+91 44 3993 1000 / 1111</p>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60">
                <p className="text-[11px] text-slate-400">24x7 Campus Security / Health Center</p>
                <p className="font-bold text-white font-mono mt-0.5">+91 44 3993 1200 / 108</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} VIT Chennai. All Rights Reserved. Hostel Complaint Management Portal.</p>
          <div className="flex items-center gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Use</span>
            <span>Security Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
