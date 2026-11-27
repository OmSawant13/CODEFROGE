import axiosClient from './axiosClient';

export const contestApi = {
  getContests: (params) => axiosClient.get('/contests', { params }).then((r) => r.data),
  getContestById: (id) => axiosClient.get(`/contests/${id}`).then((r) => r.data),
  createContest: (payload) => axiosClient.post('/contests', payload).then((r) => r.data),
  registerForContest: (id) => axiosClient.post(`/contests/${id}/register`).then((r) => r.data),
  getContestLeaderboard: (id, params) =>
    axiosClient.get(`/contests/${id}/leaderboard`, { params }).then((r) => r.data),
  getContestSubmissions: (id, params) =>
    axiosClient.get(`/contests/${id}/submissions`, { params }).then((r) => r.data),
};
