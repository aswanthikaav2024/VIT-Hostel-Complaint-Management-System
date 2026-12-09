import api from './api';
import { User, UserRole } from '../types';

export const authService = {
  login: async (username: string, password: string, role?: UserRole) => {
    const res = await api.post('/auth/login', { username, password, role });
    if (res.data.token) {
      localStorage.setItem('vit_auth_token', res.data.token);
      localStorage.setItem('vit_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  getMe: async () => {
    const res = await api.get('/auth/me');
    return res.data.user as User;
  },

  updateProfile: async (data: { phone?: string; email?: string; avatar?: string; emergencyContact?: string }) => {
    const res = await api.patch('/auth/profile', data);
    return res.data;
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const res = await api.post('/auth/change-password', { currentPassword, newPassword });
    return res.data;
  },

  resetDemoData: async () => {
    const res = await api.post('/auth/reset-data');
    return res.data;
  },

  logout: () => {
    localStorage.removeItem('vit_auth_token');
    localStorage.removeItem('vit_user');
  },

  getCurrentUser: (): User | null => {
    const saved = localStorage.getItem('vit_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  },
};
