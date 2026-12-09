import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Complaint } from '../../types';
import { RotateCcw, AlertTriangle, AlertCircle } from 'lucide-react';

interface ReopenModalProps {
  isOpen: boolean;
  onClose: () => void;
  complaint: Complaint | null;
  onReopenSuccess: (reason: string) => Promise<void>;
}

export const ReopenModal: React.FC<ReopenModalProps> = ({
  isOpen,
  onClose,
  complaint,
  onReopenSuccess,
}) => {
  const [reason, setReason] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  if (!complaint) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please provide a specific reason explaining why the issue is not fixed.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await onReopenSuccess(reason.trim());
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to reopen complaint.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Report Problem Not Fixed (Reopen Complaint)"
      subtitle={`Complaint ID: ${complaint.complaintCode}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">
            Reopening this complaint will mark it as urgent, alert the assigned maintenance supervisor,
            and return the work order back to the <strong>In Progress</strong> queue.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            What issue persists or needs further attention? <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
            placeholder="e.g. Technician replaced the washer but tap still leaks when pressure increases in the evening..."
            className="w-full text-xs rounded-lg border-slate-300 border p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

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
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors shadow-2xs disabled:opacity-50"
          >
            <RotateCcw className="w-4 h-4" />
            {loading ? 'Reopening...' : 'Reopen Complaint'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
