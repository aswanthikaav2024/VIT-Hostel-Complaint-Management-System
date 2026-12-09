import fs from 'fs';
import path from 'path';
import {
  User,
  Student,
  Staff,
  Department,
  Category,
  Subcategory,
  Complaint,
  ComplaintHistory,
  Feedback,
  Notification,
  PopulatedComplaint,
  ComplaintStatus,
  ComplaintPriority,
} from '../types/index.js';
import {
  initialUsers,
  initialDepartments,
  initialCategories,
  initialComplaints,
  initialHistories,
  initialFeedbacks,
  initialNotifications,
} from '../seeds/seedData.js';

interface DatabaseSchema {
  users: User[];
  students: Student[];
  staff: Staff[];
  departments: Department[];
  categories: Category[];
  subcategories: Subcategory[];
  complaints: Complaint[];
  complaintHistory: ComplaintHistory[];
  feedbacks: Feedback[];
  notifications: Notification[];
}

import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'hostel_db.json');

class RelationalDatabaseStore {
  private data!: DatabaseSchema;

  constructor() {
    this.init();
  }

  private init() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        console.log('[DB-STORE] Loaded database successfully from disk.');
        return;
      } catch (err) {
        console.error('[DB-STORE] Error reading db file, resetting with seed data:', err);
      }
    }

    this.resetSeed();
  }

  public resetSeed() {
    // Flatten seed users
    const users: User[] = [];
    const students: Student[] = [];
    const staff: Staff[] = [];

    for (const u of initialUsers) {
      const { studentProfile, staffProfile, ...userData } = u as any;
      users.push(userData);
      if (studentProfile) {
        students.push(studentProfile);
      }
      if (staffProfile) {
        staff.push(staffProfile);
      }
    }

    // Flatten categories & subcategories
    const categories: Category[] = [];
    const subcategories: Subcategory[] = [];
    let subCatId = 1;

    for (const cat of initialCategories) {
      const { subcategories: subList, ...catData } = cat;
      categories.push(catData);
      for (const name of subList) {
        subcategories.push({
          id: subCatId++,
          categoryId: cat.id,
          name,
          isActive: true,
        });
      }
    }

    this.data = {
      users,
      students,
      staff,
      departments: [...initialDepartments],
      categories,
      subcategories,
      complaints: [...initialComplaints],
      complaintHistory: [...initialHistories],
      feedbacks: [...initialFeedbacks],
      notifications: [...initialNotifications],
    };

    this.save();
    console.log('[DB-STORE] Database initialized with realistic VIT Chennai seed data.');
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[DB-STORE] Error saving database:', err);
    }
  }

  // --- USERS ---
  public getUsers(): User[] {
    return this.data.users;
  }

  public getUserById(id: number): User | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  public getUserByUsername(username: string): User | undefined {
    return this.data.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  }

  public getUserByEmail(email: string): User | undefined {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  public createUser(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): User {
    const maxId = this.data.users.reduce((max, u) => Math.max(max, u.id), 0);
    const now = new Date().toISOString();
    const newUser: User = {
      ...user,
      id: maxId + 1,
      createdAt: now,
      updatedAt: now,
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  public updateUser(id: number, updates: Partial<User>): User | undefined {
    const index = this.data.users.findIndex((u) => u.id === id);
    if (index === -1) return undefined;
    this.data.users[index] = {
      ...this.data.users[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.save();
    return this.data.users[index];
  }

  // --- STUDENTS ---
  public getStudents(): (Student & { user: User })[] {
    return this.data.students.map((s) => {
      const user = this.getUserById(s.userId)!;
      return { ...s, user };
    });
  }

  public getStudentById(id: number): (Student & { user: User }) | undefined {
    const s = this.data.students.find((st) => st.id === id);
    if (!s) return undefined;
    const user = this.getUserById(s.userId)!;
    return { ...s, user };
  }

  public getStudentByUserId(userId: number): Student | undefined {
    return this.data.students.find((s) => s.userId === userId);
  }

  public createStudent(student: Omit<Student, 'id'>): Student {
    const maxId = this.data.students.reduce((max, s) => Math.max(max, s.id), 0);
    const newStudent: Student = {
      ...student,
      id: maxId + 1,
    };
    this.data.students.push(newStudent);
    this.save();
    return newStudent;
  }

  public updateStudent(id: number, updates: Partial<Student>): Student | undefined {
    const index = this.data.students.findIndex((s) => s.id === id);
    if (index === -1) return undefined;
    this.data.students[index] = { ...this.data.students[index], ...updates };
    this.save();
    return this.data.students[index];
  }

  // --- STAFF ---
  public getStaff(): (Staff & { user: User; department: Department })[] {
    return this.data.staff.map((st) => {
      const user = this.getUserById(st.userId)!;
      const department = this.getDepartmentById(st.departmentId)!;
      return { ...st, user, department };
    });
  }

  public getStaffById(id: number): (Staff & { user: User; department: Department }) | undefined {
    const st = this.data.staff.find((s) => s.id === id);
    if (!st) return undefined;
    const user = this.getUserById(st.userId)!;
    const department = this.getDepartmentById(st.departmentId)!;
    return { ...st, user, department };
  }

  public getStaffByUserId(userId: number): Staff | undefined {
    return this.data.staff.find((s) => s.userId === userId);
  }

  public createStaff(staffMember: Omit<Staff, 'id'>): Staff {
    const maxId = this.data.staff.reduce((max, s) => Math.max(max, s.id), 0);
    const newStaff: Staff = {
      ...staffMember,
      id: maxId + 1,
    };
    this.data.staff.push(newStaff);
    this.save();
    return newStaff;
  }

  public updateStaff(id: number, updates: Partial<Staff>): Staff | undefined {
    const index = this.data.staff.findIndex((s) => s.id === id);
    if (index === -1) return undefined;
    this.data.staff[index] = { ...this.data.staff[index], ...updates };
    this.save();
    return this.data.staff[index];
  }

  // --- DEPARTMENTS ---
  public getDepartments(): Department[] {
    return this.data.departments;
  }

  public getDepartmentById(id: number): Department | undefined {
    return this.data.departments.find((d) => d.id === id);
  }

  // --- CATEGORIES & SUBCATEGORIES ---
  public getCategories(): (Category & { department?: Department; subcategories: Subcategory[] })[] {
    return this.data.categories.map((cat) => {
      const department = this.getDepartmentById(cat.departmentId);
      const subcategories = this.data.subcategories.filter((sub) => sub.categoryId === cat.id && sub.isActive);
      return { ...cat, department, subcategories };
    });
  }

  public getCategoryById(id: number): (Category & { department?: Department; subcategories: Subcategory[] }) | undefined {
    const cat = this.data.categories.find((c) => c.id === id);
    if (!cat) return undefined;
    const department = this.getDepartmentById(cat.departmentId);
    const subcategories = this.data.subcategories.filter((sub) => sub.categoryId === cat.id);
    return { ...cat, department, subcategories };
  }

  public createCategory(category: Omit<Category, 'id'>): Category {
    const maxId = this.data.categories.reduce((max, c) => Math.max(max, c.id), 0);
    const newCat: Category = { ...category, id: maxId + 1 };
    this.data.categories.push(newCat);
    this.save();
    return newCat;
  }

  public updateCategory(id: number, updates: Partial<Category>): Category | undefined {
    const index = this.data.categories.findIndex((c) => c.id === id);
    if (index === -1) return undefined;
    this.data.categories[index] = { ...this.data.categories[index], ...updates };
    this.save();
    return this.data.categories[index];
  }

  public deleteCategory(id: number): boolean {
    const index = this.data.categories.findIndex((c) => c.id === id);
    if (index === -1) return false;
    this.data.categories[index].isActive = false;
    this.save();
    return true;
  }

  public createSubcategory(sub: Omit<Subcategory, 'id'>): Subcategory {
    const maxId = this.data.subcategories.reduce((max, s) => Math.max(max, s.id), 0);
    const newSub: Subcategory = { ...sub, id: maxId + 1 };
    this.data.subcategories.push(newSub);
    this.save();
    return newSub;
  }

  public deleteSubcategory(id: number): boolean {
    const index = this.data.subcategories.findIndex((s) => s.id === id);
    if (index === -1) return false;
    this.data.subcategories[index].isActive = false;
    this.save();
    return true;
  }

  // --- COMPLAINTS & RELATIONS ---
  public populateComplaint(complaint: Complaint): PopulatedComplaint {
    const student = this.data.students.find((s) => s.id === complaint.studentId);
    let studentPopulated: any = undefined;
    if (student) {
      const u = this.getUserById(student.userId);
      studentPopulated = {
        ...student,
        user: u ? { email: u.email, phone: u.phone, avatar: u.avatar } : undefined,
      };
    }

    const category = this.data.categories.find((c) => c.id === complaint.categoryId);
    let categoryPopulated: any = undefined;
    if (category) {
      const dept = this.getDepartmentById(category.departmentId);
      categoryPopulated = { ...category, department: dept };
    }

    const subcategory = complaint.subcategoryId
      ? this.data.subcategories.find((s) => s.id === complaint.subcategoryId)
      : undefined;

    let assignedStaffPopulated: any = undefined;
    if (complaint.assignedStaffId) {
      const st = this.data.staff.find((s) => s.id === complaint.assignedStaffId);
      if (st) {
        const u = this.getUserById(st.userId);
        const dept = this.getDepartmentById(st.departmentId);
        assignedStaffPopulated = {
          ...st,
          user: u ? { email: u.email, phone: u.phone } : undefined,
          department: dept,
        };
      }
    }

    const history = this.data.complaintHistory
      .filter((h) => h.complaintId === complaint.id)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    const feedback = this.data.feedbacks.find((f) => f.complaintId === complaint.id);

    return {
      ...complaint,
      student: studentPopulated,
      category: categoryPopulated,
      subcategory,
      assignedStaff: assignedStaffPopulated,
      history,
      feedback,
    };
  }

  public getComplaints(filters?: {
    studentId?: number;
    assignedStaffId?: number;
    status?: ComplaintStatus | string;
    priority?: ComplaintPriority | string;
    categoryId?: number;
    hostelBlock?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }): { complaints: PopulatedComplaint[]; total: number } {
    let result = this.data.complaints.map((c) => this.populateComplaint(c));

    if (filters) {
      if (filters.studentId) {
        result = result.filter((c) => c.studentId === filters.studentId);
      }
      if (filters.assignedStaffId) {
        result = result.filter((c) => c.assignedStaffId === filters.assignedStaffId);
      }
      if (filters.status && filters.status !== 'ALL') {
        result = result.filter((c) => c.status === filters.status);
      }
      if (filters.priority && filters.priority !== 'ALL') {
        result = result.filter((c) => c.priority === filters.priority);
      }
      if (filters.categoryId) {
        result = result.filter((c) => c.categoryId === filters.categoryId);
      }
      if (filters.hostelBlock && filters.hostelBlock !== 'ALL') {
        result = result.filter((c) => c.hostelBlock.toLowerCase().includes(filters.hostelBlock!.toLowerCase()));
      }
      if (filters.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(
          (c) =>
            c.complaintCode.toLowerCase().includes(q) ||
            c.title.toLowerCase().includes(q) ||
            c.description.toLowerCase().includes(q) ||
            c.roomNumber.toLowerCase().includes(q) ||
            c.hostelBlock.toLowerCase().includes(q) ||
            c.student?.fullName.toLowerCase().includes(q) ||
            c.student?.registerNumber.toLowerCase().includes(q) ||
            c.category?.name.toLowerCase().includes(q)
        );
      }
      if (filters.startDate) {
        const start = new Date(filters.startDate).getTime();
        result = result.filter((c) => new Date(c.createdAt).getTime() >= start);
      }
      if (filters.endDate) {
        const end = new Date(filters.endDate).getTime();
        result = result.filter((c) => new Date(c.createdAt).getTime() <= end);
      }
    }

    // Sort newest first
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const total = result.length;
    const offset = filters?.offset || 0;
    const limit = filters?.limit || 50;
    const paginated = result.slice(offset, offset + limit);

    return { complaints: paginated, total };
  }

  public getComplaintById(id: number): PopulatedComplaint | undefined {
    const c = this.data.complaints.find((comp) => comp.id === id);
    if (!c) return undefined;
    return this.populateComplaint(c);
  }

  public getComplaintByCode(code: string): PopulatedComplaint | undefined {
    const c = this.data.complaints.find(
      (comp) => comp.complaintCode.trim().toLowerCase() === code.trim().toLowerCase()
    );
    if (!c) return undefined;
    return this.populateComplaint(c);
  }

  public createComplaint(complaintData: Omit<Complaint, 'id' | 'complaintCode' | 'createdAt' | 'updatedAt'>): PopulatedComplaint {
    const maxId = this.data.complaints.reduce((max, c) => Math.max(max, c.id), 0);
    const id = maxId + 1;
    const currentYear = new Date().getFullYear();
    const formattedCode = `HC-${currentYear}-${String(id).padStart(4, '0')}`;
    const now = new Date().toISOString();

    const newComplaint: Complaint = {
      ...complaintData,
      id,
      complaintCode: formattedCode,
      createdAt: now,
      updatedAt: now,
    };

    this.data.complaints.push(newComplaint);

    // Record initial history
    const student = this.data.students.find((s) => s.id === complaintData.studentId);
    this.addComplaintHistory({
      complaintId: id,
      changedByName: student ? student.fullName : 'Student',
      changedByRole: 'STUDENT',
      previousStatus: undefined,
      newStatus: complaintData.status || 'SUBMITTED',
      action: 'Complaint Registered',
      remarks: `Submitted complaint: ${complaintData.title}`,
    });

    this.save();
    return this.populateComplaint(newComplaint);
  }

  public updateComplaint(id: number, updates: Partial<Complaint>): PopulatedComplaint | undefined {
    const index = this.data.complaints.findIndex((c) => c.id === id);
    if (index === -1) return undefined;

    this.data.complaints[index] = {
      ...this.data.complaints[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.save();
    return this.populateComplaint(this.data.complaints[index]);
  }

  // --- COMPLAINT HISTORY ---
  public addComplaintHistory(historyData: Omit<ComplaintHistory, 'id' | 'createdAt'>): ComplaintHistory {
    const maxId = this.data.complaintHistory.reduce((max, h) => Math.max(max, h.id), 0);
    const newHistory: ComplaintHistory = {
      ...historyData,
      id: maxId + 1,
      createdAt: new Date().toISOString(),
    };
    this.data.complaintHistory.push(newHistory);
    this.save();
    return newHistory;
  }

  // --- FEEDBACK ---
  public createFeedback(feedbackData: Omit<Feedback, 'id' | 'createdAt'>): Feedback {
    // Check if feedback already exists for this complaint
    const existing = this.data.feedbacks.find((f) => f.complaintId === feedbackData.complaintId);
    if (existing) {
      throw new Error('Feedback has already been submitted for this complaint.');
    }

    const maxId = this.data.feedbacks.reduce((max, f) => Math.max(max, f.id), 0);
    const newFeedback: Feedback = {
      ...feedbackData,
      id: maxId + 1,
      createdAt: new Date().toISOString(),
    };
    this.data.feedbacks.push(newFeedback);

    // Update staff rating if assigned
    const complaint = this.data.complaints.find((c) => c.id === feedbackData.complaintId);
    if (complaint && complaint.assignedStaffId) {
      const staffFeedbacks = this.data.feedbacks.filter((f) => {
        const comp = this.data.complaints.find((c) => c.id === f.complaintId);
        return comp && comp.assignedStaffId === complaint.assignedStaffId;
      });
      const avgRating =
        staffFeedbacks.reduce((acc, curr) => acc + curr.rating, 0) / (staffFeedbacks.length || 1);
      const staffIdx = this.data.staff.findIndex((s) => s.id === complaint.assignedStaffId);
      if (staffIdx !== -1) {
        this.data.staff[staffIdx].rating = Number(avgRating.toFixed(1));
      }
    }

    this.save();
    return newFeedback;
  }

  public getFeedbackByComplaintId(complaintId: number): Feedback | undefined {
    return this.data.feedbacks.find((f) => f.complaintId === complaintId);
  }

  // --- NOTIFICATIONS ---
  public getNotificationsByUserId(userId: number): Notification[] {
    return this.data.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public createNotification(notifData: Omit<Notification, 'id' | 'createdAt'>): Notification {
    const maxId = this.data.notifications.reduce((max, n) => Math.max(max, n.id), 0);
    const newNotif: Notification = {
      ...notifData,
      id: maxId + 1,
      createdAt: new Date().toISOString(),
    };
    this.data.notifications.push(newNotif);
    this.save();
    return newNotif;
  }

  public markNotificationAsRead(id: number, userId: number): boolean {
    const notif = this.data.notifications.find((n) => n.id === id && n.userId === userId);
    if (!notif) return false;
    notif.isRead = true;
    this.save();
    return true;
  }

  public markAllNotificationsAsRead(userId: number): number {
    let count = 0;
    for (const notif of this.data.notifications) {
      if (notif.userId === userId && !notif.isRead) {
        notif.isRead = true;
        count++;
      }
    }
    this.save();
    return count;
  }

  // --- ADVANCED ANALYTICS & REPORTS ---
  public getAnalyticsSummary() {
    const total = this.data.complaints.length;
    const pending = this.data.complaints.filter((c) => c.status === 'SUBMITTED' || c.status === 'NEW').length;
    const assigned = this.data.complaints.filter((c) => c.status === 'ASSIGNED').length;
    const inProgress = this.data.complaints.filter((c) => c.status === 'IN_PROGRESS').length;
    const resolved = this.data.complaints.filter((c) => c.status === 'RESOLVED').length;
    const closed = this.data.complaints.filter((c) => c.status === 'CLOSED').length;
    const reopened = this.data.complaints.filter((c) => c.status === 'REOPENED').length;
    const rejected = this.data.complaints.filter((c) => c.status === 'REJECTED').length;

    // Overdue check (> 48 hours and not resolved/closed)
    const now = Date.now();
    const overdue = this.data.complaints.filter((c) => {
      if (['RESOLVED', 'CLOSED', 'REJECTED'].includes(c.status)) return false;
      const createdTime = new Date(c.createdAt).getTime();
      return now - createdTime > 48 * 60 * 60 * 1000;
    }).length;

    // Average Resolution Time (in hours) for resolved/closed complaints
    const resolvedComplaints = this.data.complaints.filter((c) => c.resolvedAt);
    let avgResolutionHours = 0;
    if (resolvedComplaints.length > 0) {
      const totalHours = resolvedComplaints.reduce((acc, curr) => {
        const duration = new Date(curr.resolvedAt!).getTime() - new Date(curr.createdAt).getTime();
        return acc + duration / (1000 * 60 * 60);
      }, 0);
      avgResolutionHours = Number((totalHours / resolvedComplaints.length).toFixed(1));
    }

    // Complaints by Category
    const categoryCounts: Record<string, number> = {};
    for (const cat of this.data.categories) {
      categoryCounts[cat.name] = 0;
    }
    for (const comp of this.data.complaints) {
      const cat = this.data.categories.find((c) => c.id === comp.categoryId);
      if (cat) {
        categoryCounts[cat.name] = (categoryCounts[cat.name] || 0) + 1;
      }
    }

    const byCategory = Object.entries(categoryCounts).map(([name, count]) => ({
      name,
      count,
    }));

    // Complaints by Hostel Block
    const blockCounts: Record<string, number> = {};
    for (const comp of this.data.complaints) {
      blockCounts[comp.hostelBlock] = (blockCounts[comp.hostelBlock] || 0) + 1;
    }
    const byHostelBlock = Object.entries(blockCounts).map(([block, count]) => ({
      block,
      count,
    }));

    // Complaints by Status
    const byStatus = [
      { status: 'Pending Review', count: pending, key: 'SUBMITTED' },
      { status: 'Assigned', count: assigned, key: 'ASSIGNED' },
      { status: 'In Progress', count: inProgress, key: 'IN_PROGRESS' },
      { status: 'Resolved', count: resolved, key: 'RESOLVED' },
      { status: 'Closed', count: closed, key: 'CLOSED' },
      { status: 'Reopened', count: reopened, key: 'REOPENED' },
      { status: 'Rejected', count: rejected, key: 'REJECTED' },
    ];

    // Priority Distribution
    const byPriority = [
      { priority: 'Critical', count: this.data.complaints.filter((c) => c.priority === 'CRITICAL').length },
      { priority: 'High', count: this.data.complaints.filter((c) => c.priority === 'HIGH').length },
      { priority: 'Medium', count: this.data.complaints.filter((c) => c.priority === 'MEDIUM').length },
      { priority: 'Low', count: this.data.complaints.filter((c) => c.priority === 'LOW').length },
    ];

    // Staff Performance Leaderboard
    const staffPerformance = this.data.staff.map((st) => {
      const user = this.getUserById(st.userId);
      const dept = this.getDepartmentById(st.departmentId);
      const assigned = this.data.complaints.filter((c) => c.assignedStaffId === st.id);
      const staffResolved = assigned.filter((c) => c.status === 'RESOLVED' || c.status === 'CLOSED');
      const staffPending = assigned.filter((c) => c.status === 'ASSIGNED' || c.status === 'IN_PROGRESS');

      return {
        id: st.id,
        name: st.fullName,
        department: dept ? dept.name : 'Maintenance',
        totalAssigned: assigned.length,
        resolvedCount: staffResolved.length,
        pendingCount: staffPending.length,
        rating: st.rating,
        shift: st.shift,
      };
    });

    // Resolution rate %
    const resolutionRate = total > 0 ? Number((((resolved + closed) / total) * 100).toFixed(1)) : 100;

    // Satisfaction score
    const feedbacks = this.data.feedbacks;
    const avgSatisfaction =
      feedbacks.length > 0
        ? Number((feedbacks.reduce((acc, curr) => acc + curr.rating, 0) / feedbacks.length).toFixed(1))
        : 4.8;

    return {
      total,
      pending,
      assigned,
      inProgress,
      resolved,
      closed,
      reopened,
      rejected,
      overdue,
      resolutionRate,
      avgSatisfaction,
      avgResolutionHours,
      byCategory,
      byHostelBlock,
      byStatus,
      byPriority,
      staffPerformance,
    };
  }
}

export const dbStore = new RelationalDatabaseStore();
