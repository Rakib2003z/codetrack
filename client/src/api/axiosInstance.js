import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const AUTH_EXCLUDED_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

let accessToken = localStorage.getItem('accessToken') || null;
let refreshPromise = null;

export const getAccessToken = () => accessToken;

export const setAccessToken = (token) => {
  accessToken = token;
  if (token) {
    localStorage.setItem('accessToken', token);
  } else {
    localStorage.removeItem('accessToken');
  }
};

const shouldSkipRefresh = (url = '') => AUTH_EXCLUDED_PATHS.some((path) => url.includes(path));

api.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const errorCode = error.response?.data?.error?.code;

    if (status === 401 && originalRequest && !shouldSkipRefresh(originalRequest.url)) {
      if (errorCode === 'TOKEN_EXPIRED' && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true })
              .then((refreshRes) => {
                const newToken = refreshRes.data?.accessToken;
                if (!newToken) {
                  throw new Error('Refresh response missing accessToken');
                }
                setAccessToken(newToken);
                return newToken;
              })
              .finally(() => {
                refreshPromise = null;
              });
          }

          const newToken = await refreshPromise;
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        } catch (refreshErr) {
          setAccessToken(null);
          window.dispatchEvent(new Event('auth-unauthorized'));
          return Promise.reject(refreshErr);
        }
      }

      if (errorCode === 'UNAUTHORIZED' && accessToken) {
        setAccessToken(null);
        window.dispatchEvent(new Event('auth-unauthorized'));
      }
    }

    return Promise.reject(error);
  }
);

export default api;
