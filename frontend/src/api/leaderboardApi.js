import axiosClient from './axiosClient';

export const leaderboardApi = {
  getGlobal: (params) => axiosClient.get('/leaderboard', { params }).then((r) => r.data),
  getWeekly: (params) => axiosClient.get('/leaderboard/weekly', { params }).then((r) => r.data),
  getMonthly: (params) => axiosClient.get('/leaderboard/monthly', { params }).then((r) => r.data),
};
