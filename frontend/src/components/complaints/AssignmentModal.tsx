import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import { Complaint, Staff, ComplaintPriority } from '../../types';
import { adminService } from '../../services/adminService';
import { UserCheck, Calendar, AlertCircle } from 'lucide-react';

interface AssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  complaint: Complaint | null;
  onAssignSuccess: (data: any) => void;
}

export const AssignmentModal: React.FC<AssignmentModalProps> = ({
  isOpen,
  onClose,
  complaint,
  onAssignSuccess,
}) => {
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState<string>('');
  const [targetDate, setTargetDate] = useState<string>('');
  const [priority, setPriority] = useState<ComplaintPriority>('MEDIUM');
  const [adminNotes, setAdminNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchingStaff, setFetchingStaff] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen && complaint) {
      setPriority(complaint.priority);
      setAdminNotes(complaint.adminNotes || '');
      // Default SLA 24 hours from now
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setTargetDate(tomorrow.toISOString().slice(0, 16));

      // Fetch staff
      const fetchStaff = async () => {
        try {
          setFetchingStaff(true);
          const list = await adminService.getStaff();
          setStaffList(list);

          // Auto-select staff from matching department if possible
          if (complaint.category?.departmentId) {
            const matching = list.find((s) => s.departmentId === complaint.category?.departmentId);
            if (matching) setSelectedStaffId(String(matching.id));
            else if (list.length > 0) setSelectedStaffId(String(list[0].id));
          } else if (list.length > 0) {
            setSelectedStaffId(String(list[0].id));
          }
        } catch (err: any) {
          console.error('Failed to load staff list:', err);
        } finally {
          setFetchingStaff(false);
        }
      };
      fetchStaff();
    }
  }, [isOpen, complaint]);

  if (!complaint) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffId) {
      setError('Please select a technician/staff member.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await onAssignSuccess({
        complaintId: complaint.id,
        staffId: Number(selectedStaffId),
        expectedCompletionDate: targetDate ? new Date(targetDate).toISOString() : undefined,
        priority,
        adminNotes: adminNotes.trim(),
      });
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to assign staff.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Assign Complaint: ${complaint.complaintCode}`}
      subtitle={`Location: ${complaint.hostelBlock} - Room ${complaint.roomNumber}`}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Complaint Context Summary */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80 text-xs">
          <p className="font-semibold text-slate-800">{complaint.title}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-slate-500">
            <span>Category: <strong>{complaint.category?.name}</strong></span>
            <span>Resident: <strong>{complaint.student?.fullName}</strong></span>
            <span>Contact: <strong>{complaint.contactPhone || complaint.student?.emergencyContact || 'N/A'}</strong></span>
          </div>
        </div>

        {/* Staff Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Select Technician / Staff Member <span className="text-rose-500">*</span>
          </label>
          {fetchingStaff ? (
            <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
          ) : (
            <select
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              required
              className="w-full text-xs rounded-lg border-slate-300 border p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-vit-600 focus:outline-none"
            >
              <option value="">-- Choose Assigned Staff --</option>
              {staffList.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.fullName} — {st.department?.name || 'Department'} (Active Tasks: {st.activeTasksCount}, Rating: {st.rating}⭐)
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Priority Override */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Complaint Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
              className="w-full text-xs rounded-lg border-slate-300 border p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-vit-600 focus:outline-none"
            >
              <option value="LOW">Low (SLA: 48 Hours)</option>
              <option value="MEDIUM">Medium (SLA: 24 Hours)</option>
              <option value="HIGH">High (SLA: 12 Hours)</option>
              <option value="CRITICAL">Critical (SLA: 4 Hours)</option>
            </select>
          </div>

          {/* Expected SLA Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Target Resolution SLA Date/Time
            </label>
            <input
              type="datetime-local"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full text-xs rounded-lg border-slate-300 border p-2 bg-white text-slate-800 focus:ring-2 focus:ring-vit-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Admin Instructions Notes */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Admin Instructions / Internal Notes
          </label>
          <textarea
            rows={3}
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
            placeholder="e.g. Inspect power socket first; resident requested visit after 2 PM."
            className="w-full text-xs rounded-lg border-slate-300 border p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-vit-600 focus:outline-none"
          />
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || fetchingStaff}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-vit-900 hover:bg-vit-800 rounded-lg transition-colors shadow-2xs disabled:opacity-50"
          >
            <UserCheck className="w-4 h-4" />
            {loading ? 'Assigning...' : 'Confirm Assignment'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
