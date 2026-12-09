import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { complaintService } from '../../services/complaintService';
import { Complaint } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { ComplaintTimeline } from '../../components/complaints/ComplaintTimeline';
import { ComplaintActivityLog } from '../../components/complaints/ComplaintActivityLog';
import { FeedbackModal } from '../../components/complaints/FeedbackModal';
import { ReopenModal } from '../../components/complaints/ReopenModal';
import { useToast } from '../../context/ToastContext';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Building,
  User,
  Phone,
  Wrench,
  Clock,
  CheckCircle2,
  RotateCcw,
  Star,
  FileImage,
  AlertTriangle,
} from 'lucide-react';

export const ComplaintDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState<boolean>(false);
  const [isReopenModalOpen, setIsReopenModalOpen] = useState<boolean>(false);

  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const fetchComplaint = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await complaintService.getComplaintById(Number(id));
      setComplaint(data);
    } catch (err: any) {
      toastError('Failed to load complaint details', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const handleReopen = async (reason: string) => {
    if (!complaint) return;
    try {
      await complaintService.reopenComplaint(complaint.id, reason);
      success('Complaint Reopened', 'Maintenance supervisor notified urgently.');
      fetchComplaint();
    } catch (err: any) {
      toastError('Failed to reopen complaint', err.message);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-12">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 animate-pulse space-y-6">
          <div className="h-8 bg-slate-100 rounded w-1/3" />
          <div className="h-24 bg-slate-100 rounded-xl" />
          <div className="h-48 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="max-w-md mx-auto text-center py-16">
        <h2 className="text-lg font-bold text-slate-800">Complaint Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">The requested complaint record does not exist.</p>
        <Link
          to="/student/complaints"
          className="mt-4 inline-block px-4 py-2 bg-vit-900 text-white rounded-lg text-xs font-semibold"
        >
          Back to Complaints
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/student/complaints"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-vit-700 hover:text-vit-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Complaints
        </Link>

        {/* Student Resolution Actions (If Resolved) */}
        {complaint.status === 'RESOLVED' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsReopenModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-bold transition-colors shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Not Fixed (Reopen)
            </button>
            <button
              onClick={() => setIsFeedbackModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md"
            >
              <CheckCircle2 className="w-4 h-4" />
              Confirm & Rate Service
            </button>
          </div>
        )}
      </div>

      {/* Main Complaint Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-bold text-vit-700 bg-vit-50 px-3 py-1 rounded-lg border border-vit-200">
                {complaint.complaintCode}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                Category: <strong>{complaint.category?.name}</strong> {complaint.subcategory ? `• ${complaint.subcategory.name}` : ''}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {complaint.title}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <PriorityBadge priority={complaint.priority} size="md" />
            <StatusBadge status={complaint.status} size="md" />
          </div>
        </div>

        {/* Visual Lifecycle Stepper Timeline */}
        <div className="bg-slate-50/70 p-6 rounded-2xl border border-slate-200/80">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
            Complaint Lifecycle Progress
          </h3>
          <ComplaintTimeline complaint={complaint} />
        </div>

        {/* Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Left Column: Issue Details */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Complaint Information
            </h3>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-3">
              <div>
                <span className="text-slate-400 block mb-1">Detailed Description:</span>
                <p className="text-slate-800 leading-relaxed whitespace-pre-wrap font-normal">
                  {complaint.description}
                </p>
              </div>

              {/* Dynamic Mess info if available */}
              {(complaint.messName || complaint.foodType) && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 bg-amber-50/50 p-2.5 rounded-xl border border-amber-200/60">
                  <div>
                    <span className="text-amber-800 font-semibold block">Mess Facility:</span>
                    <span className="font-bold text-slate-900">{complaint.messName || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-amber-800 font-semibold block">Food Type:</span>
                    <span className="font-bold text-slate-900">{complaint.foodType || 'N/A'}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60">
                <div>
                  <span className="text-slate-400 block">Hostel Block:</span>
                  <span className="font-semibold text-slate-900">{complaint.hostelBlock}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Room Number:</span>
                  <span className="font-semibold text-slate-900">{complaint.roomNumber}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60">
                <div>
                  <span className="text-slate-400 block">Preferred Slot:</span>
                  <span className="font-semibold text-slate-900">{complaint.preferredSlot || 'Anytime'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Contact Phone:</span>
                  <span className="font-semibold text-slate-900 font-mono">{complaint.contactPhone || '+91 98401 23456'}</span>
                </div>
              </div>
            </div>

            {/* Resident Student Profile Card */}
            <div className="p-4 bg-vit-50/50 rounded-2xl border border-vit-200/80 text-xs space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-vit-900 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-vit-700" />
                Resident Student
              </h4>
              <div className="grid grid-cols-2 gap-2 pt-1 text-slate-700">
                <div>
                  <span className="text-slate-400 block text-[10px]">Name:</span>
                  <span className="font-bold text-slate-900">{complaint.student?.fullName || 'ASWANTHIKA'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Register Number:</span>
                  <span className="font-mono font-bold text-vit-700">{complaint.student?.registerNumber || '24BRS1333'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Room & Block:</span>
                  <span className="font-medium text-slate-800">Room {complaint.roomNumber || '304'}, {complaint.hostelBlock || 'A Block'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Student Phone:</span>
                  <span className="font-mono text-slate-800">{complaint.contactPhone || complaint.student?.user?.phone || '+91 98401 23456'}</span>
                </div>
              </div>
            </div>

            {/* Evidence Photo if attached */}
            {complaint.proofImageUrl && (
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <FileImage className="w-3.5 h-3.5 text-slate-400" />
                  Attached Photo Evidence:
                </span>
                <a
                  href={complaint.proofImageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-xl overflow-hidden border border-slate-200 max-w-xs hover:opacity-90 transition-opacity"
                >
                  <img
                    src={complaint.proofImageUrl}
                    alt="Evidence"
                    className="h-36 w-full object-cover"
                  />
                </a>
              </div>
            )}
          </div>

          {/* Right Column: Assigned Technician & Turnaround SLA */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Technician & SLA Allocation
            </h3>

            {complaint.assignedStaff ? (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-vit-900 text-white flex items-center justify-center font-bold text-sm shadow-2xs">
                    {complaint.assignedStaff.fullName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      {complaint.assignedStaff.fullName}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {complaint.assignedStaff.department?.name || 'Department'} • {complaint.assignedStaff.designation}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60">
                  <div>
                    <span className="text-slate-400 block">Phone:</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {complaint.assignedStaff.phone}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Rating:</span>
                    <span className="font-bold text-amber-600">
                      ⭐ {complaint.assignedStaff.rating} / 5.0
                    </span>
                  </div>
                </div>

                {complaint.expectedCompletionDate && (
                  <div className="pt-2 border-t border-slate-200/60">
                    <span className="text-slate-400 block">Target SLA Completion:</span>
                    <span className="font-semibold text-slate-900">
                      {new Date(complaint.expectedCompletionDate).toLocaleString()}
                    </span>
                  </div>
                )}

                {complaint.staffNotes && (
                  <div className="pt-2 border-t border-slate-200/60">
                    <span className="text-slate-400 block">Technician Notes:</span>
                    <p className="text-slate-700 italic bg-white p-2.5 rounded-lg border border-slate-200 mt-1 whitespace-pre-wrap">
                      "{complaint.staffNotes}"
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                <Clock className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                <p className="font-semibold text-slate-700">Awaiting Admin Staff Allocation</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Hostel office is reviewing ticket and assigning a specialized technician.
                </p>
              </div>
            )}

            {/* Submitted Feedback if closed */}
            {complaint.feedback && (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-950 uppercase tracking-wide">
                    Your Rating & Feedback
                  </span>
                  <div className="flex text-amber-500">
                    {Array.from({ length: complaint.feedback.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>
                {complaint.feedback.comments && (
                  <p className="text-emerald-900 italic bg-white/80 p-2 rounded-lg border border-emerald-200">
                    "{complaint.feedback.comments}"
                  </p>
                )}
                <span className="text-[10px] text-emerald-700 block text-right font-mono">
                  Submitted on {new Date(complaint.feedback.createdAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Audit Trail Activity Log */}
        <div className="pt-6 border-t border-slate-100 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Activity Trail & Action History
          </h3>
          <ComplaintActivityLog history={complaint.history || []} />
        </div>
      </div>

      {/* Modals */}
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        complaint={complaint}
        onFeedbackSuccess={() => {
          success('Thank you!', 'Your rating and feedback have been recorded.');
          fetchComplaint();
        }}
      />

      <ReopenModal
        isOpen={isReopenModalOpen}
        onClose={() => setIsReopenModalOpen(false)}
        complaint={complaint}
        onReopenSuccess={handleReopen}
      />
    </div>
  );
};
