import api, { setAccessToken } from './axiosInstance';

export const registerUser = async (data) => {
  const res = await api.post('/auth/register', data);
  if (res.data?.accessToken) {
    setAccessToken(res.data.accessToken);
  }
  return res.data;
};

export const loginUser = async (data) => {
  const res = await api.post('/auth/login', data);
  if (res.data?.accessToken) {
    setAccessToken(res.data.accessToken);
  }
  return res.data;
};

export const logoutUser = async () => {
  const res = await api.post('/auth/logout');
  setAccessToken(null);
  return res.data;
};

export const getCurrentUser = async () => {
  const res = await api.get('/users/me');
  return res.data;
};

export const linkHandle = async (handle) => {
  const res = await api.post('/users/link-handle', { handle });
  return res.data;
};

export const updateUserSettings = async (settings) => {
  const res = await api.put('/users/settings', settings);
  return res.data;
};
