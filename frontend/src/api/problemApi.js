import axiosClient from './axiosClient';

export const problemApi = {
  getProblems: (params) => axiosClient.get('/problems', { params }).then((r) => r.data),
  getProblemBySlug: (slug) => axiosClient.get(`/problems/${slug}`).then((r) => r.data),
  createProblem: (payload) => axiosClient.post('/problems', payload).then((r) => r.data),
  updateProblem: (id, payload) => axiosClient.put(`/problems/${id}`, payload).then((r) => r.data),
  deleteProblem: (id) => axiosClient.delete(`/problems/${id}`).then((r) => r.data),
  getTestCases: (id) => axiosClient.get(`/problems/${id}/testcases`).then((r) => r.data),
  addTestCases: (id, testCases) =>
    axiosClient.post(`/problems/${id}/testcases`, { testCases }).then((r) => r.data),
  deleteTestCase: (id, tcId) =>
    axiosClient.delete(`/problems/${id}/testcases/${tcId}`).then((r) => r.data),
  getDiscussions: (problemId, params) =>
    axiosClient.get(`/problems/${problemId}/discussions`, { params }).then((r) => r.data),
  createDiscussion: (problemId, payload) =>
    axiosClient.post(`/problems/${problemId}/discussions`, payload).then((r) => r.data),
  toggleUpvote: (discussionId) =>
    axiosClient.post(`/discussions/${discussionId}/upvote`).then((r) => r.data),
  deleteDiscussion: (discussionId) =>
    axiosClient.delete(`/discussions/${discussionId}`).then((r) => r.data),
};
