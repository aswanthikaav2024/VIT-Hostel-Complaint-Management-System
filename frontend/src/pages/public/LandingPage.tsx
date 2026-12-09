import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { publicService } from '../../services/publicService';
import { Category } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  Bed,
  Hammer,
  Zap,
  Droplets,
  Utensils,
  Wifi,
  Sparkles,
  Shield,
  FileQuestion,
  Search,
  ArrowRight,
  CheckCircle2,
  Clock,
  Wrench,
  UserCheck,
  FileText,
  ChevronRight,
  HelpCircle,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [trackCode, setTrackCode] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        const catsData = await publicService.getCategories();
        if (catsData) setCategories(catsData);
      } catch (err) {
        console.error('Failed to load landing data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackCode.trim()) {
      navigate(`/track/${encodeURIComponent(trackCode.trim().toUpperCase())}`);
    }
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Bed':
        return Bed;
      case 'Hammer':
        return Hammer;
      case 'Zap':
        return Zap;
      case 'Droplets':
        return Droplets;
      case 'Utensils':
        return Utensils;
      case 'Wifi':
        return Wifi;
      case 'Sparkles':
        return Sparkles;
      case 'Shield':
        return Shield;
      default:
        return FileQuestion;
    }
  };

  const workflowSteps = [
    {
      step: '1',
      title: 'Submit Complaint',
      desc: 'Resident logs issue with room details, category, description, and priority urgency.',
      icon: FileText,
    },
    {
      step: '2',
      title: 'Admin Reviews',
      desc: 'Hostel warden office validates the maintenance request and sets turnaround SLA.',
      icon: Clock,
    },
    {
      step: '3',
      title: 'Staff Assigned',
      desc: 'Specialized electrician, plumber, network technician, or mess supervisor is allocated.',
      icon: UserCheck,
    },
    {
      step: '4',
      title: 'Issue Resolved',
      desc: 'Maintenance technician performs on-site repair, updates work notes, and marks resolved.',
      icon: Wrench,
    },
    {
      step: '5',
      title: 'Student Confirms',
      desc: 'Resident verifies resolution quality, provides 5-star feedback, or reopens if needed.',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="bg-white text-slate-900 min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-vit-950 via-vit-900 to-navy-900 text-white pt-16 pb-20 lg:pt-24 lg:pb-28">
        {/* Subtle grid backdrop */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:32px_32px]" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold tracking-wide text-blue-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            VIT CHENNAI • HOSTEL ADMINISTRATION
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight uppercase">
            Hostel Complaint <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-sky-200 to-white">
              Management Portal
            </span>
          </h1>

          <p className="text-xl sm:text-2xl font-bold text-blue-200 tracking-wide">
            "Report. Track. Resolve."
          </p>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed font-light">
            A centralized portal for students to submit hostel complaints, track resolution progress, and ensure timely maintenance.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to={user ? (user.role === 'ADMIN' ? '/admin/dashboard' : user.role === 'STAFF' ? '/staff/dashboard' : '/student/dashboard') : '/login'}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-vit-900 bg-white hover:bg-slate-100 transition-all shadow-lg hover:shadow-xl hover:scale-102"
            >
              {user ? 'Go to Dashboard' : 'Login to Portal'}
              <ArrowRight className="w-4 h-4 text-vit-800" />
            </Link>

            <Link
              to={user ? (user.role === 'STUDENT' ? '/student/complaints/new' : '/student/dashboard') : '/login?role=STUDENT'}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-vit-600 hover:bg-vit-500 border border-vit-400/40 transition-all shadow-lg hover:shadow-xl"
            >
              <FileText className="w-4 h-4" />
              Report a Complaint
            </Link>

            <Link
              to="/about"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider text-blue-100 bg-white/10 hover:bg-white/20 border border-white/20 transition-all"
            >
              <HelpCircle className="w-4 h-4" />
              Learn More
            </Link>
          </div>

          {/* Public Quick Tracker */}
          <div className="pt-4 max-w-md mx-auto">
            <form
              onSubmit={handleTrack}
              className="flex items-center bg-white/10 backdrop-blur-md p-1.5 rounded-xl border border-white/20 shadow-inner"
            >
              <Search className="w-4 h-4 text-blue-300 ml-3 flex-shrink-0" />
              <input
                type="text"
                placeholder="Enter Complaint ID (e.g. HC-2026-0009)..."
                value={trackCode}
                onChange={(e) => setTrackCode(e.target.value)}
                className="w-full bg-transparent px-3 py-2 text-xs text-white placeholder-blue-300/70 focus:outline-none uppercase font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-vit-500 hover:bg-vit-400 text-white text-xs font-bold rounded-lg transition-colors flex-shrink-0"
              >
                Track
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Complaint Categories Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-vit-700 bg-vit-50 px-3 py-1 rounded-full border border-vit-200">
            Maintenance Areas
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-3">
            Complaint Categories
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2">
            Institutional response teams for all resident room, electrical, plumbing, mess, and network requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => {
            const Icon = getCategoryIcon(cat.icon);
            return (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs hover:shadow-md hover:border-vit-400 transition-all duration-200 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-vit-50 border border-vit-100 text-vit-700 flex items-center justify-center group-hover:bg-vit-900 group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {cat.department?.code || 'MAINT'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 group-hover:text-vit-800 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>

                  {/* Subcategories preview */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {cat.subcategories?.slice(0, 4).map((sub) => (
                      <span
                        key={sub.id}
                        className="text-[10px] font-medium bg-slate-50 text-slate-600 px-2 py-0.5 rounded border border-slate-200/80"
                      >
                        {sub.name}
                      </span>
                    ))}
                    {cat.subcategories && cat.subcategories.length > 4 && (
                      <span className="text-[10px] font-medium text-vit-700 px-1 py-0.5">
                        +{cat.subcategories.length - 4} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">
                    {cat.department?.name || 'Department'}
                  </span>
                  <Link
                    to={user ? '/student/complaints/new' : '/login?role=STUDENT'}
                    className="font-semibold text-vit-700 hover:text-vit-900 flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                  >
                    Report Issue <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works Section (5 Steps) */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-vit-700 bg-white px-3 py-1 rounded-full border border-slate-200">
              Structured Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-3">
              How It Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              From submission to student confirmation, every stage of resolution is tracked.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {workflowSteps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-3 relative group hover:border-vit-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-vit-900 text-white flex items-center justify-center shadow-2xs font-bold text-xs">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-mono text-lg font-black text-slate-300 group-hover:text-vit-600 transition-colors">
                      0{item.step}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-900">{item.title}</h3>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Campus Coverage Banner */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-vit-900 to-vit-800 rounded-3xl p-8 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left max-w-xl">
            <span className="text-xs uppercase tracking-wider font-semibold px-3 py-1 rounded-full bg-white/10 text-blue-200 border border-white/20 inline-block">
              Hostel Blocks Coverage
            </span>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Men's Hostels (A, D1, D2, E) & Women's Hostels (B, C)
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 font-light leading-relaxed">
              Dedicated maintenance response for all resident blocks with emergency priority support.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              to="/login?role=STUDENT"
              className="px-5 py-2.5 bg-white text-vit-900 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-slate-100 transition-all shadow-md"
            >
              Student Portal
            </Link>
            <Link
              to="/help"
              className="px-5 py-2.5 bg-vit-700/60 text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-vit-700 border border-white/20 transition-all"
            >
              Help & FAQs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
