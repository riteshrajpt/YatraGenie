import {
  sbAddPackage,
  sbAddRoutePrice,
  sbDeletePackage,
  sbDeleteRoutePrice,
  sbGetPackageById,
  sbGetPackages,
  sbGetRoutePrices,
  sbGetVehicleCategories,
  sbGetVehicles,
  sbPostPackageReview,
  sbUpdateVehicleCategory,
} from './supabaseCore';
import type { ApiResponse, Vehicle, TravelPackage, RoutePrice, VehicleCategory, Review } from '../types';

export const getVehicles = async (): Promise<ApiResponse<Vehicle[]>> => sbGetVehicles();

export const getPackages = async (): Promise<ApiResponse<TravelPackage[]>> => sbGetPackages();

export const getPackageById = async (id: number): Promise<ApiResponse<TravelPackage>> =>
  sbGetPackageById(id);

export const postPackageReview = async (
  packageId: number,
  review: Omit<Review, 'id' | 'date'>
): Promise<ApiResponse<Review>> => sbPostPackageReview(packageId, review);

export const addPackage = async (data: TravelPackage): Promise<ApiResponse<TravelPackage>> =>
  sbAddPackage(data);

export const deletePackage = async (id: number): Promise<ApiResponse<void>> =>
  sbDeletePackage(id);

export const getVehicleCategories = async (): Promise<ApiResponse<VehicleCategory[]>> =>
  sbGetVehicleCategories();

export const updateVehicleCategory = async (
  id: number,
  data: VehicleCategory
): Promise<ApiResponse<VehicleCategory>> => sbUpdateVehicleCategory(id, data);

export const getRoutePrices = async (): Promise<ApiResponse<RoutePrice[]>> => sbGetRoutePrices();

export const addRoutePrice = async (
  data: Omit<RoutePrice, 'id' | 'vehicleCategory'>
): Promise<ApiResponse<RoutePrice>> => sbAddRoutePrice(data);

export const deleteRoutePrice = async (id: number): Promise<ApiResponse<void>> =>
  sbDeleteRoutePrice(id);
