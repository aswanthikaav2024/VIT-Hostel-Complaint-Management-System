import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { AnalyticsSummary } from '../../types';
import { StatCard } from '../../components/common/StatCard';
import { useToast } from '../../context/ToastContext';
import {
  BarChart3,
  FileSpreadsheet,
  Printer,
  Download,
  Calendar,
  Filter,
  CheckCircle2,
  Clock,
  TrendingUp,
  Award,
  Users,
  Building,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';

export const ReportsAnalyticsPage: React.FC = () => {
  const [metrics, setMetrics] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [exportingCsv, setExportingCsv] = useState<boolean>(false);
  const { success, error: toastError } = useToast();

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true);
        const data = await adminService.getMetrics();
        setMetrics(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  const handleExportCsv = async () => {
    try {
      setExportingCsv(true);
      const blob = await adminService.exportCsv();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `VIT_Chennai_Hostel_Complaints_Report_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      success('CSV Export Downloaded', 'Report exported successfully.');
    } catch (err: any) {
      toastError('Export Failed', err.message);
    } finally {
      setExportingCsv(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const COLORS = ['#0066cc', '#0c8fe9', '#36abf7', '#7cc7fb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-wider font-bold text-vit-700 bg-vit-50 px-3 py-1 rounded-full border border-vit-200">
            Institutional Audit Reports
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
            Reports & Turnaround Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Analyze resolution speeds, SLA compliance percentages, block trends, and staff leaderboard rankings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-2xs transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            Print Report
          </button>

          <button
            onClick={handleExportCsv}
            disabled={exportingCsv}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-vit-900 hover:bg-vit-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md"
          >
            <FileSpreadsheet className="w-4 h-4" />
            {exportingCsv ? 'Exporting...' : 'Download CSV Dataset'}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {metrics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xl space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Resolution Rate %
            </span>
            <p className="text-3xl font-black text-emerald-600">{metrics.resolutionRate}%</p>
            <span className="text-[11px] text-slate-500">SLA Standard Target &gt; 90%</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xl space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Average Turnaround Time
            </span>
            <p className="text-3xl font-black text-vit-700">{metrics.avgResolutionHours} hrs</p>
            <span className="text-[11px] text-slate-500">From submission to resolved</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xl space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Student Satisfaction Score
            </span>
            <p className="text-3xl font-black text-amber-500">⭐ {metrics.avgSatisfaction} / 5.0</p>
            <span className="text-[11px] text-slate-500">Based on verified 5-star ratings</span>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xl space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Overdue Tickets (&gt; 48h)
            </span>
            <p className="text-3xl font-black text-rose-600">{metrics.overdue}</p>
            <span className="text-[11px] text-slate-500">Escalated to Chief Warden</span>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      {metrics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Priority Breakdown */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xl space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Priority Urgency Distribution
              </h3>
              <p className="text-xs text-slate-500">Complaints classified by SLA tier</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.byPriority} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="priority" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#0066cc" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Block Volume */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xl space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Hostel Block Comparison
              </h3>
              <p className="text-xs text-slate-500">Total tickets logged by residential building</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.byHostelBlock} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="block" tick={{ fontSize: 10, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Staff Performance Leaderboard */}
      {metrics && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Staff Technician Performance Leaderboard
              </h3>
              <p className="text-xs text-slate-500">
                Work order throughput, pending queues, and verified student quality ratings
              </p>
            </div>
            <Award className="w-5 h-5 text-amber-500" />
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider font-semibold text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 text-left">Technician</th>
                  <th className="px-6 py-3.5 text-left">Department</th>
                  <th className="px-6 py-3.5 text-center">Total Assigned</th>
                  <th className="px-6 py-3.5 text-center">Resolved</th>
                  <th className="px-6 py-3.5 text-center">Pending Active</th>
                  <th className="px-6 py-3.5 text-right">Student Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {metrics.staffPerformance.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-vit-100 text-vit-800 flex items-center justify-center font-bold text-xs">
                        {st.name.charAt(0)}
                      </div>
                      <span>{st.name}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{st.department}</td>
                    <td className="px-6 py-4 text-center font-mono font-semibold">{st.totalAssigned}</td>
                    <td className="px-6 py-4 text-center font-mono font-bold text-emerald-600">
                      {st.resolvedCount}
                    </td>
                    <td className="px-6 py-4 text-center font-mono font-semibold text-amber-600">
                      {st.pendingCount}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-amber-600 font-mono">
                      ⭐ {st.rating || 4.8} / 5.0
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
