import {
  sbAddBoardingPoint,
  sbDeleteBoardingPoint,
  sbGetBoardingPoints,
} from './supabaseCore';
import type { ApiResponse } from '../types';

export interface BoardingPoint {
  id: number;
  name: string;
}

export async function getBoardingPoints(): Promise<ApiResponse<BoardingPoint[]>> {
  return sbGetBoardingPoints();
}

export async function addBoardingPoint(name: string): Promise<ApiResponse<BoardingPoint>> {
  return sbAddBoardingPoint(name);
}

export async function deleteBoardingPoint(id: number): Promise<void> {
  await sbDeleteBoardingPoint(id);
}
