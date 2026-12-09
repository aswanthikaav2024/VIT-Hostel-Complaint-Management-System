import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { complaintService } from '../../services/complaintService';
import { Complaint } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { ComplaintTimeline } from '../../components/complaints/ComplaintTimeline';
import { ComplaintActivityLog } from '../../components/complaints/ComplaintActivityLog';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import {
  ArrowLeft,
  Wrench,
  CheckCircle2,
  Clock,
  User,
  Phone,
  Building,
  MapPin,
  Calendar,
  AlertTriangle,
  Upload,
  FileText,
  RotateCcw,
  X,
  FileImage,
} from 'lucide-react';

export const StaffComplaintDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Modals & Action States
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [progressNote, setProgressNote] = useState('');
  const [resolutionRemarks, setResolutionRemarks] = useState('');
  const [resolutionProofFile, setResolutionProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const fetchComplaint = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await complaintService.getComplaintById(Number(id));
      setComplaint(data);
    } catch (err: any) {
      toastError('Failed to load complaint', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const handleStartWork = async () => {
    if (!complaint) return;
    try {
      setActionLoading(true);
      await complaintService.startWork(complaint.id, 'Technician accepted job and initiated maintenance.');
      success('Work Started', 'Status updated to IN_PROGRESS. Student notified.');
      fetchComplaint();
    } catch (err: any) {
      toastError('Action Failed', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddProgressNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint || !progressNote.trim()) return;

    try {
      setActionLoading(true);
      await complaintService.addProgressNote(complaint.id, progressNote.trim());
      success('Progress Note Saved', 'Work log updated successfully.');
      setIsProgressModalOpen(false);
      setProgressNote('');
      fetchComplaint();
    } catch (err: any) {
      toastError('Failed', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;

    try {
      setActionLoading(true);
      const formData = new FormData();
      formData.append('resolutionRemarks', resolutionRemarks.trim());
      if (resolutionProofFile) {
        formData.append('resolutionProof', resolutionProofFile);
      }

      await complaintService.resolveComplaint(complaint.id, formData);
      success('Job Marked as Resolved', 'Student has been notified to verify and provide rating.');
      setIsResolveModalOpen(false);
      fetchComplaint();
    } catch (err: any) {
      toastError('Resolution Failed', err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-12">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 animate-pulse space-y-6">
          <div className="h-8 bg-slate-100 rounded w-1/3" />
          <div className="h-32 bg-slate-100 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="max-w-md mx-auto text-center py-16">
        <h2 className="text-lg font-bold text-slate-800">Complaint Not Found</h2>
        <Link
          to="/staff/complaints"
          className="mt-4 inline-block px-4 py-2 bg-vit-900 text-white rounded-lg text-xs font-semibold"
        >
          Back to Work Orders
        </Link>
      </div>
    );
  }

  const isAssignedOnly = complaint.status === 'ASSIGNED' || complaint.status === 'SUBMITTED';
  const isInProgress = complaint.status === 'IN_PROGRESS' || complaint.status === 'REOPENED';
  const isResolved = complaint.status === 'RESOLVED' || complaint.status === 'CLOSED';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/staff/complaints"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-vit-700 hover:text-vit-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Assigned Work Orders
        </Link>

        {/* Staff Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {isAssignedOnly && (
            <button
              onClick={handleStartWork}
              disabled={actionLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-vit-900 hover:bg-vit-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md"
            >
              <Wrench className="w-4 h-4" />
              Accept & Start Work
            </button>
          )}

          {isInProgress && (
            <>
              <button
                onClick={() => setIsProgressModalOpen(true)}
                className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors shadow-2xs"
              >
                + Add Work Note
              </button>
              <button
                onClick={() => setIsResolveModalOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                Mark as Resolved
              </button>
            </>
          )}

          {isResolved && (
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              Work Completed (Awaiting Student Verification)
            </span>
          )}
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8 space-y-6">
        {/* Header */}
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

        {/* Timeline */}
        <div className="bg-slate-50/70 p-6 rounded-2xl border border-slate-200/80">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
            Complaint Status Flow
          </h3>
          <ComplaintTimeline complaint={complaint} />
        </div>

        {/* 2-Column Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Left: Location & Student Contact */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-3">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-200/60 pb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-vit-700" />
              On-Site Repair Location & Resident
            </h4>

            <div className="space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Hostel Block:</span>
                <span className="font-bold text-slate-900">{complaint.hostelBlock}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Room Number:</span>
                <span className="font-mono font-bold text-slate-900 text-sm">Room {complaint.roomNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Resident Name:</span>
                <span className="font-semibold text-slate-900">{complaint.student?.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Resident Phone:</span>
                <span className="font-mono font-bold text-slate-800 text-sm">
                  {complaint.contactPhone || complaint.student?.emergencyContact || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Preferred Slot:</span>
                <span className="font-semibold text-vit-700">{complaint.preferredSlot || 'Anytime'}</span>
              </div>
            </div>
          </div>

          {/* Right: Technical Details & Notes */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-3">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-200/60 pb-2 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-vit-700" />
              Issue Scope & Maintenance Log
            </h4>

            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
              {complaint.description}
            </p>

            {complaint.adminNotes && (
              <div className="pt-2 border-t border-slate-200/60">
                <span className="text-slate-400 block font-semibold">Admin Instructions:</span>
                <p className="text-slate-800 italic bg-white p-2 rounded-lg border border-slate-200 mt-1">
                  "{complaint.adminNotes}"
                </p>
              </div>
            )}

            {complaint.staffNotes && (
              <div className="pt-2 border-t border-slate-200/60">
                <span className="text-slate-400 block font-semibold">Your Technician Log:</span>
                <p className="text-slate-800 bg-white p-2.5 rounded-lg border border-slate-200 mt-1 whitespace-pre-wrap">
                  {complaint.staffNotes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Evidence Photos */}
        {(complaint.proofImageUrl || complaint.resolutionProofUrl) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {complaint.proofImageUrl && (
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <FileImage className="w-3.5 h-3.5 text-slate-400" />
                  Student Attached Photo:
                </span>
                <a href={complaint.proofImageUrl} target="_blank" rel="noreferrer">
                  <img
                    src={complaint.proofImageUrl}
                    alt="Evidence"
                    className="h-36 w-full max-w-xs object-cover rounded-xl border border-slate-200 hover:opacity-90"
                  />
                </a>
              </div>
            )}

            {complaint.resolutionProofUrl && (
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Repair Completion Proof:
                </span>
                <a href={complaint.resolutionProofUrl} target="_blank" rel="noreferrer">
                  <img
                    src={complaint.resolutionProofUrl}
                    alt="Resolution Proof"
                    className="h-36 w-full max-w-xs object-cover rounded-xl border border-emerald-300 hover:opacity-90"
                  />
                </a>
              </div>
            )}
          </div>
        )}

        {/* Activity Trail */}
        <div className="pt-6 border-t border-slate-100 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Work Order Audit Trail & History
          </h3>
          <ComplaintActivityLog history={complaint.history || []} />
        </div>
      </div>

      {/* Add Progress Note Modal */}
      <Modal
        isOpen={isProgressModalOpen}
        onClose={() => setIsProgressModalOpen(false)}
        title="Add Maintenance Progress Note"
        maxWidth="md"
      >
        <form onSubmit={handleAddProgressNote} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Work Log / Spare Parts Update *
            </label>
            <textarea
              rows={4}
              required
              value={progressNote}
              onChange={(e) => setProgressNote(e.target.value)}
              placeholder="e.g. Inspected motor coil; ordered replacement capacitor from central store. Arriving by 3 PM."
              className="w-full text-xs rounded-xl border border-slate-300 p-3 bg-white text-slate-900 focus:ring-2 focus:ring-vit-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsProgressModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 bg-vit-900 hover:bg-vit-800 text-white rounded-xl font-bold transition-colors shadow-2xs"
            >
              Save Note
            </button>
          </div>
        </form>
      </Modal>

      {/* Mark Resolved Modal */}
      <Modal
        isOpen={isResolveModalOpen}
        onClose={() => setIsResolveModalOpen(false)}
        title="Complete Repair & Mark as Resolved"
        subtitle={`Ticket: ${complaint.complaintCode}`}
        maxWidth="md"
      >
        <form onSubmit={handleResolveSubmit} className="space-y-4 text-xs">
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900">
            <p className="font-semibold">Confirm Resolution</p>
            <p className="mt-0.5">
              Marking this job as resolved will notify the student to test the fixture and submit their 5-star quality rating.
            </p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Resolution Remarks & Actions Taken <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={resolutionRemarks}
              onChange={(e) => setResolutionRemarks(e.target.value)}
              placeholder="e.g. Replaced bearing and capacitor. Tested fan at speeds 1 through 5. Functioning smoothly without noise."
              className="w-full text-xs rounded-xl border border-slate-300 p-3 bg-white text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Attach Repair Completion Photo (Optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setResolutionProofFile(e.target.files[0]);
                }
              }}
              className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsResolveModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold uppercase tracking-wider transition-colors shadow-2xs"
            >
              {actionLoading ? 'Saving...' : 'Confirm & Mark Resolved'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
