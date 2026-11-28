import { evaluationHttp } from './http';

export const evaluationApi = {
  evaluateSubmission: async (submissionId) => {
    const { data } = await evaluationHttp.post(`/evaluation/evaluate/${submissionId}`);
    return data;
  },

  getAllEvaluations: async () => {
    const { data } = await evaluationHttp.get('/evaluation/displayall');
    return data;
  },

  getEvaluationById: async (evaluationId) => {
    const { data } = await evaluationHttp.get(`/evaluation/display/${evaluationId}`);
    return data;
  },

  getEvaluationBySubmissionId: async (submissionId) => {
    const { data } = await evaluationHttp.get(`/evaluation/submission/${submissionId}`);
    return data;
  },

  getEvaluationsByStudentId: async (studentId) => {
    const { data } = await evaluationHttp.get(`/evaluation/student/${studentId}`);
    return data;
  },

  getEvaluationsByExamId: async (examId) => {
    const { data } = await evaluationHttp.get(`/evaluation/exam/${examId}`);
    return data;
  },

  deleteEvaluation: async (evaluationId) => {
    const { data } = await evaluationHttp.delete(`/evaluation/delete/${evaluationId}`);
    return data;
  },
};
