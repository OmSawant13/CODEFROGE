import axiosClient from './axiosClient';

export const userApi = {
  getDashboard: () => axiosClient.get('/users/dashboard').then((r) => r.data),
  getPublicProfile: (username) => axiosClient.get(`/users/${username}`).then((r) => r.data),
  getUserStats: (username) => axiosClient.get(`/users/${username}/stats`).then((r) => r.data),
  updateProfile: (payload) => axiosClient.put('/users/profile', payload).then((r) => r.data),
  getBookmarks: () => axiosClient.get('/bookmarks').then((r) => r.data),
  addBookmark: (problemId) => axiosClient.post(`/bookmarks/${problemId}`).then((r) => r.data),
  removeBookmark: (problemId) => axiosClient.delete(`/bookmarks/${problemId}`).then((r) => r.data),
  getNotifications: () => axiosClient.get('/notifications').then((r) => r.data),
  markNotificationRead: (id) => axiosClient.patch(`/notifications/${id}/read`).then((r) => r.data),
};
