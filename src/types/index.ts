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
  basePrice: number;
  extrasPrice: number;
  securityDeposit: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  status: string;
  travelDate: string;
  seatNumbersJson: string;
  razorpayOrderId?: string;
  mealPlanId?: number;
  mealPlan?: MealPlan;
  fromLocation?: string;
  toLocation?: string;
  boardingPoint?: string;
  distance?: number;
}

export interface MealPlan {
  id: number;
  name: string;
  pricePerPerson: number;
  vegOnly: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}

export interface Review {
  id: number;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface PrimaryImage {
  id: number;
  fileName: string;
  storageUrl: string;
  entityType: string;
  entityId: string;
  isPrimary: boolean;
}

export interface Destination {
  id: number;
  name: string;
  description: string;
  region: string;
  primaryImageId: number;
  primaryImage?: PrimaryImage;
}

export interface TravelPackage {
  id: number;
  title: string;
  description: string;
  category: string;
  basePrice: number;
  durationDays: number;
  maxCapacity: number;
  isAvailable: boolean;
  destinationId: number;
  destination?: Destination;
  highlightsJson: string;
  highlights?: string[];
  reviews?: Review[];
}

export interface RoutePrice {
  id: number;
  vehicleCategoryId: number;
  fromLocation: string;
  toLocation: string;
  price: number;
  vehicleCategory?: VehicleCategory;
}
