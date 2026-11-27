import axiosClient from './axiosClient';

export const adminApi = {
  getStats: () => axiosClient.get('/admin/stats').then((r) => r.data),
  getUsers: (params) => axiosClient.get('/admin/users', { params }).then((r) => r.data),
  updateUserRole: (id, payload) =>
    axiosClient.patch(`/admin/users/${id}/role`, payload).then((r) => r.data),
  getSubmissions: (params) => axiosClient.get('/admin/submissions', { params }).then((r) => r.data),
};
