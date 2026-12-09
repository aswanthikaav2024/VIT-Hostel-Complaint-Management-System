import api from './api';
import { Category } from '../types';

export const publicService = {
  getStats: async () => {
    const res = await api.get('/public/stats');
    return res.data.stats;
  },

  trackComplaint: async (code: string) => {
    const res = await api.get(`/public/track/${encodeURIComponent(code)}`);
    return res.data.data;
  },

  getCategories: async () => {
    const res = await api.get('/categories');
    return res.data.data as Category[];
  },
};
