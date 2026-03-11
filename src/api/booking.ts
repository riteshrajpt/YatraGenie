import apiClient from './client';
import type { ApiResponse, Booking } from '../types';

export const createBooking = async (data: Booking): Promise<ApiResponse<Booking>> => {
  const response = await apiClient.post<ApiResponse<Booking>>('/api/Booking', data, {
    headers: {
      'accept': 'text/plain',
      'Content-Type': 'application/json'
    }
  });
  return response.data;
};

export const getBookingById = async (id: number): Promise<ApiResponse<Booking>> => {
  const response = await apiClient.get<ApiResponse<Booking>>(`/api/Booking/${id}`, {
    headers: {
      'accept': 'text/plain'
    }
  });
  return response.data;
};

export const getMyBookings = async (): Promise<ApiResponse<Booking[]>> => {
  const response = await apiClient.get<ApiResponse<Booking[]>>('/api/Booking/my-bookings');
  return response.data;
};
