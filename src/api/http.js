import axios from 'axios';
import { getClientBaseUrl } from '../config/env';

const AUTH_STORAGE_KEY = 'eduassess_auth';

export const getStoredAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setStoredAuth = (authData) => {
  if (authData) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
};

let onUnauthorizedCallback = null;
export const registerUnauthorizedHandler = (cb) => {
  onUnauthorizedCallback = cb;
};

const createServiceClient = (serviceKey) => {
  const client = axios.create({
    baseURL: getClientBaseUrl(serviceKey),
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: 15000,
  });

  client.interceptors.request.use((config) => {
    const auth = getStoredAuth();
    if (auth?.token) {
      config.headers.Authorization = `Bearer ${auth.token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error?.response?.status;
      const reqUrl = error?.config?.url || '';
      if (status === 401 && !reqUrl.includes('/user/login') && onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
      return Promise.reject(error);
    }
  );

  return client;
};

export const userHttp = createServiceClient('user');
export const examHttp = createServiceClient('exam');
export const submissionHttp = createServiceClient('submission');
export const evaluationHttp = createServiceClient('evaluation');

export const extractErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  if (typeof data === 'string' && data.trim()) {
    return data;
  }
  if (data?.message) {
    return data.message;
  }
  if (data?.error) {
    return data.error;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
};
