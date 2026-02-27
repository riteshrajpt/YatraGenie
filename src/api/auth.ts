import apiClient from './client';
import type { ApiResponse } from '../types';

export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    email: string;
    id: string;
  };
}

export const register = async (data: AuthRequest): Promise<ApiResponse<AuthResponse>> => {
  const response = await apiClient.post<ApiResponse<AuthResponse>>('/api/Auth/register', data);
  return response.data;
};

export const login = async (data: AuthRequest): Promise<ApiResponse<AuthResponse>> => {
  const response = await apiClient.post<ApiResponse<AuthResponse>>('/api/Auth/login', data);
  return response.data;
};
