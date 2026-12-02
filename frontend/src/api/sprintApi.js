import axiosClient from './axiosClient';

export const sprintApi = {
  list: () => axiosClient.get('/sprints').then((r) => r.data),
  get: (id) => axiosClient.get(`/sprints/${id}`).then((r) => r.data),
  saveProgress: (id, payload) => axiosClient.put(`/sprints/${id}/progress`, payload).then((r) => r.data),
};
