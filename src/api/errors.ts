import axios from 'axios';
export function errorMessage(error: unknown, fallback = 'Request failed. Please try again.') {
  if (axios.isAxiosError(error)) return error.response?.data?.detail || error.response?.data?.message || error.response?.data?.title || error.message || fallback;
  return error instanceof Error ? error.message : fallback;
}
