import React from 'react';
import { ComplaintHistory } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Clock, Shield, User, Wrench } from 'lucide-react';

interface ComplaintActivityLogProps {
  history: ComplaintHistory[];
}

export const ComplaintActivityLog: React.FC<ComplaintActivityLogProps> = ({ history }) => {
  if (!history || history.length === 0) {
    return <p className="text-xs text-slate-500 italic py-2">No activity history recorded yet.</p>;
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return <Shield className="w-3.5 h-3.5 text-purple-600" />;
      case 'STAFF':
        return <Wrench className="w-3.5 h-3.5 text-blue-600" />;
      default:
        return <User className="w-3.5 h-3.5 text-emerald-600" />;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'STAFF':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
  };

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {history.map((item, itemIdx) => (
          <li key={item.id || itemIdx}>
            <div className="relative pb-8">
              {itemIdx !== history.length - 1 ? (
                <span
                  className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200"
                  aria-hidden="true"
                />
              ) : null}
              <div className="relative flex items-start space-x-3">
                <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center ring-4 ring-white">
                  {getRoleIcon(item.changedByRole)}
                </div>

                <div className="min-w-0 flex-1 bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{item.action}</span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getRoleBadge(
                          item.changedByRole
                        )}`}
                      >
                        {item.changedByName} ({item.changedByRole})
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(item.createdAt).toLocaleString()}</span>
                    </div>
                  </div>

                  {item.remarks && (
                    <p className="mt-2 text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      {item.remarks}
                    </p>
                  )}

                  <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
                    <span>Status changed to:</span>
                    <StatusBadge status={item.newStatus} size="sm" />
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
