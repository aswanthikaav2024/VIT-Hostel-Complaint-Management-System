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
  username: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  fullName?: string;
  studentProfile?: Student;
  staffProfile?: Staff & { department?: Department };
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
  user?: {
    email: string;
    phone?: string;
    avatar?: string;
  };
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
  user?: {
    email: string;
    phone?: string;
    avatar?: string;
  };
  department?: Department;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  departmentId: number;
  icon: string;
  description: string;
  isActive: boolean;
  department?: Department;
  subcategories: Subcategory[];
}

export interface Subcategory {
  id: number;
  categoryId: number;
  name: string;
  isActive: boolean;
}

export interface Complaint {
  id: number;
  complaintCode: string;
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

  student?: Student;
  category?: Category;
  subcategory?: Subcategory;
  assignedStaff?: Staff;
  history?: ComplaintHistory[];
  feedback?: Feedback;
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
  rating: number; // 1-5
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

export interface AnalyticsSummary {
  total: number;
  pending: number;
  assigned: number;
  inProgress: number;
  resolved: number;
  closed: number;
  reopened: number;
  rejected: number;
  overdue: number;
  resolutionRate: number;
  avgSatisfaction: number;
  avgResolutionHours: number;
  byCategory: { name: string; count: number }[];
  byHostelBlock: { block: string; count: number }[];
  byStatus: { status: string; count: number; key: string }[];
  byPriority: { priority: string; count: number }[];
  staffPerformance: {
    id: number;
    name: string;
    department: string;
    totalAssigned: number;
    resolvedCount: number;
    pendingCount: number;
    rating: number;
    shift: string;
  }[];
}
