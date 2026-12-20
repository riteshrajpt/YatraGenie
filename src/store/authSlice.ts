import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { SessionResponse } from '../api/client';
import { applySession } from '../api/client';
import { errorMessage } from '../api/errors';
import { sbLogin, sbRegister } from '../api/supabaseCore';
import { toast } from 'react-toastify';

declare global {
  interface Window {
    yatraToken: string | null;
  }
}

export interface AuthUser {
  email: string;
  id: string;
  roles: string[];
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

window.yatraToken = null;
const initialState: AuthState = { user: null, token: null, loading: false, error: null };

export const registerUser = createAsyncThunk(
  'auth/register',
  async (credentials: { email: string; password: string }, { rejectWithValue }) => {
    try {
      return await sbRegister(credentials);
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (
    credentials: {
      email: string;
      password: string;
      twoFactorCode?: string;
      twoFactorRecoveryCode?: string;
    },
    { rejectWithValue }
  ) => {
    try {
      const data = await sbLogin(credentials);
      if (!data.token) throw new Error('No session returned. Please sign in again.');
      return data;
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  }
);

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionRestored(state, action: PayloadAction<SessionResponse | null>) {
      state.token = action.payload?.token || null;
      state.user = action.payload?.user || null;
      window.yatraToken = state.token;
    },
    logout(state) {
      state.user = null;
      state.token = null;
      applySession(null);
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
        toast.success('Registration successful. Please sign in.');
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        toast.error(state.error);
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user;
        window.yatraToken = state.token;
        localStorage.setItem('yatra_has_session', '1');
        toast.success('Welcome back!');
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        toast.error(state.error);
      });
  },
});

export const { logout, clearError, sessionRestored } = slice.actions;
export default slice.reducer;
