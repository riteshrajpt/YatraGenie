import { sbLogin, sbRegister } from './supabaseCore';

export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    email: string;
    id: string;
    roles: string[];
  };
}

export const register = async (data: AuthRequest): Promise<{ message: string }> => {
  return sbRegister(data);
};

export const login = async (data: AuthRequest): Promise<AuthResponse> => {
  return sbLogin(data);
};
