import axios from 'axios';
import { REFRESH_TOKEN_KEY, SUPABASE_URL, supabaseAuth, supabaseRest, isSupabaseConfigured } from './supabaseClient';

export const API_BASE_URL = SUPABASE_URL;
export const API_ORIGIN = SUPABASE_URL || (typeof window !== 'undefined' ? window.location.origin : '');

export interface SessionResponse {
  token: string;
  user: { id: string; email: string; roles: string[] };
}

if (typeof localStorage !== 'undefined') {
  localStorage.removeItem('yatra_token');
  localStorage.removeItem('yatra_user');
}

let receiveSession: (session: SessionResponse | null) => void = () => {};
let refreshing: Promise<SessionResponse> | null = null;

export const setSessionReceiver = (receiver: typeof receiveSession) => {
  receiveSession = receiver;
};

export function applySession(session: SessionResponse | null, refreshToken?: string | null) {
  window.yatraToken = session?.token || null;
  localStorage.removeItem('yatra_token');
  localStorage.removeItem('yatra_user');
  if (session) {
    localStorage.setItem('yatra_has_session', '1');
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } else {
    localStorage.removeItem('yatra_has_session');
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
  receiveSession(session);
}

export async function refreshAccess(): Promise<SessionResponse> {
  if (!refreshing) {
    refreshing = (async () => {
      if (!isSupabaseConfigured()) {
        applySession(null);
        throw new Error('Supabase is not configured.');
      }
      const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
      if (!refreshToken) {
        applySession(null);
        throw new Error('No active session.');
      }
      const refreshed = await supabaseAuth<{
        access_token: string;
        refresh_token: string;
        user: { id: string; email: string };
      }>('/token?grant_type=refresh_token', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      const roles = await supabaseRest<{ role: string }[]>(
        `user_roles?user_id=eq.${encodeURIComponent(refreshed.user.id)}&select=role`,
        { accessToken: refreshed.access_token }
      ).catch(() => [] as { role: string }[]);

      const session: SessionResponse = {
        token: refreshed.access_token,
        user: {
          id: refreshed.user.id,
          email: refreshed.user.email,
          roles: roles.map((r) => r.role),
        },
      };
      applySession(session, refreshed.refresh_token);
      return session;
    })()
      .catch((error) => {
        applySession(null);
        throw error;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

// Legacy Axios instance retained for unit tests & any unmigrated custom endpoints.
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  if (window.yatraToken) config.headers.Authorization = `Bearer ${window.yatraToken}`;
  return config;
});

export default apiClient;
