import React from 'react';
import { ComplaintStatus } from '../../types';
import {
  Clock,
  UserCheck,
  Wrench,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileEdit,
  ShieldAlert,
} from 'lucide-react';

interface StatusBadgeProps {
  status: ComplaintStatus | string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
}) => {
  const getStatusConfig = (st: string) => {
    switch (st) {
      case 'NEW':
        return {
          label: 'Draft / New',
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: FileEdit,
        };
      case 'SUBMITTED':
        return {
          label: 'Pending Review',
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          icon: Clock,
        };
      case 'ASSIGNED':
        return {
          label: 'Assigned',
          bg: 'bg-blue-50 text-blue-700 border-blue-200',
          icon: UserCheck,
        };
      case 'IN_PROGRESS':
        return {
          label: 'In Progress',
          bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          icon: Wrench,
        };
      case 'RESOLVED':
        return {
          label: 'Resolved',
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          icon: CheckCircle2,
        };
      case 'CLOSED':
        return {
          label: 'Closed',
          bg: 'bg-slate-100 text-slate-600 border-slate-300',
          icon: CheckCircle2,
        };
      case 'REOPENED':
        return {
          label: 'Reopened',
          bg: 'bg-orange-50 text-orange-700 border-orange-200',
          icon: RotateCcw,
        };
      case 'REJECTED':
        return {
          label: 'Rejected',
          bg: 'bg-rose-50 text-rose-700 border-rose-200',
          icon: XCircle,
        };
      default:
        return {
          label: st,
          bg: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: ShieldAlert,
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3 py-1.5 gap-2 font-medium',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border shadow-2xs whitespace-nowrap transition-colors ${config.bg} ${sizeClasses[size]}`}
    >
      {showIcon && <Icon className={iconSizes[size]} />}
      <span>{config.label}</span>
    </span>
  );
};
