import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { complaintService } from '../../services/complaintService';
import { AnalyticsSummary, Complaint, Staff } from '../../types';
import { StatCard } from '../../components/common/StatCard';
import { ComplaintTable } from '../../components/complaints/ComplaintTable';
import { AssignmentModal } from '../../components/complaints/AssignmentModal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { useToast } from '../../context/ToastContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import {
  ClipboardList,
  Clock,
  UserCheck,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Flame,
  BarChart3,
  Users,
  Shield,
  Layers,
  ArrowRight,
  TrendingUp,
  FileSpreadsheet,
  Building,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<AnalyticsSummary | null>(null);
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);

  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [metricsData, complaintsData] = await Promise.all([
        adminService.getMetrics(),
        complaintService.getComplaints({ limit: 6 }),
      ]);
      setMetrics(metricsData);
      if (complaintsData && complaintsData.data) {
        setRecentComplaints(complaintsData.data);
      }
    } catch (err: any) {
      console.error('Failed to load admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleAssignSuccess = async (data: any) => {
    try {
      await complaintService.assignStaff(data.complaintId, {
        staffId: data.staffId,
        expectedCompletionDate: data.expectedCompletionDate,
        priority: data.priority,
        adminNotes: data.adminNotes,
      });
      success('Technician Assigned', 'Staff member and student have been notified.');
      loadDashboardData();
    } catch (err: any) {
      toastError('Assignment Failed', err.response?.data?.message || err.message);
    }
  };

  const COLORS = ['#0066cc', '#0c8fe9', '#36abf7', '#7cc7fb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
  const STATUS_COLORS: Record<string, string> = {
    'Pending Review': '#f59e0b',
    Assigned: '#3b82f6',
    'In Progress': '#6366f1',
    Resolved: '#10b981',
    Closed: '#64748b',
    Reopened: '#f97316',
    Rejected: '#ef4444',
  };

  // Unassigned Critical emergency issues queue (requires immediate technician dispatch)
  const criticalUnassignedComplaints = recentComplaints.filter(
    (c) =>
      c.priority === 'CRITICAL' &&
      !['CLOSED', 'RESOLVED', 'REJECTED', 'ASSIGNED', 'IN_PROGRESS'].includes(c.status) &&
      !c.assignedStaffId
  );

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider font-bold text-vit-700 bg-vit-50 px-3 py-1 rounded-full border border-vit-200">
            Hostel Administration & Facilities Control
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
            Executive Maintenance Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time analytics, critical queue monitoring, and staff assignment management across all hostel blocks.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => navigate('/admin/assignments')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-vit-900 hover:bg-vit-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md"
          >
            <UserCheck className="w-4 h-4" />
            Assignment Queue
          </button>
          <button
            onClick={() => navigate('/admin/reports')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold transition-colors shadow-2xs"
          >
            <BarChart3 className="w-4 h-4 text-vit-700" />
            Generate Reports
          </button>
        </div>
      </div>

      {/* Dynamic Critical Priority Emergency Alert Bar */}
      {criticalUnassignedComplaints.length > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center justify-between gap-4 shadow-sm animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-600 text-white flex items-center justify-center flex-shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-red-950 uppercase tracking-wide">
                Critical Priority Emergency Attention ({criticalUnassignedComplaints.length})
              </h4>
              <p className="text-xs text-red-800 mt-0.5">
                {criticalUnassignedComplaints[0].complaintCode}: {criticalUnassignedComplaints[0].title} in {criticalUnassignedComplaints[0].hostelBlock} Room {criticalUnassignedComplaints[0].roomNumber}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedComplaint(criticalUnassignedComplaints[0]);
              setIsAssignModalOpen(true);
            }}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg whitespace-nowrap transition-colors"
          >
            Dispatch Technician Now
          </button>
        </div>
      )}

      {/* KPI Stat Cards */}
      {metrics && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard
            title="Total Complaints"
            value={metrics.total}
            subtitle="Campus wide"
            icon={ClipboardList}
            iconBgColor="bg-blue-50"
            iconColor="text-blue-700"
            onClick={() => navigate('/admin/complaints')}
          />
          <StatCard
            title="Pending Review"
            value={metrics.pending}
            subtitle="Needs assignment"
            icon={Clock}
            iconBgColor="bg-amber-50"
            iconColor="text-amber-700"
            onClick={() => navigate('/admin/assignments')}
          />
          <StatCard
            title="In Progress"
            value={metrics.inProgress}
            subtitle="On-site work"
            icon={Wrench}
            iconBgColor="bg-indigo-50"
            iconColor="text-indigo-700"
            onClick={() => navigate('/admin/complaints?status=IN_PROGRESS')}
          />
          <StatCard
            title="Resolved & Closed"
            value={metrics.resolved + metrics.closed}
            subtitle={`${metrics.resolutionRate}% SLA Met`}
            icon={CheckCircle2}
            iconBgColor="bg-emerald-50"
            iconColor="text-emerald-700"
            onClick={() => navigate('/admin/complaints?status=RESOLVED')}
          />
          <StatCard
            title="Overdue SLA"
            value={metrics.overdue}
            subtitle="> 48h resolution"
            icon={AlertTriangle}
            iconBgColor="bg-rose-50"
            iconColor="text-rose-700"
          />
          <StatCard
            title="Avg Turnaround"
            value={`${metrics.avgResolutionHours}h`}
            subtitle={`⭐ ${metrics.avgSatisfaction} Rating`}
            icon={TrendingUp}
            iconBgColor="bg-purple-50"
            iconColor="text-purple-700"
          />
        </div>
      )}

      {/* Analytics Visualizations Grid */}
      {metrics && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Complaints by Category Bar Chart */}
          <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Complaints Volume by Category
                </h3>
                <p className="text-xs text-slate-500">Distribution across maintenance domains</p>
              </div>
              <span className="text-xs font-semibold text-vit-700 bg-vit-50 px-2.5 py-1 rounded-lg border border-vit-200">
                {metrics.byCategory.length} Categories
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.byCategory} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                      border: 'none',
                    }}
                  />
                  <Bar dataKey="count" fill="#0066cc" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Status Distribution Donut Chart */}
          <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xl space-y-4">
            <div className="border-b border-slate-100 pb-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Status Breakdown
              </h3>
              <p className="text-xs text-slate-500">Active vs completed tickets</p>
            </div>

            <div className="h-56 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.byStatus.filter((s) => s.count > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="count"
                    nameKey="status"
                  >
                    {metrics.byStatus.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={STATUS_COLORS[entry.status] || COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-100 max-h-28 overflow-y-auto text-xs">
              {metrics.byStatus
                .filter((s) => s.count > 0)
                .map((item) => (
                  <div key={item.status} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[item.status] || '#0066cc' }}
                      />
                      <span className="text-slate-600 text-[11px]">{item.status}</span>
                    </div>
                    <span className="font-bold text-slate-900 font-mono text-[11px]">{item.count}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Hostel Block Distribution */}
      {metrics && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Complaints Volume by Hostel Block
              </h3>
              <p className="text-xs text-slate-500">Compare maintenance load across residences</p>
            </div>
            <Building className="w-5 h-5 text-slate-400" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {metrics.byHostelBlock.map((block) => (
              <div
                key={block.block}
                className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-center"
              >
                <span className="text-xs font-bold text-slate-900 block truncate">{block.block}</span>
                <p className="text-xl font-black text-vit-700 mt-1 font-mono">{block.count}</p>
                <span className="text-[10px] text-slate-400">Total Tickets</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Complaints Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Complaints Queue</h3>
            <p className="text-xs text-slate-500">Latest incoming maintenance requests</p>
          </div>
          <Link
            to="/admin/complaints"
            className="text-xs font-semibold text-vit-700 hover:text-vit-900 flex items-center gap-1"
          >
            View All Complaints <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <ComplaintTable
          complaints={recentComplaints}
          role="ADMIN"
          isLoading={loading}
          onAssign={(complaint) => {
            setSelectedComplaint(complaint);
            setIsAssignModalOpen(true);
          }}
        />
      </div>

      {/* Assignment Modal */}
      <AssignmentModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        complaint={selectedComplaint}
        onAssignSuccess={handleAssignSuccess}
      />
    </div>
  );
};
