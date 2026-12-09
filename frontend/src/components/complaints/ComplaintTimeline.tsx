import React from 'react';
import { Complaint } from '../../types';
import {
  CheckCircle2,
  Clock,
  UserCheck,
  Wrench,
  AlertCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';

interface ComplaintTimelineProps {
  complaint: Complaint;
}

export const ComplaintTimeline: React.FC<ComplaintTimelineProps> = ({ complaint }) => {
  const { status, createdAt, resolvedAt, closedAt, rejectionReason, reopenReason, history = [] } = complaint;

  // Determine stage progression
  // Main path: SUBMITTED (1) -> ASSIGNED (2) -> IN_PROGRESS (3) -> RESOLVED (4) -> CLOSED (5)
  const isRejected = status === 'REJECTED';
  const isReopened = status === 'REOPENED';

  const formatDateSafe = (d?: string | Date) => {
    if (!d) return null;
    try {
      const dt = new Date(d);
      if (isNaN(dt.getTime())) return null;
      return dt.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return null;
    }
  };

  const findHistoryTime = (targetStatus: string) => {
    if (!Array.isArray(history)) return null;
    const item = history.find((h) => h.newStatus === targetStatus);
    return item ? formatDateSafe(item.createdAt) : null;
  };

  const steps = [
    {
      key: 'SUBMITTED',
      label: 'Submitted',
      sublabel: 'Received by Hostel Office',
      icon: Clock,
      completed: true,
      current: status === 'SUBMITTED' || status === 'NEW',
      time: formatDateSafe(createdAt),
    },
    {
      key: 'ASSIGNED',
      label: 'Assigned',
      sublabel: complaint.assignedStaff ? complaint.assignedStaff.fullName : 'Technician Allocated',
      icon: UserCheck,
      completed: ['ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED'].includes(status),
      current: status === 'ASSIGNED',
      time: findHistoryTime('ASSIGNED'),
    },
    {
      key: 'IN_PROGRESS',
      label: 'In Progress',
      sublabel: 'Work in progress by staff',
      icon: Wrench,
      completed: ['IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(status) || (isReopened && status === 'REOPENED'),
      current: status === 'IN_PROGRESS',
      time: findHistoryTime('IN_PROGRESS'),
    },
    {
      key: 'RESOLVED',
      label: 'Resolved',
      sublabel: 'Awaiting Student Confirmation',
      icon: CheckCircle2,
      completed: ['RESOLVED', 'CLOSED'].includes(status),
      current: status === 'RESOLVED',
      time: resolvedAt ? formatDateSafe(resolvedAt) : findHistoryTime('RESOLVED'),
    },
    {
      key: 'CLOSED',
      label: 'Closed',
      sublabel: 'Student Confirmed / Rated',
      icon: CheckCircle2,
      completed: status === 'CLOSED',
      current: status === 'CLOSED',
      time: closedAt ? formatDateSafe(closedAt) : findHistoryTime('CLOSED'),
    },
  ];

  if (isRejected) {
    return (
      <div className="bg-rose-50/50 rounded-xl border border-rose-200 p-5">
        <div className="flex items-center gap-3 text-rose-800 font-semibold mb-2">
          <XCircle className="w-5 h-5 text-rose-600" />
          <span>Complaint Rejected & Closed</span>
        </div>
        <p className="text-xs text-rose-700 leading-relaxed bg-white p-3 rounded-lg border border-rose-200/80">
          <strong className="font-semibold">Reason:</strong> {rejectionReason || 'Details could not be verified by hostel office.'}
        </p>
      </div>
    );
  }

  return (
    <div className="py-2">
      {isReopened && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-3">
          <RotateCcw className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="text-xs font-bold text-orange-900 uppercase tracking-wide">
              Complaint Reopened by Resident
            </h4>
            <p className="text-xs text-orange-700 mt-0.5">{reopenReason || 'Resident reported that issue persists.'}</p>
          </div>
        </div>
      )}

      {/* Stepper Bar */}
      <div className="relative">
        <div className="hidden sm:block absolute top-1/2 left-0 right-0 h-0.5 bg-slate-200 -translate-y-1/2 z-0" />

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative z-10">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isDone = step.completed;
            const isCurrent = step.current;

            return (
              <div key={step.key} className="flex sm:flex-col items-center gap-3 sm:gap-2 text-left sm:text-center">
                {/* Circle Badge */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all shadow-2xs ${
                    isCurrent
                      ? 'bg-vit-600 text-white ring-4 ring-vit-100 ring-offset-2'
                      : isDone
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border-2 border-slate-300 text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>

                {/* Step Text */}
                <div className="flex flex-col">
                  <span
                    className={`text-xs font-semibold ${
                      isCurrent
                        ? 'text-vit-800'
                        : isDone
                        ? 'text-slate-900'
                        : 'text-slate-400'
                    }`}
                  >
                    {step.label}
                  </span>
                  <span className="text-[10px] text-slate-500 line-clamp-1 max-w-[130px]">
                    {step.sublabel}
                  </span>
                  {step.time && (
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                      {step.time}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
