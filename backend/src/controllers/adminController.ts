import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { dbStore } from '../db/store.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getDashboardMetrics = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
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

export const getStudents = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const students = dbStore.getStudents();
    res.json({
      success: true,
      data: students,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createStudent = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { registerNumber, fullName, email, password, hostelBlock, roomNumber, floorNumber, yearOfStudy, programme, phone } = req.body;

    if (!registerNumber || !fullName || !email || !hostelBlock || !roomNumber) {
      res.status(400).json({ success: false, message: 'All mandatory fields are required.' });
      return;
    }

    const existingUser = dbStore.getUserByUsername(registerNumber);
    if (existingUser) {
      res.status(400).json({ success: false, message: 'A student with this Register Number already exists.' });
      return;
    }

    const passwordHash = bcrypt.hashSync(password || 'password123', 10);
    const newUser = dbStore.createUser({
      username: registerNumber.toUpperCase(),
      email,
      passwordHash,
      role: 'STUDENT',
      phone,
      isActive: true,
    });

    const newStudent = dbStore.createStudent({
      userId: newUser.id,
      registerNumber: registerNumber.toUpperCase(),
      fullName,
      hostelBlock,
      roomNumber,
      floorNumber: floorNumber ? Number(floorNumber) : 1,
      yearOfStudy: yearOfStudy ? Number(yearOfStudy) : 1,
      programme: programme || 'B.Tech',
    });

    res.status(201).json({
      success: true,
      message: 'Student account registered successfully.',
      data: { ...newStudent, user: newUser },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getStaffMembers = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const staff = dbStore.getStaff();
    res.json({
      success: true,
      data: staff,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createStaffMember = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { staffId, fullName, email, password, departmentId, phone, designation, shift } = req.body;

    if (!staffId || !fullName || !email || !departmentId || !phone) {
      res.status(400).json({ success: false, message: 'All mandatory staff fields are required.' });
      return;
    }

    const existingUser = dbStore.getUserByUsername(staffId);
    if (existingUser) {
      res.status(400).json({ success: false, message: 'A staff member with this Staff ID already exists.' });
      return;
    }

    const passwordHash = bcrypt.hashSync(password || 'staff123', 10);
    const newUser = dbStore.createUser({
      username: staffId.toUpperCase(),
      email,
      passwordHash,
      role: 'STAFF',
      phone,
      isActive: true,
    });

    const newStaff = dbStore.createStaff({
      userId: newUser.id,
      staffId: staffId.toUpperCase(),
      fullName,
      departmentId: Number(departmentId),
      phone,
      designation: designation || 'Technician',
      activeTasksCount: 0,
      rating: 5.0,
      shift: shift || 'Day Shift (8 AM - 5 PM)',
    });

    res.status(201).json({
      success: true,
      message: 'Staff member account registered successfully.',
      data: { ...newStaff, user: newUser },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDepartments = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const departments = dbStore.getDepartments();
    res.json({
      success: true,
      data: departments,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
