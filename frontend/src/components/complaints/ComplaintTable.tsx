import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Complaint, UserRole } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { PriorityBadge } from '../common/PriorityBadge';
import { EmptyState } from '../common/EmptyState';
import {
  ExternalLink,
  MapPin,
  Calendar,
  User,
  Wrench,
  ChevronRight,
  UserCheck,
} from 'lucide-react';

interface ComplaintTableProps {
  complaints: Complaint[];
  role: UserRole;
  onAssign?: (complaint: Complaint) => void;
  isLoading?: boolean;
}

export const ComplaintTable: React.FC<ComplaintTableProps> = ({
  complaints,
  role,
  onAssign,
  isLoading = false,
}) => {
  const navigate = useNavigate();

  const getDetailPath = (id: number) => {
    switch (role) {
      case 'ADMIN':
        return `/admin/complaints/${id}`;
      case 'STAFF':
        return `/staff/complaints/${id}`;
      default:
        return `/student/complaints/${id}`;
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8">
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-12 bg-slate-100 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (!complaints || complaints.length === 0) {
    return (
      <EmptyState
        title="No complaints found"
        description="There are no complaint records matching your current filter criteria."
      />
    );
  }

  return (
    <div className="overflow-hidden bg-white rounded-xl border border-slate-200/90 shadow-2xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50/80">
            <tr>
              <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                Complaint ID & Title
              </th>
              <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                Location
              </th>
              <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                Category
              </th>
              <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                Priority
              </th>
              <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                {role === 'STUDENT' ? 'Assigned Staff' : 'Student / Contact'}
              </th>
              <th className="px-4 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                Status
              </th>
              <th className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white text-xs">
            {complaints.map((c) => (
              <tr
                key={c.id}
                onClick={() => navigate(getDetailPath(c.id))}
                className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
              >
                {/* ID & Title */}
                <td className="px-5 py-4 max-w-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-vit-700 bg-vit-50 px-2 py-0.5 rounded border border-vit-200">
                      {c.complaintCode}
                    </span>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="font-semibold text-slate-900 mt-1 line-clamp-1 group-hover:text-vit-800 transition-colors">
                    {c.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{c.description}</p>
                </td>

                {/* Location */}
                <td className="px-4 py-4 whitespace-nowrap text-slate-700">
                  <div className="flex items-center gap-1.5 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    <span>{c.hostelBlock}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 ml-5 font-semibold">
                    Room {c.roomNumber}
                  </div>
                </td>

                {/* Category */}
                <td className="px-4 py-4 whitespace-nowrap">
                  <span className="font-medium text-slate-800">{c.category?.name || 'General'}</span>
                  {c.subcategory && (
                    <div className="text-[11px] text-slate-500">{c.subcategory.name}</div>
                  )}
                </td>

                {/* Priority */}
                <td className="px-4 py-4 whitespace-nowrap">
                  <PriorityBadge priority={c.priority} size="sm" />
                </td>

                {/* Role-specific Column */}
                <td className="px-4 py-4 whitespace-nowrap text-slate-700">
                  {role === 'STUDENT' ? (
                    c.assignedStaff ? (
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px]">
                          {c.assignedStaff.fullName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 line-clamp-1">
                            {c.assignedStaff.fullName}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            {c.assignedStaff.department?.name || 'Maintenance'}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Not Assigned</span>
                    )
                  ) : (
                    <div>
                      <div className="flex items-center gap-1.5 font-medium text-slate-900">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>{c.student?.fullName || 'Resident Student'}</span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 ml-4.5">
                        {c.student?.registerNumber}
                      </div>
                    </div>
                  )}
                </td>

                {/* Status */}
                <td className="px-4 py-4 whitespace-nowrap">
                  <StatusBadge status={c.status} size="sm" />
                </td>

                {/* Actions */}
                <td className="px-4 py-4 whitespace-nowrap text-right text-xs font-medium">
                  <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                    {role === 'ADMIN' && (c.status === 'SUBMITTED' || c.status === 'REOPENED') && onAssign && (
                      <button
                        onClick={() => onAssign(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-vit-700 bg-vit-50 hover:bg-vit-100 rounded-md border border-vit-200 transition-colors"
                      >
                        <UserCheck className="w-3 h-3" />
                        Assign
                      </button>
                    )}

                    <button
                      onClick={() => navigate(getDetailPath(c.id))}
                      className="text-slate-400 hover:text-vit-700 p-1 rounded-md transition-colors"
                      title="View Details"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
