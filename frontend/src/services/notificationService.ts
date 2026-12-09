import api from './api';
import { Notification } from '../types';

export const notificationService = {
  getNotifications: async () => {
    const res = await api.get('/notifications');
    return {
      notifications: res.data.data as Notification[],
      unreadCount: res.data.unreadCount as number,
    };
  },

  markAsRead: async (id: number) => {
    const res = await api.patch(`/notifications/${id}/read`);
    return res.data;
  },

  markAllAsRead: async () => {
    const res = await api.patch('/notifications/read-all');
    return res.data;
  },
};
