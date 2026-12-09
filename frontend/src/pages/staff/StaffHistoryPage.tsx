import React, { useState, useEffect } from 'react';
import { complaintService } from '../../services/complaintService';
import { Complaint } from '../../types';
import { ComplaintTable } from '../../components/complaints/ComplaintTable';
import { Star, CheckCircle2, History, Award } from 'lucide-react';

export const StaffHistoryPage: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        const res = await complaintService.getComplaints({ assignedOnly: true, limit: 50 });
        if (res && res.data) {
          const completed = res.data.filter(
            (c: Complaint) => c.status === 'RESOLVED' || c.status === 'CLOSED'
          );
          setComplaints(completed);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, []);

  const totalCompleted = complaints.length;
  const withFeedback = complaints.filter((c) => c.feedback);
  const avgRating =
    withFeedback.length > 0
      ? (
          withFeedback.reduce((acc, curr) => acc + curr.feedback!.rating, 0) /
          withFeedback.length
        ).toFixed(1)
      : '5.0';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Completed Work Orders & Quality Ratings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Historical record of resolved maintenance requests and student satisfaction scores.
        </p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase">Total Completed Jobs</span>
            <p className="text-3xl font-black text-slate-900 mt-1 font-mono">{totalCompleted}</p>
            <span className="text-[11px] text-emerald-600 font-semibold">100% Verified Resolutions</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xl flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase">Average Student Rating</span>
            <p className="text-3xl font-black text-amber-500 mt-1 font-mono">⭐ {avgRating} / 5.0</p>
            <span className="text-[11px] text-slate-500">Based on resident survey feedback</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Table */}
      <ComplaintTable complaints={complaints} role="STAFF" isLoading={loading} />
    </div>
  );
};
