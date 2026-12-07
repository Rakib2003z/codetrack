import api from './axiosInstance';

export const getProgressHistory = async (range = 'month') => {
  const res = await api.get(`/progress/history?range=${range}`);
  return res.data;
};
