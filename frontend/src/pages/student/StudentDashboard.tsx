import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { complaintService } from '../../services/complaintService';
import { Complaint } from '../../types';
import { StatCard } from '../../components/common/StatCard';
import { ComplaintTable } from '../../components/complaints/ComplaintTable';
import {
  ClipboardList,
  Clock,
  Wrench,
  CheckCircle2,
  PlusCircle,
  Search,
  MessageSquare,
  History,
  AlertTriangle,
  Bell,
  Sparkles,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
  });

  const navigate = useNavigate();
  const student = user?.studentProfile;

  const fetchStudentComplaints = async () => {
    try {
      setLoading(true);
      const res = await complaintService.getComplaints({ limit: 50 });
      if (res && res.data) {
        const allList: Complaint[] = res.data;
        setComplaints(allList.slice(0, 5));
        const total = res.pagination?.total || allList.length;
        const pending = allList.filter((c: Complaint) => c.status === 'SUBMITTED' || c.status === 'NEW').length;
        const inProgress = allList.filter((c: Complaint) => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED' || c.status === 'REOPENED').length;
        const resolved = allList.filter((c: Complaint) => c.status === 'RESOLVED').length;
        const closed = allList.filter((c: Complaint) => c.status === 'CLOSED').length;

        setStats({ total, pending, inProgress, resolved, closed });
      }
    } catch (err) {
      console.error('Failed to load student complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentComplaints();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Find any resolved complaints that need verification
  const pendingFeedbackComplaints = complaints.filter((c) => c.status === 'RESOLVED');

  const studentName = student?.fullName || user?.fullName || 'ASWANTHIKA';
  const regNo = student?.registerNumber || user?.username || '24BRS1333';

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-vit-900 via-vit-800 to-vit-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 skew-x-12 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-wider font-semibold px-3 py-1 rounded-full bg-white/10 text-blue-200 border border-white/20 inline-block">
                {student ? `${student.hostelBlock} • Room ${student.roomNumber}` : 'A Block (Men) • Room 304'}
              </span>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30">
                {regNo}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {studentName}
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl font-light">
              Manage and track your hostel maintenance complaints from one place with live technician updates.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/student/complaints/new"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-vit-900 font-bold text-xs uppercase tracking-wider hover:bg-slate-100 transition-all shadow-md"
            >
              <PlusCircle className="w-4 h-4 text-vit-700" />
              Register Complaint
            </Link>
          </div>
        </div>
      </div>

      {/* Action Required Banner for Resolved Complaints */}
      {pendingFeedbackComplaints.length > 0 && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wide">
                Action Required: Confirm Resolution
              </h4>
              <p className="text-xs text-emerald-800 mt-0.5">
                Technician marked {pendingFeedbackComplaints[0].complaintCode} as resolved. Please verify the fix and submit your rating.
              </p>
            </div>
          </div>
          <Link
            to={`/student/complaints/${pendingFeedbackComplaints[0].id}`}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg whitespace-nowrap transition-colors"
          >
            Verify & Rate
          </Link>
        </div>
      )}

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Registered"
          value={stats.total}
          icon={ClipboardList}
          iconBgColor="bg-blue-50"
          iconColor="text-blue-700"
          onClick={() => navigate('/student/complaints')}
        />
        <StatCard
          title="Pending Review"
          value={stats.pending}
          icon={Clock}
          iconBgColor="bg-amber-50"
          iconColor="text-amber-700"
          onClick={() => navigate('/student/complaints?status=SUBMITTED')}
        />
        <StatCard
          title="In Progress"
          value={stats.inProgress}
          icon={Wrench}
          iconBgColor="bg-indigo-50"
          iconColor="text-indigo-700"
          onClick={() => navigate('/student/complaints?status=IN_PROGRESS')}
        />
        <StatCard
          title="Resolved"
          value={stats.resolved}
          icon={CheckCircle2}
          iconBgColor="bg-emerald-50"
          iconColor="text-emerald-700"
          onClick={() => navigate('/student/complaints?status=RESOLVED')}
        />
        <StatCard
          title="Closed History"
          value={stats.closed}
          icon={History}
          iconBgColor="bg-slate-100"
          iconColor="text-slate-700"
          onClick={() => navigate('/student/complaints?status=CLOSED')}
        />
      </div>

      {/* Quick Actions Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          to="/student/complaints/new"
          className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:border-vit-400 hover:shadow-md transition-all group flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-vit-50 text-vit-700 flex items-center justify-center group-hover:bg-vit-900 group-hover:text-white transition-colors">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">+ Register Issue</p>
            <p className="text-[10px] text-slate-500">Submit new ticket</p>
          </div>
        </Link>

        <Link
          to="/student/complaints"
          className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:border-vit-400 hover:shadow-md transition-all group flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-700 flex items-center justify-center group-hover:bg-vit-900 group-hover:text-white transition-colors">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">My Complaints</p>
            <p className="text-[10px] text-slate-500">Track active tickets</p>
          </div>
        </Link>

        <Link
          to="/student/feedback"
          className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:border-vit-400 hover:shadow-md transition-all group flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-700 flex items-center justify-center group-hover:bg-vit-900 group-hover:text-white transition-colors">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Give Feedback</p>
            <p className="text-[10px] text-slate-500">Rate technician</p>
          </div>
        </Link>

        <Link
          to="/help"
          className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:border-vit-400 hover:shadow-md transition-all group flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-700 flex items-center justify-center group-hover:bg-vit-900 group-hover:text-white transition-colors">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Hostel Help Desk</p>
            <p className="text-[10px] text-slate-500">Emergency & FAQs</p>
          </div>
        </Link>
      </div>

      {/* Recent Complaints Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Complaints</h3>
            <p className="text-xs text-slate-500">Your latest logged maintenance tickets</p>
          </div>
          <Link
            to="/student/complaints"
            className="text-xs font-semibold text-vit-700 hover:text-vit-900 flex items-center gap-1"
          >
            View All ({stats.total}) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <ComplaintTable complaints={complaints} role="STUDENT" isLoading={loading} />
      </div>
    </div>
  );
};
