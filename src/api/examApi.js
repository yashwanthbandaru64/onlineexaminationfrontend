import { examHttp } from './http';

export const examApi = {
  getAllExams: async () => {
    const { data } = await examHttp.get('/exams/displayallexams');
    return data;
  },

  getExamsByStatus: async (status) => {
    const { data } = await examHttp.get(`/exams/displayexamsbystatus/${status}`);
    return data;
  },

  getExamById: async (examId) => {
    const { data } = await examHttp.get(`/exams/displayexambyexamid/${examId}`);
    return data;
  },

  getExamWithAnswersById: async (examId) => {
    const { data } = await examHttp.get(`/exams/internal/displayexambyexamid/${examId}`);
    return data;
  },

  validateExam: async (examId) => {
    const { data } = await examHttp.get(`/exams/validateexambyexamid/${examId}`);
    return data;
  },

  createExam: async (payload) => {
    const { data } = await examHttp.post('/exams/createexam', payload);
    return data;
  },

  updateExam: async (examId, payload) => {
    const { data } = await examHttp.put(`/exams/updateexam/${examId}`, payload);
    return data;
  },

  deleteExam: async (examId) => {
    await examHttp.delete(`/exams/delete/${examId}`);
  },

  addQuestion: async (examId, payload) => {
    const { data } = await examHttp.post(`/exams/addquestionsforexam/${examId}`, payload);
    return data;
  },

  getQuestionsByExamId: async (examId) => {
    const { data } = await examHttp.get(`/exams/displayquestionsbyexamid/${examId}`);
    return data;
  },

  updateQuestion: async (questionId, payload) => {
    const { data } = await examHttp.put(`/exams/updatequestion/${questionId}`, payload);
    return data;
  },

  deleteQuestion: async (questionId) => {
    await examHttp.delete(`/exams/deletequestionbyid/${questionId}`);
  },
};
