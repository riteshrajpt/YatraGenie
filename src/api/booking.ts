import { sbCreateBooking, sbGetBookingById, sbGetMyBookings } from './supabaseCore';
import type { ApiResponse, Booking, BookingRequest } from '../types';

export const createBooking = async (data: BookingRequest): Promise<ApiResponse<Booking>> =>
  sbCreateBooking(data);

export const getBookingById = async (id: string): Promise<ApiResponse<Booking>> =>
  sbGetBookingById(id);

export const getMyBookings = async (): Promise<ApiResponse<Booking[]>> => sbGetMyBookings();
