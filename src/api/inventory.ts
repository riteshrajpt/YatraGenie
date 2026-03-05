import apiClient from './client';
import type { ApiResponse, Vehicle, TravelPackage, RoutePrice, VehicleCategory, Review } from '../types';

export const getVehicles = async (): Promise<ApiResponse<Vehicle[]>> => {
  const response = await apiClient.get<ApiResponse<Vehicle[]>>('/api/Inventory/vehicles', {
    headers: {
      'accept': 'text/plain'
    }
  });
  return response.data;
};

export const getPackages = async (): Promise<ApiResponse<TravelPackage[]>> => {
  const response = await apiClient.get<ApiResponse<TravelPackage[]>>('/api/Inventory/packages', {
    headers: {
      'accept': 'text/plain'
    }
  });
  return response.data;
};

export const getPackageById = async (id: number): Promise<ApiResponse<TravelPackage>> => {
  const response = await apiClient.get<ApiResponse<TravelPackage>>(`/api/Inventory/packages/${id}`);
  return response.data;
};

export const postPackageReview = async (packageId: number, review: Omit<Review, 'id' | 'date'>): Promise<ApiResponse<Review>> => {
  // Mocking the post for now if API isn't ready, or using a standard post
  const response = await apiClient.post<ApiResponse<Review>>(`/api/Inventory/packages/${packageId}/reviews`, review);
  return response.data;
};

export const addPackage = async (data: TravelPackage): Promise<ApiResponse<TravelPackage>> => {
  const response = await apiClient.post<ApiResponse<TravelPackage>>('/api/Inventory/packages', data, {
    headers: {
      'accept': 'text/plain',
      'Content-Type': 'application/json'
    }
  });
  return response.data;
};

export const deletePackage = async (id: number): Promise<ApiResponse<void>> => {
  const response = await apiClient.delete<ApiResponse<void>>(`/api/Inventory/packages/${id}`);
  return response.data;
};

export const getVehicleCategories = async (): Promise<ApiResponse<VehicleCategory[]>> => {
  const response = await apiClient.get<ApiResponse<VehicleCategory[]>>('/api/Inventory/vehicle-categories');
  return response.data;
};

export const updateVehicleCategory = async (id: number, data: VehicleCategory): Promise<ApiResponse<VehicleCategory>> => {
  const response = await apiClient.put<ApiResponse<VehicleCategory>>(`/api/Inventory/vehicle-categories/${id}`, data);
  return response.data;
};

export const getRoutePrices = async (): Promise<ApiResponse<RoutePrice[]>> => {
  const response = await apiClient.get<ApiResponse<RoutePrice[]>>('/api/Inventory/route-prices');
  return response.data;
};

export const addRoutePrice = async (data: Omit<RoutePrice, 'id' | 'vehicleCategory'>): Promise<ApiResponse<RoutePrice>> => {
  const response = await apiClient.post<ApiResponse<RoutePrice>>('/api/Inventory/route-prices', data);
  return response.data;
};

export const deleteRoutePrice = async (id: number): Promise<ApiResponse<void>> => {
  const response = await apiClient.delete<ApiResponse<void>>(`/api/Inventory/route-prices/${id}`);
  return response.data;
};
