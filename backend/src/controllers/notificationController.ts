import { Response } from 'express';
import { dbStore } from '../db/store.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const getNotifications = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const notifications = dbStore.getNotificationsByUserId(req.user.userId);
    const unreadCount = notifications.filter((n) => !n.isRead).length;

    res.json({
      success: true,
      data: notifications,
      unreadCount,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const markAsRead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const id = parseInt(req.params.id, 10);
    const updated = dbStore.markNotificationAsRead(id, req.user.userId);

    res.json({
      success: true,
      message: updated ? 'Notification marked as read.' : 'Notification not found.',
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const markAllAsRead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const count = dbStore.markAllNotificationsAsRead(req.user.userId);

    res.json({
      success: true,
      message: `${count} notifications marked as read.`,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
