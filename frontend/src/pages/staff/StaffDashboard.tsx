import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { complaintService } from '../../services/complaintService';
import { Complaint } from '../../types';
import { StatCard } from '../../components/common/StatCard';
import { ComplaintTable } from '../../components/complaints/ComplaintTable';
import {
  Wrench,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ClipboardList,
  History,
  Star,
  MapPin,
} from 'lucide-react';

export const StaffDashboard: React.FC = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [stats, setStats] = useState({
    assigned: 0,
    inProgress: 0,
    resolved: 0,
    overdue: 0,
    reopened: 0,
  });

  const navigate = useNavigate();
  const staff = user?.staffProfile;

  const loadStaffData = async () => {
    try {
      setLoading(true);
      const res = await complaintService.getComplaints({ assignedOnly: true, limit: 10 });
      if (res && res.data) {
        setComplaints(res.data);
        const assigned = res.data.filter((c: Complaint) => c.status === 'ASSIGNED').length;
        const inProgress = res.data.filter((c: Complaint) => c.status === 'IN_PROGRESS').length;
        const resolved = res.data.filter((c: Complaint) => c.status === 'RESOLVED' || c.status === 'CLOSED').length;
        const reopened = res.data.filter((c: Complaint) => c.status === 'REOPENED').length;
        setStats({ assigned, inProgress, resolved, overdue: 0, reopened });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaffData();
  }, []);

  // Reopened alert
  const reopenedTickets = complaints.filter((c) => c.status === 'REOPENED');

  return (
    <div className="space-y-8">
      {/* Header Greeting Banner */}
      <div className="bg-gradient-to-r from-vit-900 via-vit-800 to-vit-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xs uppercase tracking-wider font-semibold px-3 py-1 rounded-full bg-white/10 text-blue-200 border border-white/20 inline-block">
            {staff?.department?.name || 'Maintenance Department'} • {staff?.shift}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Work Orders Dispatch Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 max-w-xl font-light">
            Welcome back, {staff?.fullName || user?.fullName || 'Technician'}. Manage assigned repairs and submit resolution proofs.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 flex items-center gap-4 text-xs">
          <div>
            <span className="text-blue-200 block">Performance Rating</span>
            <span className="text-xl font-bold text-amber-300">⭐ {staff?.rating || 4.9} / 5.0</span>
          </div>
          <div className="border-l border-white/20 pl-4">
            <span className="text-blue-200 block">Active Tasks</span>
            <span className="text-xl font-bold text-white font-mono">{stats.assigned + stats.inProgress}</span>
          </div>
        </div>
      </div>

      {/* Urgent Reopened Banner */}
      {reopenedTickets.length > 0 && (
        <div className="p-4 bg-orange-50 border border-orange-200 rounded-2xl flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-orange-950 uppercase tracking-wide">
                Urgent Action: Complaint Reopened by Resident
              </h4>
              <p className="text-xs text-orange-800 mt-0.5">
                {reopenedTickets[0].complaintCode}: Problem persists in {reopenedTickets[0].hostelBlock} Room {reopenedTickets[0].roomNumber}.
              </p>
            </div>
          </div>
          <Link
            to={`/staff/complaints/${reopenedTickets[0].id}`}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-lg whitespace-nowrap transition-colors"
          >
            Inspect Reopened Job
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          title="Assigned to Me"
          value={stats.assigned}
          subtitle="Awaiting start"
          icon={Clock}
          iconBgColor="bg-blue-50"
          iconColor="text-blue-700"
          onClick={() => navigate('/staff/complaints?status=ASSIGNED')}
        />
        <StatCard
          title="In Progress"
          value={stats.inProgress}
          subtitle="Active on-site"
          icon={Wrench}
          iconBgColor="bg-indigo-50"
          iconColor="text-indigo-700"
          onClick={() => navigate('/staff/complaints?status=IN_PROGRESS')}
        />
        <StatCard
          title="Resolved"
          value={stats.resolved}
          subtitle="Completed jobs"
          icon={CheckCircle2}
          iconBgColor="bg-emerald-50"
          iconColor="text-emerald-700"
          onClick={() => navigate('/staff/history')}
        />
        <StatCard
          title="Reopened by Student"
          value={stats.reopened}
          subtitle="Needs re-inspection"
          icon={AlertTriangle}
          iconBgColor="bg-orange-50"
          iconColor="text-orange-700"
          onClick={() => navigate('/staff/complaints?status=REOPENED')}
        />
      </div>

      {/* Active Work Orders */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">My Assigned Work Orders</h3>
            <p className="text-xs text-slate-500">Active maintenance tickets allocated to your shift</p>
          </div>
          <Link
            to="/staff/complaints"
            className="text-xs font-semibold text-vit-700 hover:text-vit-900"
          >
            View All Work Orders →
          </Link>
        </div>

        <ComplaintTable complaints={complaints} role="STAFF" isLoading={loading} />
      </div>
    </div>
  );
};
