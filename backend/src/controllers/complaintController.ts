import { Response } from 'express';
import { dbStore } from '../db/store.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { ComplaintPriority, ComplaintStatus } from '../types/index.js';

export const createComplaint = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'STUDENT' || !req.user.studentId) {
      res.status(403).json({ success: false, message: 'Only registered students can submit complaints.' });
      return;
    }

    const {
      categoryId,
      subcategoryId,
      title,
      description,
      hostelBlock,
      roomNumber,
      messName,
      foodType,
      priority,
      preferredSlot,
      contactPhone,
      isDraft,
    } = req.body;

    if (!title || !description || !categoryId || !hostelBlock || !roomNumber) {
      res.status(400).json({
        success: false,
        message: 'Please provide all mandatory fields (Title, Description, Category, Hostel Block, Room Number).',
      });
      return;
    }

    let proofImageUrl = undefined;
    if (req.file) {
      proofImageUrl = `/uploads/${req.file.filename}`;
    } else if (req.body.proofImageUrl) {
      proofImageUrl = req.body.proofImageUrl;
    }

    const newComplaint = dbStore.createComplaint({
      studentId: req.user.studentId,
      categoryId: Number(categoryId),
      subcategoryId: subcategoryId ? Number(subcategoryId) : undefined,
      title: title.trim(),
      description: description.trim(),
      hostelBlock: hostelBlock.trim(),
      roomNumber: roomNumber.trim(),
      messName: messName ? messName.trim() : undefined,
      foodType: foodType ? foodType.trim() : undefined,
      priority: (priority as ComplaintPriority) || 'MEDIUM',
      status: isDraft ? 'NEW' : 'SUBMITTED',
      preferredSlot,
      contactPhone: contactPhone || req.user.phone,
      proofImageUrl,
      isDraft: Boolean(isDraft),
    });

    // Notify student
    dbStore.createNotification({
      userId: req.user.userId,
      title: 'Complaint Registered Successfully',
      message: `Your complaint ${newComplaint.complaintCode} (${newComplaint.title}) has been submitted and is under admin review.`,
      type: 'SUCCESS',
      link: `/student/complaints/${newComplaint.id}`,
      isRead: false,
    });

    // Notify admins (user id 1)
    const adminUser = dbStore.getUsers().find((u) => u.role === 'ADMIN');
    if (adminUser) {
      dbStore.createNotification({
        userId: adminUser.id,
        title: priority === 'CRITICAL' ? '⚠️ CRITICAL Hostel Complaint' : 'New Complaint Submitted',
        message: `${newComplaint.complaintCode} reported in ${newComplaint.hostelBlock} Room ${newComplaint.roomNumber}: ${newComplaint.title}`,
        type: priority === 'CRITICAL' ? 'ALERT' : 'INFO',
        link: `/admin/complaints/${newComplaint.id}`,
        isRead: false,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaint: newComplaint,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getComplaints = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const {
      status,
      priority,
      categoryId,
      hostelBlock,
      search,
      startDate,
      endDate,
      page = '1',
      limit = '20',
      assignedOnly,
    } = req.query;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 20;
    const offset = (pageNum - 1) * limitNum;

    const filterObj: any = {
      status: status ? (status as string) : undefined,
      priority: priority ? (priority as string) : undefined,
      categoryId: categoryId ? parseInt(categoryId as string, 10) : undefined,
      hostelBlock: hostelBlock ? (hostelBlock as string) : undefined,
      search: search ? (search as string) : undefined,
      startDate: startDate ? (startDate as string) : undefined,
      endDate: endDate ? (endDate as string) : undefined,
      offset,
      limit: limitNum,
    };

    // Role-based restrictions
    if (req.user.role === 'STUDENT') {
      filterObj.studentId = req.user.studentId;
    } else if (req.user.role === 'STAFF') {
      if (assignedOnly === 'true' || assignedOnly === undefined) {
        filterObj.assignedStaffId = req.user.staffId;
      }
    }

    const result = dbStore.getComplaints(filterObj);

    res.json({
      success: true,
      data: result.complaints,
      pagination: {
        total: result.total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(result.total / limitNum) || 1,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getComplaintById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const id = parseInt(req.params.id, 10);
    const complaint = dbStore.getComplaintById(id);

    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    // Role guard: student can only access their own
    if (req.user.role === 'STUDENT' && complaint.studentId !== req.user.studentId) {
      res.status(403).json({ success: false, message: 'You are not authorized to view this complaint.' });
      return;
    }

    res.json({
      success: true,
      complaint,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const assignStaff = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'Only administrators can assign complaints.' });
      return;
    }

    const id = parseInt(req.params.id, 10);
    const { staffId, expectedCompletionDate, priority, adminNotes } = req.body;

    const complaint = dbStore.getComplaintById(id);
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    const staffMember = dbStore.getStaffById(Number(staffId));
    if (!staffMember) {
      res.status(400).json({ success: false, message: 'Selected staff member does not exist.' });
      return;
    }

    const previousStatus = complaint.status;
    const updates: any = {
      assignedStaffId: staffMember.id,
      status: 'ASSIGNED',
      adminNotes: adminNotes !== undefined ? adminNotes : complaint.adminNotes,
    };
    if (expectedCompletionDate) updates.expectedCompletionDate = expectedCompletionDate;
    if (priority) updates.priority = priority;

    const updated = dbStore.updateComplaint(id, updates);

    // Increment staff active tasks count
    dbStore.updateStaff(staffMember.id, { activeTasksCount: staffMember.activeTasksCount + 1 });

    // History log
    dbStore.addComplaintHistory({
      complaintId: id,
      changedByUserId: req.user.userId,
      changedByName: req.user.fullName || 'Hostel Admin',
      changedByRole: 'ADMIN',
      previousStatus,
      newStatus: 'ASSIGNED',
      action: 'Staff Assigned',
      remarks: `Assigned to ${staffMember.fullName} (${staffMember.department?.name || 'Department'}). SLA Due: ${expectedCompletionDate || 'Standard 24h'}. Notes: ${adminNotes || 'None'}`,
    });

    // Notify Staff
    dbStore.createNotification({
      userId: staffMember.userId,
      title: 'New Complaint Assignment',
      message: `You have been assigned ${complaint.complaintCode} (${complaint.title}) in ${complaint.hostelBlock} Room ${complaint.roomNumber}.`,
      type: 'ASSIGNMENT',
      link: `/staff/complaints/${complaint.id}`,
      isRead: false,
    });

    // Notify Student
    if (complaint.student) {
      const studentUser = dbStore.getUserById(complaint.student.userId);
      if (studentUser) {
        dbStore.createNotification({
          userId: studentUser.id,
          title: 'Complaint Assigned to Technician',
          message: `Your complaint ${complaint.complaintCode} has been assigned to ${staffMember.fullName}. Expected completion: ${expectedCompletionDate ? new Date(expectedCompletionDate).toLocaleDateString() : 'Within 24 Hours'}.`,
          type: 'INFO',
          link: `/student/complaints/${complaint.id}`,
          isRead: false,
        });
      }
    }

    res.json({
      success: true,
      message: `Complaint successfully assigned to ${staffMember.fullName}.`,
      complaint: updated,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const staffStartWork = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'STAFF' || !req.user.staffId) {
      res.status(403).json({ success: false, message: 'Only assigned staff can start work.' });
      return;
    }

    const id = parseInt(req.params.id, 10);
    const complaint = dbStore.getComplaintById(id);

    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    if (complaint.assignedStaffId !== req.user.staffId) {
      res.status(403).json({ success: false, message: 'You are not assigned to this complaint.' });
      return;
    }

    const previousStatus = complaint.status;
    const { staffNotes } = req.body;

    const updated = dbStore.updateComplaint(id, {
      status: 'IN_PROGRESS',
      staffNotes: staffNotes || complaint.staffNotes,
    });

    // History log
    dbStore.addComplaintHistory({
      complaintId: id,
      changedByUserId: req.user.userId,
      changedByName: req.user.fullName || 'Staff',
      changedByRole: 'STAFF',
      previousStatus,
      newStatus: 'IN_PROGRESS',
      action: 'Work Started',
      remarks: staffNotes || 'Staff technician accepted assignment and started maintenance work.',
    });

    // Notify student
    if (complaint.student) {
      const studentUser = dbStore.getUserById(complaint.student.userId);
      if (studentUser) {
        dbStore.createNotification({
          userId: studentUser.id,
          title: 'Work in Progress',
          message: `Technician has started maintenance work on your complaint ${complaint.complaintCode}.`,
          type: 'INFO',
          link: `/student/complaints/${complaint.id}`,
          isRead: false,
        });
      }
    }

    res.json({
      success: true,
      message: 'Work status marked as IN_PROGRESS.',
      complaint: updated,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const staffAddProgressNote = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'STAFF' || !req.user.staffId) {
      res.status(403).json({ success: false, message: 'Only staff can add progress notes.' });
      return;
    }

    const id = parseInt(req.params.id, 10);
    const { note } = req.body;

    if (!note || !note.trim()) {
      res.status(400).json({ success: false, message: 'Progress note text is required.' });
      return;
    }

    const complaint = dbStore.getComplaintById(id);
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    const currentNotes = complaint.staffNotes ? `${complaint.staffNotes}\n\n[${new Date().toLocaleTimeString()}]: ${note.trim()}` : note.trim();
    const updated = dbStore.updateComplaint(id, { staffNotes: currentNotes });

    dbStore.addComplaintHistory({
      complaintId: id,
      changedByUserId: req.user.userId,
      changedByName: req.user.fullName || 'Staff',
      changedByRole: 'STAFF',
      previousStatus: complaint.status,
      newStatus: complaint.status,
      action: 'Progress Note Added',
      remarks: note.trim(),
    });

    res.json({
      success: true,
      message: 'Progress note added successfully.',
      complaint: updated,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const staffMarkResolved = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'STAFF' || !req.user.staffId) {
      res.status(403).json({ success: false, message: 'Only staff can mark complaints as resolved.' });
      return;
    }

    const id = parseInt(req.params.id, 10);
    const complaint = dbStore.getComplaintById(id);

    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    if (complaint.assignedStaffId !== req.user.staffId) {
      res.status(403).json({ success: false, message: 'You are not assigned to this complaint.' });
      return;
    }

    const { resolutionRemarks } = req.body;
    let resolutionProofUrl = undefined;
    if (req.file) {
      resolutionProofUrl = `/uploads/${req.file.filename}`;
    }

    const previousStatus = complaint.status;
    const now = new Date().toISOString();

    const updated = dbStore.updateComplaint(id, {
      status: 'RESOLVED',
      resolvedAt: now,
      resolutionProofUrl: resolutionProofUrl || complaint.resolutionProofUrl,
      staffNotes: resolutionRemarks
        ? `${complaint.staffNotes || ''}\n\n[RESOLVED]: ${resolutionRemarks}`.trim()
        : complaint.staffNotes,
    });

    // History log
    dbStore.addComplaintHistory({
      complaintId: id,
      changedByUserId: req.user.userId,
      changedByName: req.user.fullName || 'Staff',
      changedByRole: 'STAFF',
      previousStatus,
      newStatus: 'RESOLVED',
      action: 'Marked as Resolved',
      remarks: resolutionRemarks || 'Technician completed the repair work and tested functionality.',
    });

    // Notify student with feedback request
    if (complaint.student) {
      const studentUser = dbStore.getUserById(complaint.student.userId);
      if (studentUser) {
        dbStore.createNotification({
          userId: studentUser.id,
          title: 'Action Required: Verify Resolution & Feedback',
          message: `Your complaint ${complaint.complaintCode} (${complaint.title}) has been marked as Resolved by the technician. Please verify and confirm resolution.`,
          type: 'FEEDBACK_REQUEST',
          link: `/student/complaints/${complaint.id}`,
          isRead: false,
        });
      }
    }

    res.json({
      success: true,
      message: 'Complaint marked as RESOLVED. Student has been notified for verification.',
      complaint: updated,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const studentConfirmAndClose = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'STUDENT' || !req.user.studentId) {
      res.status(403).json({ success: false, message: 'Only the resident student can confirm resolution.' });
      return;
    }

    const id = parseInt(req.params.id, 10);
    const complaint = dbStore.getComplaintById(id);

    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    if (complaint.studentId !== req.user.studentId) {
      res.status(403).json({ success: false, message: 'You can only confirm your own complaints.' });
      return;
    }

    const previousStatus = complaint.status;
    const now = new Date().toISOString();

    const updated = dbStore.updateComplaint(id, {
      status: 'CLOSED',
      closedAt: now,
    });

    // Reduce staff active tasks count
    if (complaint.assignedStaffId) {
      const st = dbStore.getStaffById(complaint.assignedStaffId);
      if (st && st.activeTasksCount > 0) {
        dbStore.updateStaff(st.id, { activeTasksCount: st.activeTasksCount - 1 });
      }
    }

    // History log
    dbStore.addComplaintHistory({
      complaintId: id,
      changedByUserId: req.user.userId,
      changedByName: req.user.fullName || 'Student',
      changedByRole: 'STUDENT',
      previousStatus,
      newStatus: 'CLOSED',
      action: 'Confirmed & Closed',
      remarks: 'Student verified that the issue is satisfactorily resolved and closed the complaint.',
    });

    res.json({
      success: true,
      message: 'Complaint confirmed and closed. Thank you for your feedback!',
      complaint: updated,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const studentReopen = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'STUDENT' || !req.user.studentId) {
      res.status(403).json({ success: false, message: 'Only the student can reopen a complaint.' });
      return;
    }

    const id = parseInt(req.params.id, 10);
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      res.status(400).json({ success: false, message: 'Please provide a reason why the issue is not fixed.' });
      return;
    }

    const complaint = dbStore.getComplaintById(id);
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    if (complaint.studentId !== req.user.studentId) {
      res.status(403).json({ success: false, message: 'You can only reopen your own complaints.' });
      return;
    }

    const previousStatus = complaint.status;

    const updated = dbStore.updateComplaint(id, {
      status: 'REOPENED',
      reopenReason: reason.trim(),
    });

    // History log
    dbStore.addComplaintHistory({
      complaintId: id,
      changedByUserId: req.user.userId,
      changedByName: req.user.fullName || 'Student',
      changedByRole: 'STUDENT',
      previousStatus,
      newStatus: 'REOPENED',
      action: 'Complaint Reopened',
      remarks: `Student reported problem persists: ${reason.trim()}`,
    });

    // Notify Staff if assigned
    if (complaint.assignedStaff) {
      const staffUser = dbStore.getUserById(complaint.assignedStaff.userId);
      if (staffUser) {
        dbStore.createNotification({
          userId: staffUser.id,
          title: '⚠️ Complaint Reopened by Student',
          message: `${complaint.complaintCode} (${complaint.title}) in ${complaint.hostelBlock} Room ${complaint.roomNumber} was reopened: "${reason.trim()}"`,
          type: 'ALERT',
          link: `/staff/complaints/${complaint.id}`,
          isRead: false,
        });
      }
    }

    // Notify Admin
    const adminUser = dbStore.getUsers().find((u) => u.role === 'ADMIN');
    if (adminUser) {
      dbStore.createNotification({
        userId: adminUser.id,
        title: '⚠️ Reopened Complaint Alert',
        message: `${complaint.complaintCode} was reopened by resident. Reason: ${reason.trim()}`,
        type: 'ALERT',
        link: `/admin/complaints/${complaint.id}`,
        isRead: false,
      });
    }

    res.json({
      success: true,
      message: 'Complaint has been reopened. The maintenance team has been notified urgently.',
      complaint: updated,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const adminReject = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'Only administrators can reject complaints.' });
      return;
    }

    const id = parseInt(req.params.id, 10);
    const { reason } = req.body;

    if (!reason || !reason.trim()) {
      res.status(400).json({ success: false, message: 'Rejection reason is required.' });
      return;
    }

    const complaint = dbStore.getComplaintById(id);
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    const previousStatus = complaint.status;
    const now = new Date().toISOString();

    const updated = dbStore.updateComplaint(id, {
      status: 'REJECTED',
      rejectionReason: reason.trim(),
      closedAt: now,
    });

    dbStore.addComplaintHistory({
      complaintId: id,
      changedByUserId: req.user.userId,
      changedByName: req.user.fullName || 'Hostel Admin',
      changedByRole: 'ADMIN',
      previousStatus,
      newStatus: 'REJECTED',
      action: 'Complaint Rejected',
      remarks: `Reason: ${reason.trim()}`,
    });

    // Notify student
    if (complaint.student) {
      const studentUser = dbStore.getUserById(complaint.student.userId);
      if (studentUser) {
        dbStore.createNotification({
          userId: studentUser.id,
          title: 'Complaint Rejected / Closed',
          message: `Your complaint ${complaint.complaintCode} was reviewed and rejected. Reason: ${reason.trim()}`,
          type: 'WARNING',
          link: `/student/complaints/${complaint.id}`,
          isRead: false,
        });
      }
    }

    res.json({
      success: true,
      message: 'Complaint rejected successfully.',
      complaint: updated,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const adminChangePriority = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'Only administrators can change priority.' });
      return;
    }

    const id = parseInt(req.params.id, 10);
    const { priority } = req.body;

    if (!priority) {
      res.status(400).json({ success: false, message: 'Priority value is required.' });
      return;
    }

    const complaint = dbStore.getComplaintById(id);
    if (!complaint) {
      res.status(404).json({ success: false, message: 'Complaint not found.' });
      return;
    }

    const updated = dbStore.updateComplaint(id, { priority });

    dbStore.addComplaintHistory({
      complaintId: id,
      changedByUserId: req.user.userId,
      changedByName: req.user.fullName || 'Hostel Admin',
      changedByRole: 'ADMIN',
      previousStatus: complaint.status,
      newStatus: complaint.status,
      action: 'Priority Updated',
      remarks: `Priority updated from ${complaint.priority} to ${priority}`,
    });

    res.json({
      success: true,
      message: `Priority updated to ${priority}.`,
      complaint: updated,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
