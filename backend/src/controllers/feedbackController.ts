import { Response } from 'express';
import { dbStore } from '../db/store.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const submitFeedback = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'STUDENT' || !req.user.studentId) {
      res.status(403).json({ success: false, message: 'Only students can submit feedback.' });
      return;
    }

    const { complaintId, rating, isResolvedSatisfied, wasOnTime, comments } = req.body;

    if (!complaintId || !rating) {
      res.status(400).json({ success: false, message: 'Complaint ID and Star Rating (1-5) are required.' });
      return;
    }

    const complaint = dbStore.getComplaintById(Number(complaintId));
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    if (complaint.studentId !== req.user.studentId) {
      res.status(403).json({ success: false, message: 'You can only provide feedback for your own complaints.' });
      return;
    }

    // Check if feedback already submitted
    const existing = dbStore.getFeedbackByComplaintId(Number(complaintId));
    if (existing) {
      res.status(400).json({ success: false, message: 'Feedback has already been submitted for this complaint.' });
      return;
    }

    const feedback = dbStore.createFeedback({
      complaintId: Number(complaintId),
      studentId: req.user.studentId,
      rating: Number(rating),
      isResolvedSatisfied: Boolean(isResolvedSatisfied),
      wasOnTime: Boolean(wasOnTime),
      comments: comments ? comments.trim() : undefined,
    });

    // Auto-close complaint if still RESOLVED
    if (complaint.status === 'RESOLVED') {
      dbStore.updateComplaint(complaint.id, {
        status: 'CLOSED',
        closedAt: new Date().toISOString(),
      });

      dbStore.addComplaintHistory({
        complaintId: complaint.id,
        changedByUserId: req.user.userId,
        changedByName: req.user.fullName || 'Student',
        changedByRole: 'STUDENT',
        previousStatus: 'RESOLVED',
        newStatus: 'CLOSED',
        action: 'Feedback Submitted & Closed',
        remarks: `Student rated ${rating} Stars. "${comments || 'No comments'}"`,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully. Thank you for helping us improve!',
      data: feedback,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFeedbackByComplaint = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const complaintId = parseInt(req.params.complaintId, 10);
    const feedback = dbStore.getFeedbackByComplaintId(complaintId);

    if (!feedback) {
      res.status(404).json({ success: false, message: 'No feedback found for this complaint.' });
      return;
    }

    res.json({
      success: true,
      data: feedback,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
