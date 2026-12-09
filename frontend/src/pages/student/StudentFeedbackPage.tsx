import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { complaintService } from '../../services/complaintService';
import { Complaint } from '../../types';
import { FeedbackModal } from '../../components/complaints/FeedbackModal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useToast } from '../../context/ToastContext';
import {
  MessageSquare,
  CheckCircle2,
  Star,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const StudentFeedbackPage: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const { success } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await complaintService.getComplaints({ limit: 50 });
      if (res && res.data) {
        setComplaints(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const awaitingFeedback = complaints.filter(
    (c) => c.status === 'RESOLVED' && !c.feedback
  );
  const ratedComplaints = complaints.filter((c) => c.feedback);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Maintenance Feedback & Quality Ratings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Verify on-site maintenance quality and rate technicians to maintain hostel service excellence.
        </p>
      </div>

      {/* Awaiting Feedback Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
            Awaiting Your Confirmation ({awaitingFeedback.length})
          </h2>
        </div>

        {awaitingFeedback.length === 0 ? (
          <div className="p-6 bg-white rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="font-semibold text-slate-700">All Caught Up!</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              You have no pending resolved tickets waiting for satisfaction rating.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {awaitingFeedback.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-emerald-200/90 p-5 shadow-2xs space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-vit-700 bg-vit-50 px-2.5 py-0.5 rounded border border-vit-200">
                      {c.complaintCode}
                    </span>
                    <StatusBadge status={c.status} size="sm" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm mt-2">{c.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Resolved by {c.assignedStaff?.fullName || 'Technician'} ({c.category?.name})
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    to={`/student/complaints/${c.id}`}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                  >
                    View Details
                  </Link>
                  <button
                    onClick={() => {
                      setSelectedComplaint(c);
                      setIsModalOpen(true);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-2xs"
                  >
                    Rate Service ⭐
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Feedback History */}
      <div className="space-y-4 pt-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
          Your Submitted Ratings ({ratedComplaints.length})
        </h2>

        {ratedComplaints.length === 0 ? (
          <div className="p-6 bg-white rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
            No feedback history yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ratedComplaints.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-vit-700">{c.complaintCode}</span>
                  <div className="flex text-amber-400">
                    {Array.from({ length: c.feedback?.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>

                <h4 className="font-semibold text-slate-900 text-xs">{c.title}</h4>

                {c.feedback?.comments && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 italic">
                    "{c.feedback.comments}"
                  </p>
                )}

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                  <span>Tech: {c.assignedStaff?.fullName || 'Staff'}</span>
                  <span>{new Date(c.feedback?.createdAt || c.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <FeedbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        complaint={selectedComplaint}
        onFeedbackSuccess={() => {
          success('Rating Recorded', 'Thank you for your feedback!');
          loadData();
        }}
      />
    </div>
  );
};
