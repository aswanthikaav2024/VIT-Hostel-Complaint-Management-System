import api from './api';
import { AnalyticsSummary, Category, Department, Staff, Student } from '../types';

export const adminService = {
  getMetrics: async () => {
    const res = await api.get('/admin/metrics');
    return res.data.data as AnalyticsSummary;
  },

  getStudents: async () => {
    const res = await api.get('/admin/students');
    return res.data.data as (Student & { user: any })[];
  },

  createStudent: async (data: any) => {
    const res = await api.post('/admin/students', data);
    return res.data;
  },

  getStaff: async () => {
    const res = await api.get('/admin/staff');
    return res.data.data as (Staff & { user: any; department: Department })[];
  },

  createStaff: async (data: any) => {
    const res = await api.post('/admin/staff', data);
    return res.data;
  },

  getDepartments: async () => {
    const res = await api.get('/admin/departments');
    return res.data.data as Department[];
  },

  getCategories: async () => {
    const res = await api.get('/categories');
    return res.data.data as Category[];
  },

  createCategory: async (data: any) => {
    const res = await api.post('/categories', data);
    return res.data;
  },

  updateCategory: async (id: number, data: any) => {
    const res = await api.patch(`/categories/${id}`, data);
    return res.data;
  },

  addSubcategory: async (categoryId: number, name: string) => {
    const res = await api.post(`/categories/${categoryId}/subcategories`, { name });
    return res.data;
  },

  exportCsv: async (filters: any = {}) => {
    const params = new URLSearchParams(filters);
    const res = await api.get(`/reports/export-csv?${params.toString()}`, {
      responseType: 'blob',
    });
    return res.data;
  },
};
