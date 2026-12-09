import { Request, Response } from 'express';
import { dbStore } from '../db/store.js';

export const getPublicStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const summary = dbStore.getAnalyticsSummary();
    res.json({
      success: true,
      stats: {
        totalComplaints: summary.total,
        resolvedComplaints: summary.resolved + summary.closed,
        inProgress: summary.inProgress + summary.assigned,
        averageResolutionHours: summary.avgResolutionHours || 14.5,
        resolutionRate: summary.resolutionRate,
        satisfactionRating: summary.avgSatisfaction,
        activeBlocks: summary.byHostelBlock.length,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const trackPublicComplaint = async (req: Request, res: Response): Promise<void> => {
  try {
    const code = req.params.code;
    if (!code) {
      res.status(400).json({ success: false, message: 'Please provide a Complaint ID (e.g. HC-2026-0001).' });
      return;
    }

    const complaint = dbStore.getComplaintByCode(code);
    if (!complaint) {
      res.status(404).json({
        success: false,
        message: `No complaint found matching ID "${code}". Please check the ID and try again.`,
      });
      return;
    }

    // Return sanitized public tracking info without exposing student private phone
    const publicTracking = {
      complaintCode: complaint.complaintCode,
      title: complaint.title,
      categoryName: complaint.category?.name || 'General Maintenance',
      subcategoryName: complaint.subcategory?.name,
      hostelBlock: complaint.hostelBlock,
      roomNumber: complaint.roomNumber,
      priority: complaint.priority,
      status: complaint.status,
      assignedDepartment: complaint.category?.department?.name || 'Hostel Maintenance',
      createdAt: complaint.createdAt,
      resolvedAt: complaint.resolvedAt,
      closedAt: complaint.closedAt,
      history: (complaint.history || []).map((h) => ({
        action: h.action,
        changedByRole: h.changedByRole,
        newStatus: h.newStatus,
        createdAt: h.createdAt,
        remarks: h.remarks,
      })),
    };

    res.json({
      success: true,
      data: publicTracking,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
