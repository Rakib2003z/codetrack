import api from './axiosInstance';

export const getDashboardOverview = async () => {
  const res = await api.get('/dashboard/overview');
  return res.data;
};

export const getHeatmapData = async () => {
  const res = await api.get('/dashboard/heatmap');
  return res.data;
};

export const getRecentSubmissions = async (limit = 20) => {
  const res = await api.get(`/dashboard/recent-submissions?limit=${limit}`);
  return res.data;
};

export const triggerSyncRefresh = async () => {
  const res = await api.post('/sync/refresh');
  return res.data;
};

export const getSyncStatus = async () => {
  const res = await api.get('/sync/status');
  return res.data;
};
