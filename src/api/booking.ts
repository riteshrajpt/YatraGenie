import apiClient from './client';
import type { ApiResponse, Booking } from '../types';

export interface BookingRequest {
  entityType: 'Vehicle' | 'Package';
  entityId: number;
  travelDate: string;
  seatNumbers?: string[];
}

export const createBooking = async (data: BookingRequest): Promise<ApiResponse<Booking>> => {
  const response = await apiClient.post<ApiResponse<Booking>>('/api/Booking/create', data);
  return response.data;
};

export const getMyBookings = async (): Promise<ApiResponse<Booking[]>> => {
  const response = await apiClient.get<ApiResponse<Booking[]>>('/api/Booking/my-bookings');
  return response.data;
};
