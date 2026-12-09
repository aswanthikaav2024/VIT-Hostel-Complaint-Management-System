import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { complaintService } from '../../services/complaintService';
import { Complaint, ComplaintPriority, ComplaintStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { ComplaintTimeline } from '../../components/complaints/ComplaintTimeline';
import { ComplaintActivityLog } from '../../components/complaints/ComplaintActivityLog';
import { AssignmentModal } from '../../components/complaints/AssignmentModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import {
  ArrowLeft,
  UserCheck,
  XCircle,
  Clock,
  Shield,
  Building,
  MapPin,
  Calendar,
  AlertTriangle,
  User,
  Phone,
  Wrench,
  FileImage,
  Flame,
} from 'lucide-react';

export const AdminComplaintDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Modals
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState<boolean>(false);
  const [isPriorityModalOpen, setIsPriorityModalOpen] = useState<boolean>(false);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [selectedPriority, setSelectedPriority] = useState<ComplaintPriority>('MEDIUM');

  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const fetchComplaint = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await complaintService.getComplaintById(Number(id));
      setComplaint(data);
      if (data) setSelectedPriority(data.priority);
    } catch (err: any) {
      toastError('Failed to load complaint', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const handleAssignSuccess = async (data: any) => {
    try {
      await complaintService.assignStaff(data.complaintId, {
        staffId: data.staffId,
        expectedCompletionDate: data.expectedCompletionDate,
        priority: data.priority,
        adminNotes: data.adminNotes,
      });
      success('Staff Assigned', 'Technician successfully dispatched.');
      fetchComplaint();
    } catch (err: any) {
      toastError('Assignment Failed', err.message);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint || !rejectionReason.trim()) {
      toastError('Validation Error', 'Rejection reason is required.');
      return;
    }

    try {
      await complaintService.rejectComplaint(complaint.id, rejectionReason.trim());
      success('Complaint Rejected', 'Ticket status set to REJECTED and closed.');
      setIsRejectModalOpen(false);
      fetchComplaint();
    } catch (err: any) {
      toastError('Rejection Failed', err.message);
    }
  };

  const handlePriorityChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;
    try {
      await complaintService.updatePriority(complaint.id, selectedPriority);
      success('Priority Updated', `Urgency updated to ${selectedPriority}.`);
      setIsPriorityModalOpen(false);
      fetchComplaint();
    } catch (err: any) {
      toastError('Update Failed', err.message);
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
          to="/admin/complaints"
          className="mt-4 inline-block px-4 py-2 bg-vit-900 text-white rounded-lg text-xs font-semibold"
        >
          Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/admin/complaints"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-vit-700 hover:text-vit-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Master Complaints Directory
        </Link>

        {/* Administrative Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsPriorityModalOpen(true)}
            className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors shadow-2xs"
          >
            Change Priority
          </button>

          <button
            onClick={() => setIsAssignModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-vit-900 hover:bg-vit-800 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors shadow-md"
          >
            <UserCheck className="w-4 h-4" />
            {complaint.assignedStaff ? 'Reassign Staff' : 'Assign Staff'}
          </button>

          {complaint.status !== 'CLOSED' && complaint.status !== 'REJECTED' && (
            <button
              onClick={() => setIsRejectModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold rounded-xl transition-colors"
            >
              <XCircle className="w-4 h-4" />
              Reject Ticket
            </button>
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
            Complaint Lifecycle Progress
          </h3>
          <ComplaintTimeline complaint={complaint} />
        </div>

        {/* 3-Column Inspector Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {/* Col 1: Resident Info */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-3">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-200/60 pb-2 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-vit-700" />
              Resident Student
            </h4>
            <div className="space-y-2">
              <div>
                <span className="text-slate-400 block">Name:</span>
                <span className="font-semibold text-slate-900">{complaint.student?.fullName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Register Number:</span>
                <span className="font-mono font-semibold text-slate-900">{complaint.student?.registerNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Room & Block:</span>
                <span className="font-semibold text-slate-900">{complaint.hostelBlock} • Room {complaint.roomNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Phone / Contact:</span>
                <span className="font-mono font-semibold text-slate-900">{complaint.contactPhone || complaint.student?.emergencyContact || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Col 2: Complaint Details */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-3">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-200/60 pb-2 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-vit-700" />
              Ticket Description
            </h4>
            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
              {complaint.description}
            </p>
            {complaint.adminNotes && (
              <div className="pt-2 border-t border-slate-200/60">
                <span className="text-slate-400 block">Admin Notes:</span>
                <p className="text-slate-800 italic bg-white p-2 rounded border border-slate-200 mt-1">
                  "{complaint.adminNotes}"
                </p>
              </div>
            )}
          </div>

          {/* Col 3: Assigned Technician & SLA */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs space-y-3">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] border-b border-slate-200/60 pb-2 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-vit-700" />
              Assigned Staff Member
            </h4>
            {complaint.assignedStaff ? (
              <div className="space-y-2">
                <div>
                  <span className="text-slate-400 block">Staff Name:</span>
                  <span className="font-semibold text-slate-900">{complaint.assignedStaff.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Department:</span>
                  <span className="font-semibold text-slate-900">{complaint.assignedStaff.department?.name || 'Maintenance'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Staff ID & Phone:</span>
                  <span className="font-mono text-slate-800">{complaint.assignedStaff.staffId} • {complaint.assignedStaff.phone}</span>
                </div>
                {complaint.expectedCompletionDate && (
                  <div>
                    <span className="text-slate-400 block">SLA Target:</span>
                    <span className="font-semibold text-slate-900 font-mono">{new Date(complaint.expectedCompletionDate).toLocaleString()}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4 text-slate-400 italic">
                No technician allocated yet.
              </div>
            )}
          </div>
        </div>

        {/* Action Audit Trail History */}
        <div className="pt-6 border-t border-slate-100 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Action Audit Trail & Logs
          </h3>
          <ComplaintActivityLog history={complaint.history || []} />
        </div>
      </div>

      {/* Assignment Modal */}
      <AssignmentModal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        complaint={complaint}
        onAssignSuccess={handleAssignSuccess}
      />

      {/* Reject Modal */}
      <Modal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        title={`Reject Complaint: ${complaint.complaintCode}`}
        maxWidth="md"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4 text-xs">
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800">
            <p className="font-semibold">Confirm Rejection</p>
            <p className="mt-0.5">
              Rejecting this complaint will close the ticket and notify the student with the reason specified below.
            </p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Reason for Rejection <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Issue could not be verified upon room inspection / duplicate ticket already submitted..."
              className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsRejectModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold transition-colors shadow-2xs"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>

      {/* Priority Modal */}
      <Modal
        isOpen={isPriorityModalOpen}
        onClose={() => setIsPriorityModalOpen(false)}
        title="Update Urgency Priority"
        maxWidth="sm"
      >
        <form onSubmit={handlePriorityChange} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">Select New Priority</label>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value as ComplaintPriority)}
              className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-vit-600 focus:outline-none"
            >
              <option value="LOW">LOW (48h SLA)</option>
              <option value="MEDIUM">MEDIUM (24h SLA)</option>
              <option value="HIGH">HIGH (12h SLA)</option>
              <option value="CRITICAL">CRITICAL (4h SLA)</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsPriorityModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-vit-900 hover:bg-vit-800 text-white rounded-xl font-bold transition-colors shadow-2xs"
            >
              Save Priority
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
