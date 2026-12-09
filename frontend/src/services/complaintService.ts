import api from './api';
import { Complaint, ComplaintPriority, ComplaintStatus } from '../types';

export interface ComplaintFilters {
  status?: string;
  priority?: string;
  categoryId?: number;
  hostelBlock?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
  assignedOnly?: boolean;
}

export const complaintService = {
  getComplaints: async (filters: ComplaintFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.categoryId) params.append('categoryId', String(filters.categoryId));
    if (filters.hostelBlock) params.append('hostelBlock', filters.hostelBlock);
    if (filters.search) params.append('search', filters.search);
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));
    if (filters.assignedOnly !== undefined) params.append('assignedOnly', String(filters.assignedOnly));

    const res = await api.get(`/complaints?${params.toString()}`);
    return res.data;
  },

  getComplaintById: async (id: number) => {
    const res = await api.get(`/complaints/${id}`);
    return res.data.complaint as Complaint;
  },

  createComplaint: async (formData: FormData) => {
    const res = await api.post('/complaints', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  assignStaff: async (
    id: number,
    data: { staffId: number; expectedCompletionDate?: string; priority?: ComplaintPriority; adminNotes?: string }
  ) => {
    const res = await api.post(`/complaints/${id}/assign`, data);
    return res.data;
  },

  startWork: async (id: number, staffNotes?: string) => {
    const res = await api.post(`/complaints/${id}/start-work`, { staffNotes });
    return res.data;
  },

  addProgressNote: async (id: number, note: string) => {
    const res = await api.post(`/complaints/${id}/progress-note`, { note });
    return res.data;
  },

  resolveComplaint: async (id: number, formData: FormData) => {
    const res = await api.post(`/complaints/${id}/resolve`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  confirmAndClose: async (id: number) => {
    const res = await api.post(`/complaints/${id}/confirm-close`);
    return res.data;
  },

  reopenComplaint: async (id: number, reason: string) => {
    const res = await api.post(`/complaints/${id}/reopen`, { reason });
    return res.data;
  },

  rejectComplaint: async (id: number, reason: string) => {
    const res = await api.post(`/complaints/${id}/reject`, { reason });
    return res.data;
  },

  updatePriority: async (id: number, priority: ComplaintPriority) => {
    const res = await api.patch(`/complaints/${id}/priority`, { priority });
    return res.data;
  },
};
