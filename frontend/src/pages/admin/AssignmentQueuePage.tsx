import React, { useState, useEffect } from 'react';
import { complaintService } from '../../services/complaintService';
import { Complaint } from '../../types';
import { ComplaintTable } from '../../components/complaints/ComplaintTable';
import { AssignmentModal } from '../../components/complaints/AssignmentModal';
import { useToast } from '../../context/ToastContext';
import {
  ListTodo,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Clock,
  UserCheck,
  Building,
} from 'lucide-react';

export const AssignmentQueuePage: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const { success, error: toastError } = useToast();

  const loadQueue = async () => {
    try {
      setLoading(true);
      // Fetch submitted and reopened complaints
      const [submittedRes, reopenedRes] = await Promise.all([
        complaintService.getComplaints({ status: 'SUBMITTED', limit: 50 }),
        complaintService.getComplaints({ status: 'REOPENED', limit: 50 }),
      ]);

      const list = [...(submittedRes.data || []), ...(reopenedRes.data || [])];
      setComplaints(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const handleAssignSuccess = async (data: any) => {
    try {
      await complaintService.assignStaff(data.complaintId, {
        staffId: data.staffId,
        expectedCompletionDate: data.expectedCompletionDate,
        priority: data.priority,
        adminNotes: data.adminNotes,
      });
      success('Staff Allocated', 'Technician dispatched and queue updated.');
      loadQueue();
    } catch (err: any) {
      toastError('Assignment Failed', err.message);
    }
  };

  const unassignedCount = complaints.filter((c) => c.status === 'SUBMITTED').length;
  const reopenedCount = complaints.filter((c) => c.status === 'REOPENED').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <span className="text-xs uppercase tracking-wider font-bold text-vit-700 bg-vit-50 px-3 py-1 rounded-full border border-vit-200">
          Technician Dispatch Center
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
          Maintenance Assignment Queue
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Review unallocated and reopened resident tickets to assign qualified department electricians, plumbers, and technicians.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-amber-200 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Pending Allocation (New Tickets)
            </span>
            <p className="text-2xl font-black text-amber-600 mt-1">{unassignedCount}</p>
            <span className="text-[11px] text-slate-400">Awaiting supervisor dispatch</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-orange-200 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Reopened Complaints (Urgent Attention)
            </span>
            <p className="text-2xl font-black text-orange-600 mt-1">{reopenedCount}</p>
            <span className="text-[11px] text-orange-700 font-semibold">
              Needs re-inspection or tool escalation
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <RotateCcw className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
          Tickets Requiring Assignment ({complaints.length})
        </h3>

        <ComplaintTable
          complaints={complaints}
          role="ADMIN"
          isLoading={loading}
          onAssign={(c) => {
            setSelectedComplaint(c);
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
