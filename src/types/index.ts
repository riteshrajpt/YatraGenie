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
  id: string;
  userId: string;
  entityType: 'Vehicle' | 'Package';
  entityId: number;
  basePrice: number;
  extrasPrice: number;
  securityDeposit: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceDue?: number;
  overdueStatus?: string;
    refundedAmount?: number;
    cancelledValue?: number;
    cancellationCharges?: number;
    securityDepositRefunded?: number;
    reservationStatus?: string;
    paymentStatus?: string;
    refundStatus?: string;
    tripStatus?: string;
  status: string;
  travelDate: string;
  seatNumbersJson: string;
  razorpayOrderId?: string;
  mealPlanId?: number;
  fromLocation?: string;
  toLocation?: string;
  boardingPoint?: string;
  distance?: number;
  passengers?: Passenger[];
  holdExpiresAt?: string;
}

export interface Passenger { fullName: string; age: number; gender: string; identityNumber?: string; }
export interface BookingRequest {
  entityType: 'Vehicle' | 'Package'; entityId: number; travelDate: string; seatNumbersJson: string;
  mealPlanId?: number; passengers: Passenger[]; fromLocation?: string; toLocation?: string; boardingPoint?: string;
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
