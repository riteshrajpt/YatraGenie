export interface ApplicationUser {
  id: string;
  userName: string;
  email: string;
  walletBalance: number;
  loyaltyPoints: number;
  drivingLicenseUrl?: string;
  kycStatus: 'Pending' | 'Approved' | 'Rejected';
}

export interface Vehicle {
  id: number;
  categoryId: number;
  regNo: string;
  modelName: string;
  isSelfDrive: boolean;
  isAvailable: boolean;
  category?: VehicleCategory;
}

export interface VehicleCategory {
  id: number;
  name: string;
  baseRatePerKm: number;
  baseRatePerDay: number;
  securityDeposit: number;
}

export interface Booking {
  id: number;
  userId: string;
  entityType: 'Vehicle' | 'Package';
  entityId: number;
  totalAmount: number;
  paidAmount: number;
  status: 'Pending' | 'Partial' | 'Confirmed' | 'Cancelled';
  travelDate: string;
  seatNumbersJson: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

export interface TravelPackage {
  id: number;
  name: string;
  description: string;
  price: number;
  durationDays: number;
  highlightsJson: string;
}
