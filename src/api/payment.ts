import apiClient from './client';
import type { ApiResponse } from '../types';

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
}

export interface PaymentVerification {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

export const createOrder = async (bookingId: number): Promise<ApiResponse<RazorpayOrder>> => {
  const response = await apiClient.post<ApiResponse<RazorpayOrder>>('/api/Payment/create-order', { bookingId });
  return response.data;
};

export const verifyPayment = async (data: PaymentVerification): Promise<ApiResponse<boolean>> => {
  const response = await apiClient.post<ApiResponse<boolean>>('/api/Payment/verify', data);
  return response.data;
};
