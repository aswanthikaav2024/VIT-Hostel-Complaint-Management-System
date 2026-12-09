export type UserRole = 'STUDENT' | 'ADMIN' | 'STAFF';

export type ComplaintPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ComplaintStatus =
  | 'NEW'
  | 'SUBMITTED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'REOPENED'
  | 'REJECTED'
  | 'CLOSED';

export interface User {
  id: number;
  username: string; // Register Number for Student, Staff ID for Staff, admin for Admin
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  id: number;
  userId: number;
  registerNumber: string;
  fullName: string;
  hostelBlock: string;
  roomNumber: string;
  floorNumber?: number;
  yearOfStudy?: number;
  programme?: string;
  emergencyContact?: string;
}

export interface Department {
  id: number;
  code: string;
  name: string;
  description?: string;
  leadName?: string;
  contactEmail?: string;
  contactPhone?: string;
  isActive: boolean;
}

export interface Staff {
  id: number;
  userId: number;
  staffId: string;
  fullName: string;
  departmentId: number;
  phone: string;
  designation: string;
  activeTasksCount: number;
  rating: number;
  shift: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  departmentId: number;
  icon: string;
  description: string;
  isActive: boolean;
}

export interface Subcategory {
  id: number;
  categoryId: number;
  name: string;
  isActive: boolean;
}

export interface Complaint {
  id: number;
  complaintCode: string; // e.g. "HC-2026-0001"
  studentId: number;
  categoryId: number;
  subcategoryId?: number;
  title: string;
  description: string;
  hostelBlock: string;
  roomNumber: string;
  messName?: string;
  foodType?: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  assignedStaffId?: number;
  expectedCompletionDate?: string;
  proofImageUrl?: string;
  resolutionProofUrl?: string;
  preferredSlot?: string;
  contactPhone?: string;
  adminNotes?: string;
  staffNotes?: string;
  rejectionReason?: string;
  reopenReason?: string;
  resolvedAt?: string;
  closedAt?: string;
  isDraft: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ComplaintHistory {
  id: number;
  complaintId: number;
  changedByUserId?: number;
  changedByName: string;
  changedByRole: string;
  previousStatus?: ComplaintStatus;
  newStatus: ComplaintStatus;
  action: string;
  remarks?: string;
  createdAt: string;
}

export interface Feedback {
  id: number;
  complaintId: number;
  studentId: number;
  rating: number; // 1 to 5
  isResolvedSatisfied: boolean;
  wasOnTime: boolean;
  comments?: string;
  createdAt: string;
}

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ALERT' | 'ASSIGNMENT' | 'FEEDBACK_REQUEST';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PopulatedComplaint extends Complaint {
  student?: Student & { user?: { email: string; phone?: string; avatar?: string } };
  category?: Category & { department?: Department };
  subcategory?: Subcategory;
  assignedStaff?: Staff & { user?: { email: string; phone?: string }; department?: Department };
  history?: ComplaintHistory[];
  feedback?: Feedback;
}
