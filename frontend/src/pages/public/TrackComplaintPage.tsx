import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { publicService } from '../../services/publicService';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import {
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Calendar,
  AlertCircle,
  ArrowLeft,
  Building,
  User,
  Shield,
} from 'lucide-react';

export const TrackComplaintPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const [searchCode, setSearchCode] = useState(code || '');
  const [complaintData, setComplaintData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTracking = async (lookupCode: string) => {
    if (!lookupCode.trim()) return;
    try {
      setLoading(true);
      setError('');
      const data = await publicService.trackComplaint(lookupCode.trim());
      setComplaintData(data);
    } catch (err: any) {
      setComplaintData(null);
      setError(
        err.response?.data?.message ||
          `No complaint found matching ID "${lookupCode}". Please verify your Complaint ID.`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (code) {
      setSearchCode(code);
      fetchTracking(code);
    }
  }, [code]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchCode.trim()) {
      fetchTracking(searchCode);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Header */}
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-vit-700 hover:text-vit-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Public Complaint Tracker
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Check the live progress, department assignment, and turnaround timeline of any hostel maintenance ticket.
          </p>
        </div>

        {/* Search input */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              required
              placeholder="Enter Complaint ID (e.g. HC-2026-0001)..."
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="w-full pl-10 pr-4 py-3 text-xs bg-white rounded-xl border border-slate-300 text-slate-900 font-mono uppercase focus:ring-2 focus:ring-vit-600 focus:outline-none shadow-2xs"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-vit-900 hover:bg-vit-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Track Ticket'}
          </button>
        </form>

        {/* Error message */}
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Tracking Error</p>
              <p className="mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {/* Result Card */}
        {complaintData && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden animate-in fade-in duration-200">
            {/* Header banner */}
            <div className="p-6 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="font-mono text-xs font-bold text-vit-700 bg-vit-50 px-2.5 py-1 rounded-md border border-vit-200">
                  {complaintData.complaintCode}
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-2">{complaintData.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <PriorityBadge priority={complaintData.priority} />
                <StatusBadge status={complaintData.status} />
              </div>
            </div>

            {/* Info Grid */}
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-slate-100 bg-white">
              <div className="flex items-center gap-2 text-slate-700">
                <Building className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>
                  Hostel Block: <strong>{complaintData.hostelBlock}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>
                  Room: <strong>{complaintData.roomNumber}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Shield className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>
                  Category: <strong>{complaintData.categoryName}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>
                  Submitted: <strong>{new Date(complaintData.createdAt).toLocaleDateString()}</strong>
                </span>
              </div>
            </div>

            {/* Progress History Log */}
            <div className="p-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4">
                Public Action Audit Trail
              </h3>
              <div className="space-y-4">
                {complaintData.history?.map((h: any, i: number) => (
                  <div key={i} className="flex items-start gap-3 text-xs">
                    <div className="w-7 h-7 rounded-full bg-vit-50 border border-vit-200 text-vit-700 flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <div className="flex-1 p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{h.action}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(h.createdAt).toLocaleString()}
                        </span>
                      </div>
                      {h.remarks && (
                        <p className="text-slate-600 mt-1 text-[11px] leading-relaxed">
                          {h.remarks}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
