import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import apiClient from '../api/client';
import { toast } from 'react-toastify';

interface AuthState {
  user: any | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('yatra_token'),
  loading: false,
  error: null,
};

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/register', userData, {
        headers: {
          'accept': '*/*',
        },
      });
      return response.data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Registration failed';
      return rejectWithValue(errorMessage);
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async (userData: { 
    email: string; 
    password: string; 
    twoFactorCode?: string; 
    twoFactorRecoveryCode?: string 
  }, { rejectWithValue }) => {
    try {
      // Added query parameters as per curl
      const response = await apiClient.post('/login?useCookies=true&useSessionCookies=true', userData, {
        headers: {
          'accept': 'application/json',
        },
      });
      return response.data;
    } catch (err: any) {
      const status = err.response?.status;
      const message = err.response?.data?.message || '';
      
      if (status === 404 || message.toLowerCase().includes('not found') || message.toLowerCase().includes('register')) {
        return rejectWithValue('User not found. Please register first.');
      }
      
      const errorMessage = message || err.message || 'Login failed';
      return rejectWithValue(errorMessage);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem('yatra_token');
      toast.info('Logged out successfully');
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        if (action.payload.token) {
           state.token = action.payload.token;
           localStorage.setItem('yatra_token', action.payload.token);
        }
        toast.success('Registration successful! Welcome to YatraGenie.');
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        toast.error(state.error);
      })
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        if (action.payload.token) {
          state.token = action.payload.token;
          localStorage.setItem('yatra_token', action.payload.token);
        }
        toast.success('Welcome back!');
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        toast.error(state.error);
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
