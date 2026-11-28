import axios from 'axios';
import { getClientBaseUrl } from '../config/env';

const SERVICE_CHECKS = [
  { key: 'user', label: 'User', path: '/user/test' },
  { key: 'exam', label: 'Exam', path: '/exams/validateexambyexamid/0' },
  { key: 'submission', label: 'Submission', path: '/submission/instance' },
  { key: 'evaluation', label: 'Evaluation', path: '/evaluation/instance' },
];

const checkSingleService = async ({ key, label, path }) => {
  const baseUrl = getClientBaseUrl(key);
  const startedAt = performance.now();
  try {
    const response = await axios.get(`${baseUrl}${path}`, {
      timeout: 3500,
    });
    const latencyMs = Math.round(performance.now() - startedAt);
    const isOnline = response.status >= 200 && response.status < 500;

    return {
      key,
      label,
      online: isOnline,
      latencyMs,
    };
  } catch {
    const latencyMs = Math.round(performance.now() - startedAt);
    return {
      key,
      label,
      online: false,
      latencyMs,
    };
  }
};

export const checkAllBackendServices = async () => {
  return Promise.all(SERVICE_CHECKS.map(checkSingleService));
};
