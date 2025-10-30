import axios from 'axios';

export const apiClient = axios.create({
  baseURL: '/api/v1'
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message ?? error.message;
    return Promise.reject(new Error(message));
  }
);
