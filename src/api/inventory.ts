import apiClient from './client';
import type { ApiResponse, Vehicle, TravelPackage } from '../types';

export const getVehicles = async (): Promise<ApiResponse<Vehicle[]>> => {
  const response = await apiClient.get<ApiResponse<Vehicle[]>>('/api/Inventory/vehicles');
  return response.data;
};

export const getPackages = async (): Promise<ApiResponse<TravelPackage[]>> => {
  const response = await apiClient.get<ApiResponse<TravelPackage[]>>('/api/Inventory/packages');
  return response.data;
};
