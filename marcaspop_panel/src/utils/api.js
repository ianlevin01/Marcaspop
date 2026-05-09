import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('mp_panel_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('mp_panel_token');
      localStorage.removeItem('mp_panel_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
