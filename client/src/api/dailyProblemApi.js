import api from './axiosInstance';

export const getTodayProblem = async () => {
  const res = await api.get('/daily-problem/today');
  return res.data;
};

export const skipTodayProblem = async () => {
  const res = await api.post('/daily-problem/skip');
  return res.data;
};
