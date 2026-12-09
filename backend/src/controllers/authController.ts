import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { dbStore } from '../db/store.js';
import { signToken } from '../utils/jwt.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const login = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { username, password, role } = req.body;

    if (!username || !password) {
      res.status(400).json({
        success: false,
        message: 'Please provide both username/ID and password.',
      });
      return;
    }

    const user = dbStore.getUserByUsername(username.trim());

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.',
      });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Account is deactivated. Please contact the Hostel Warden Office.',
      });
      return;
    }

    // Role check if specified
    if (role && user.role !== role) {
      res.status(403).json({
        success: false,
        message: `Account is registered as ${user.role}, but you attempted to login as ${role}. Please select the correct role tab.`,
      });
      return;
    }

    const isMatch = bcrypt.compareSync(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: 'Invalid credentials. Incorrect password.',
      });
      return;
    }

    let studentProfile = undefined;
    let staffProfile = undefined;
    let fullName = user.username;

    if (user.role === 'STUDENT') {
      studentProfile = dbStore.getStudentByUserId(user.id);
      if (studentProfile) fullName = studentProfile.fullName;
    } else if (user.role === 'STAFF') {
      const st = dbStore.getStaffByUserId(user.id);
      if (st) {
        const dept = dbStore.getDepartmentById(st.departmentId);
        staffProfile = { ...st, department: dept };
        fullName = st.fullName;
      }
    } else if (user.role === 'ADMIN') {
      fullName = 'Hostel Chief Warden (Admin)';
    }

    const token = signToken({
      userId: user.id,
      username: user.username,
      role: user.role,
      studentId: studentProfile?.id,
      staffId: staffProfile?.id,
    });

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        fullName,
        studentProfile,
        staffProfile,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'An unexpected error occurred during login.',
      error: error.message,
    });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    const user = dbStore.getUserById(req.user.userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User record not found.' });
      return;
    }

    let studentProfile = undefined;
    let staffProfile = undefined;
    let fullName = user.username;

    if (user.role === 'STUDENT') {
      studentProfile = dbStore.getStudentByUserId(user.id);
      if (studentProfile) fullName = studentProfile.fullName;
    } else if (user.role === 'STAFF') {
      const st = dbStore.getStaffByUserId(user.id);
      if (st) {
        const dept = dbStore.getDepartmentById(st.departmentId);
        staffProfile = { ...st, department: dept };
        fullName = st.fullName;
      }
    } else if (user.role === 'ADMIN') {
      fullName = 'Hostel Chief Warden (Admin)';
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        fullName,
        studentProfile,
        staffProfile,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    const { phone, email, avatar, emergencyContact } = req.body;
    const updates: any = {};
    if (phone !== undefined) updates.phone = phone;
    if (email !== undefined) updates.email = email;
    if (avatar !== undefined) updates.avatar = avatar;

    const updatedUser = dbStore.updateUser(req.user.userId, updates);

    if (req.user.role === 'STUDENT' && req.user.studentId && emergencyContact !== undefined) {
      dbStore.updateStudent(req.user.studentId, { emergencyContact });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const changePassword = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400).json({ success: false, message: 'Please provide current and new password.' });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
      return;
    }

    const user = dbStore.getUserById(req.user.userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    const isMatch = bcrypt.compareSync(currentPassword, user.passwordHash);
    if (!isMatch) {
      res.status(400).json({ success: false, message: 'Current password does not match.' });
      return;
    }

    const newHash = bcrypt.hashSync(newPassword, 10);
    dbStore.updateUser(user.id, { passwordHash: newHash });

    res.json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const resetData = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    dbStore.resetSeed();
    res.json({
      success: true,
      message: 'Sample data reset to default successfully.',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
