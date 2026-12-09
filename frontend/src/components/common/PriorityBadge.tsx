import React from 'react';
import { ComplaintPriority } from '../../types';
import { Flame, AlertTriangle, ArrowUp, ArrowDown } from 'lucide-react';

interface PriorityBadgeProps {
  priority: ComplaintPriority | string;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  size = 'md',
  showIcon = true,
}) => {
  const getPriorityConfig = (p: string) => {
    switch (p) {
      case 'CRITICAL':
        return {
          label: 'Critical',
          bg: 'bg-red-50 text-red-700 border-red-200 ring-1 ring-red-300/50',
          icon: Flame,
          dot: 'bg-red-500 animate-pulse',
        };
      case 'HIGH':
        return {
          label: 'High',
          bg: 'bg-amber-50 text-amber-800 border-amber-200',
          icon: ArrowUp,
          dot: 'bg-amber-500',
        };
      case 'MEDIUM':
        return {
          label: 'Medium',
          bg: 'bg-sky-50 text-sky-800 border-sky-200',
          icon: AlertTriangle,
          dot: 'bg-sky-500',
        };
      case 'LOW':
        return {
          label: 'Low',
          bg: 'bg-slate-50 text-slate-700 border-slate-200',
          icon: ArrowDown,
          dot: 'bg-slate-400',
        };
      default:
        return {
          label: p,
          bg: 'bg-slate-50 text-slate-700 border-slate-200',
          icon: ArrowDown,
          dot: 'bg-slate-400',
        };
    }
  };

  const config = getPriorityConfig(priority);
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
      className={`inline-flex items-center rounded-md border whitespace-nowrap shadow-2xs ${config.bg} ${sizeClasses[size]}`}
    >
      {showIcon ? (
        <Icon className={iconSizes[size]} />
      ) : (
        <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      )}
      <span>{config.label}</span>
    </span>
  );
};
