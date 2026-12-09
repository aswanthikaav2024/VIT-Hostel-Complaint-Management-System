import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt.js';
import { dbStore } from '../db/store.js';

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload & {
    fullName?: string;
    email?: string;
    phone?: string;
    avatar?: string;
    studentProfile?: any;
    staffProfile?: any;
  };
}

export const authenticate = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: 'Access denied. No authentication token provided.',
    });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    const user = dbStore.getUserById(decoded.userId);

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: 'Invalid user or account is deactivated.',
      });
      return;
    }

    let studentProfile: any = undefined;
    let staffProfile: any = undefined;
    let fullName = user.username;

    if (user.role === 'STUDENT') {
      studentProfile = dbStore.getStudentByUserId(user.id);
      if (studentProfile) fullName = studentProfile.fullName;
    } else if (user.role === 'STAFF') {
      staffProfile = dbStore.getStaffByUserId(user.id);
      if (staffProfile) fullName = staffProfile.fullName;
    } else if (user.role === 'ADMIN') {
      fullName = 'Hostel Chief Warden (Admin)';
    }

    req.user = {
      userId: user.id,
      username: user.username,
      role: user.role,
      studentId: studentProfile?.id,
      staffId: staffProfile?.id,
      fullName,
      email: user.email,
      phone: user.phone,
      avatar: user.avatar,
      studentProfile,
      staffProfile,
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    });
  }
};
