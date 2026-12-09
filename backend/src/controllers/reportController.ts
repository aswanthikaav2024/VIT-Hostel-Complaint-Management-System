import { Response } from 'express';
import { dbStore } from '../db/store.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getAnalytics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const summary = dbStore.getAnalyticsSummary();
    res.json({
      success: true,
      data: summary,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const exportComplaintsCsv = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { startDate, endDate, hostelBlock, categoryId, status, priority } = req.query;

    const { complaints } = dbStore.getComplaints({
      startDate: startDate as string,
      endDate: endDate as string,
      hostelBlock: hostelBlock as string,
      categoryId: categoryId ? Number(categoryId) : undefined,
      status: status as string,
      priority: priority as string,
      limit: 1000,
    });

    const headers = [
      'Complaint ID',
      'Title',
      'Category',
      'Subcategory',
      'Hostel Block',
      'Room Number',
      'Student Name',
      'Register Number',
      'Priority',
      'Status',
      'Assigned Staff',
      'Department',
      'Created Date',
      'Resolved Date',
      'Closed Date',
      'Resolution Hours',
      'Rating (1-5)',
      'Feedback Comments',
    ];

    const escapeCsv = (str: any) => {
      if (str === null || str === undefined) return '""';
      const text = String(str).replace(/"/g, '""');
      return `"${text}"`;
    };

    const rows = complaints.map((c) => {
      let resolutionHours = 'N/A';
      if (c.resolvedAt) {
        const diffMs = new Date(c.resolvedAt).getTime() - new Date(c.createdAt).getTime();
        resolutionHours = (diffMs / (1000 * 60 * 60)).toFixed(1);
      }

      return [
        escapeCsv(c.complaintCode),
        escapeCsv(c.title),
        escapeCsv(c.category?.name || 'General'),
        escapeCsv(c.subcategory?.name || 'General'),
        escapeCsv(c.hostelBlock),
        escapeCsv(c.roomNumber),
        escapeCsv(c.student?.fullName || 'N/A'),
        escapeCsv(c.student?.registerNumber || 'N/A'),
        escapeCsv(c.priority),
        escapeCsv(c.status),
        escapeCsv(c.assignedStaff?.fullName || 'Unassigned'),
        escapeCsv(c.assignedStaff?.department?.name || 'N/A'),
        escapeCsv(new Date(c.createdAt).toLocaleString()),
        escapeCsv(c.resolvedAt ? new Date(c.resolvedAt).toLocaleString() : 'Pending'),
        escapeCsv(c.closedAt ? new Date(c.closedAt).toLocaleString() : 'Open'),
        escapeCsv(resolutionHours),
        escapeCsv(c.feedback ? c.feedback.rating : 'No Rating'),
        escapeCsv(c.feedback?.comments || 'None'),
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\r\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="VIT_Chennai_Hostel_Complaints_Report_${new Date().toISOString().slice(0, 10)}.csv"`
    );
    res.status(200).send(csvContent);
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
