import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Complaint } from '../../types';
import { feedbackService } from '../../services/feedbackService';
import { Star, CheckCircle2, AlertCircle } from 'lucide-react';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  complaint: Complaint | null;
  onFeedbackSuccess: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  complaint,
  onFeedbackSuccess,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [isResolvedSatisfied, setIsResolvedSatisfied] = useState<boolean>(true);
  const [wasOnTime, setWasOnTime] = useState<boolean>(true);
  const [comments, setComments] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  if (!complaint) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      await feedbackService.submitFeedback({
        complaintId: complaint.id,
        rating,
        isResolvedSatisfied,
        wasOnTime,
        comments: comments.trim(),
      });
      onFeedbackSuccess();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to submit feedback.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Resolution Verification & Feedback"
      subtitle={`Complaint: ${complaint.complaintCode} — ${complaint.title}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 5-Star Rating */}
        <div className="text-center py-2 bg-slate-50 rounded-xl border border-slate-100">
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Overall Service Satisfaction Rating
          </label>
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 text-slate-300 hover:scale-110 transition-transform focus:outline-none"
              >
                <Star
                  className={`w-7 h-7 transition-colors ${
                    (hoverRating || rating) >= star
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
          </div>
          <span className="text-xs font-bold text-slate-700 mt-2 inline-block">
            {rating === 5 && '⭐⭐⭐⭐⭐ Excellent Service'}
            {rating === 4 && '⭐⭐⭐⭐ Good / Satisfied'}
            {rating === 3 && '⭐⭐⭐ Average'}
            {rating === 2 && '⭐⭐ Below Expectations'}
            {rating === 1 && '⭐ Poor / Needs Improvement'}
          </span>
        </div>

        {/* Survey Questions */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg text-xs">
            <span className="font-medium text-slate-800">Was your complaint resolved satisfactorily?</span>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="isResolved"
                  checked={isResolvedSatisfied === true}
                  onChange={() => setIsResolvedSatisfied(true)}
                  className="text-vit-600 focus:ring-vit-500"
                />
                <span>Yes</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="isResolved"
                  checked={isResolvedSatisfied === false}
                  onChange={() => setIsResolvedSatisfied(false)}
                  className="text-vit-600 focus:ring-vit-500"
                />
                <span>No</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg text-xs">
            <span className="font-medium text-slate-800">Was the issue resolved on time according to SLA?</span>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="wasOnTime"
                  checked={wasOnTime === true}
                  onChange={() => setWasOnTime(true)}
                  className="text-vit-600 focus:ring-vit-500"
                />
                <span>Yes</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="wasOnTime"
                  checked={wasOnTime === false}
                  onChange={() => setWasOnTime(false)}
                  className="text-vit-600 focus:ring-vit-500"
                />
                <span>No</span>
              </label>
            </div>
          </div>
        </div>

        {/* Comments */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Feedback Comments & Remarks (Optional)
          </label>
          <textarea
            rows={3}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Share your experience regarding the speed, quality, and technician behavior..."
            className="w-full text-xs rounded-lg border-slate-300 border p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-vit-600 focus:outline-none"
          />
        </div>

        {/* Action buttons */}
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
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-2xs disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            {loading ? 'Submitting...' : 'Confirm & Submit Feedback'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
