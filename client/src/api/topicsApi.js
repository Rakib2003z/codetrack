import api from './axiosInstance';

export const getTopicMastery = async () => {
  const res = await api.get('/topics/mastery');
  return res.data;
};
