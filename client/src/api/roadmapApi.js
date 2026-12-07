import api from './axiosInstance';

export const getRoadmap = async () => {
  const res = await api.get('/roadmap');
  return res.data;
};

export const regenerateRoadmap = async () => {
  const res = await api.post('/roadmap/regenerate');
  return res.data;
};
