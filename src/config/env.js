const normalizeBaseUrl = (url = '') => {
  const trimmed = url.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
};

const gatewayUrl =
  normalizeBaseUrl(import.meta.env.VITE_API_GATEWAY_URL) || 'http://localhost:8000';

const SERVICE_URLS = {
  gateway: gatewayUrl,
  user: normalizeBaseUrl(import.meta.env.VITE_USER_SERVICE_URL) || gatewayUrl,
  exam: normalizeBaseUrl(import.meta.env.VITE_EXAM_SERVICE_URL) || gatewayUrl,
  submission: normalizeBaseUrl(import.meta.env.VITE_SUBMISSION_SERVICE_URL) || gatewayUrl,
  evaluation: normalizeBaseUrl(import.meta.env.VITE_EVALUATION_SERVICE_URL) || gatewayUrl,
};

export const getClientBaseUrl = (serviceKey) => SERVICE_URLS[serviceKey];
