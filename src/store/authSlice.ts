import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '../api/client';
import { toast } from 'react-toastify';

// Extend Window interface for TypeScript
declare global {
  interface Window {
    yatraToken: string | null;
  }
}

interface AuthState {
  user: { email: string; id?: string } | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

// Initialize global variable from localStorage
window.yatraToken = localStorage.getItem('yatra_token');

const initialState: AuthState = {
  user: localStorage.getItem('yatra_user') ? JSON.parse(localStorage.getItem('yatra_user')!) : null,
  token: window.yatraToken,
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
      debugger
      const response = await apiClient.post('/login', userData, {
        headers: {
          'accept': 'application/json',
          'Content-Type': 'application/json'
        },
      });
      return { data: response.data, status: response.status };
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
      window.yatraToken = null;
      localStorage.removeItem('yatra_token');
      localStorage.removeItem('yatra_user');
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
      .addCase(registerUser.fulfilled, (state, action: any) => {
        state.loading = false;
        if (action.payload.token) {
           state.token = action.payload.token;
           window.yatraToken = action.payload.token;
           localStorage.setItem('yatra_token', action.payload.token);
           state.user = { email: action.meta.arg.email, id: action.payload.userId || action.payload.id };
           localStorage.setItem('yatra_user', JSON.stringify(state.user));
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
      .addCase(loginUser.fulfilled, (state, action: any) => {
        state.loading = false;
        const { data, status } = action.payload;
        
        // Check for common token fields or fallback to status check
        const token = data?.token || data?.accessToken || (status === 200 ? 'authorized_session' : null);
        
        if (token) {
          state.token = token;
          window.yatraToken = token;
          localStorage.setItem('yatra_token', token);
          state.user = { 
            email: action.meta.arg.email, 
            id: data?.userId || data?.id || action.meta.arg.email 
          };
          localStorage.setItem('yatra_user', JSON.stringify(state.user));
          toast.success('Welcome back!');
        } else {
          state.error = 'Login succeeded but no session data was returned.';
          toast.error(state.error);
        }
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
