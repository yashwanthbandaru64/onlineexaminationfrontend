import { userHttp } from './http';

export const userApi = {
  login: async (payload) => {
    const { data } = await userHttp.post('/user/login', payload);
    return data;
  },

  register: async (payload) => {
    const { data } = await userHttp.post('/user/add', payload);
    return data;
  },

  getAllUsers: async () => {
    const { data } = await userHttp.get('/user/displayall');
    return data;
  },

  getUserById: async (id) => {
    const { data } = await userHttp.get(`/user/display/${id}`);
    return data;
  },

  updateUser: async (id, payload) => {
    const { data } = await userHttp.put(`/user/update/${id}`, payload);
    return data;
  },

  deleteUser: async (id) => {
    const { data } = await userHttp.delete(`/user/delete/${id}`);
    return data;
  },
};
