import apiClient from './client';
import type { ApiResponse, MealPlan } from '../types';

export const getMealPlans = async (): Promise<ApiResponse<MealPlan[]>> => {
  const response = await apiClient.get<ApiResponse<MealPlan[]>>('/api/MasterData/meal-plans');
  return response.data;
};

export const createMealPlan = async (data: MealPlan): Promise<ApiResponse<MealPlan>> => {
  const response = await apiClient.post<ApiResponse<MealPlan>>('/api/MasterData/meal-plans', data);
  return response.data;
};
