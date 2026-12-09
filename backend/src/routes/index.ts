import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { requireAdmin, requireStaff, requireStudent } from '../middleware/roles.js';
import { uploadEvidence } from '../middleware/upload.js';

import * as authController from '../controllers/authController.js';
import * as complaintController from '../controllers/complaintController.js';
import * as adminController from '../controllers/adminController.js';
import * as categoryController from '../controllers/categoryController.js';
import * as feedbackController from '../controllers/feedbackController.js';
import * as notificationController from '../controllers/notificationController.js';
import * as reportController from '../controllers/reportController.js';
import * as publicController from '../controllers/publicController.js';

const router = Router();

// --- PUBLIC ROUTES ---
router.get('/public/stats', publicController.getPublicStats);
router.get('/public/track/:code', publicController.trackPublicComplaint);
router.get('/categories', categoryController.getCategories);

// --- AUTHENTICATION ---
router.post('/auth/login', authController.login);
router.get('/auth/me', authenticate, authController.getMe);
router.patch('/auth/profile', authenticate, authController.updateProfile);
router.post('/auth/change-password', authenticate, authController.changePassword);
router.post('/auth/reset-data', authenticate, authController.resetData);

// --- COMPLAINTS ---
router.get('/complaints', authenticate, complaintController.getComplaints);
router.get('/complaints/:id', authenticate, complaintController.getComplaintById);

// Student Actions
router.post(
  '/complaints',
  authenticate,
  requireStudent,
  uploadEvidence.single('evidence'),
  complaintController.createComplaint
);
router.post('/complaints/:id/confirm-close', authenticate, requireStudent, complaintController.studentConfirmAndClose);
router.post('/complaints/:id/reopen', authenticate, requireStudent, complaintController.studentReopen);

// Staff Actions
router.post('/complaints/:id/start-work', authenticate, requireStaff, complaintController.staffStartWork);
router.post('/complaints/:id/progress-note', authenticate, requireStaff, complaintController.staffAddProgressNote);
router.post(
  '/complaints/:id/resolve',
  authenticate,
  requireStaff,
  uploadEvidence.single('resolutionProof'),
  complaintController.staffMarkResolved
);

// Admin Actions
router.post('/complaints/:id/assign', authenticate, requireAdmin, complaintController.assignStaff);
router.post('/complaints/:id/reject', authenticate, requireAdmin, complaintController.adminReject);
router.patch('/complaints/:id/priority', authenticate, requireAdmin, complaintController.adminChangePriority);

// Evidence upload standalone
router.post('/upload', authenticate, uploadEvidence.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ success: false, message: 'No file uploaded.' });
    return;
  }
  res.json({
    success: true,
    fileUrl: `/uploads/${req.file.filename}`,
    originalName: req.file.originalname,
  });
});

// --- ADMIN MANAGEMENT ---
router.get('/admin/metrics', authenticate, requireAdmin, adminController.getDashboardMetrics);
router.get('/admin/students', authenticate, requireAdmin, adminController.getStudents);
router.post('/admin/students', authenticate, requireAdmin, adminController.createStudent);
router.get('/admin/staff', authenticate, requireAdmin, adminController.getStaffMembers);
router.post('/admin/staff', authenticate, requireAdmin, adminController.createStaffMember);
router.get('/admin/departments', authenticate, requireAdmin, adminController.getDepartments);

// Category Admin
router.post('/categories', authenticate, requireAdmin, categoryController.createCategory);
router.patch('/categories/:id', authenticate, requireAdmin, categoryController.updateCategory);
router.post('/categories/:id/subcategories', authenticate, requireAdmin, categoryController.addSubcategory);

// --- FEEDBACK ---
router.post('/feedback', authenticate, requireStudent, feedbackController.submitFeedback);
router.get('/feedback/:complaintId', authenticate, feedbackController.getFeedbackByComplaint);

// --- NOTIFICATIONS ---
router.get('/notifications', authenticate, notificationController.getNotifications);
router.patch('/notifications/:id/read', authenticate, notificationController.markAsRead);
router.patch('/notifications/read-all', authenticate, notificationController.markAllAsRead);

// --- REPORTS & ANALYTICS ---
router.get('/reports/analytics', authenticate, requireAdmin, reportController.getAnalytics);
router.get('/reports/export-csv', authenticate, requireAdmin, reportController.exportComplaintsCsv);

export default router;
