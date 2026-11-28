import { submissionHttp } from './http';

export const submissionApi = {
  createSubmission: async (payload) => {
    const { data } = await submissionHttp.post('/submission/addsubmission', payload);
    return data;
  },

  getAllSubmissions: async () => {
    const { data } = await submissionHttp.get('/submission/allsubmissions');
    return data;
  },

  getSubmissionById: async (submissionId) => {
    const { data } = await submissionHttp.get(`/submission/submissionsbyid/${submissionId}`);
    return data;
  },

  getSubmissionsByStudent: async (studentId) => {
    const { data } = await submissionHttp.get(`/submission/submissionsbystudentid/${studentId}`);
    return data;
  },

  getSubmissionsByExam: async (examId) => {
    const { data } = await submissionHttp.get(`/submission/submissionsbyexamid/${examId}`);
    return data;
  },

  deleteSubmission: async (submissionId) => {
    await submissionHttp.delete(`/submission/deletesubmission/${submissionId}`);
  },
};
