import api from './api';
import { Feedback } from '../types';

export const feedbackService = {
  submitFeedback: async (data: {
    complaintId: number;
    rating: number;
    isResolvedSatisfied: boolean;
    wasOnTime: boolean;
    comments?: string;
  }) => {
    const res = await api.post('/feedback', data);
    return res.data;
  },

  getFeedback: async (complaintId: number) => {
    const res = await api.get(`/feedback/${complaintId}`);
    return res.data.data as Feedback;
  },
};
