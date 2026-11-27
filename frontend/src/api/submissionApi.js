import axiosClient from './axiosClient';

export const submissionApi = {
  runCode: (payload) => axiosClient.post('/submissions/run', payload).then((r) => r.data),
  submitCode: (payload) => axiosClient.post('/submissions', payload).then((r) => r.data),
  getSubmissions: (params) => axiosClient.get('/submissions', { params }).then((r) => r.data),
  getSubmissionById: (id) => axiosClient.get(`/submissions/${id}`).then((r) => r.data),
};
