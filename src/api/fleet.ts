import { enterpriseApi } from './enterprise';
import type { Page } from './enterprise';
import type { RentalPlan } from './rentals';
export interface FleetDriver { id: number; name: string; phone: string; vehicleCategoryId: number | null; licenseValidUntil: string; active: boolean; revision: string }
export interface FleetVehicle { id: number; categoryId: number; regNo: string; modelName: string; isSelfDrive: boolean; isAvailable: boolean; passengerCapacity: number | null; luggageCapacity: number | null; airConditioned: boolean | null; amenities: string }
export interface FleetCategory { id: number; name: string; baseRatePerKm: number; baseRatePerDay: number; securityDeposit: number }
export interface FleetRoute { id: number; vehicleCategoryId: number; fromLocation: string; toLocation: string; price: number; distanceKilometers: number | null }
export interface FleetBlock { id: string; vehicleId: number | null; driverId: number | null; startsAt: string; endsAt: string; reason: string; active: boolean; revision: string }
export interface Inspection { revision: string; openingOdometer: number; closingOdometer: number | null; actualTolls: number; actualParking: number; handoverCondition: string; returnCondition: string; handedOverAt: string | null; returnedAt: string | null }
export interface RentalBooking { id: string; entityId: number; travelDate: string; rentalStartsAt: string | null; rentalEndsAt: string | null; status: string; tripStatus: string; driver: { driverId: number; revision: string } | null; inspection: Inspection | null }
export const fleetApi = enterpriseApi.injectEndpoints({ endpoints: b => ({
  fleet: b.query<{ plans: RentalPlan[]; drivers: FleetDriver[]; blocks: FleetBlock[]; vehicles: FleetVehicle[]; categories: FleetCategory[] }, void>({ query: () => '/fleet/admin', providesTags: ['Fleet'] }),
  fleetRoutes: b.query<FleetRoute[], void>({ query: () => '/fleet/routes', providesTags: ['Fleet'] }),
  fleetBookings: b.query<Page<RentalBooking>, number>({ query: page => `/fleet/bookings?page=${page}`, providesTags: ['Fleet'] }),
  saveRentalPlan: b.mutation<RentalPlan, RentalPlan>({ query: body => ({ url: '/fleet/plans', method: 'POST', body }), invalidatesTags: ['Fleet', 'Audit'] }),
  saveFleetDriver: b.mutation<FleetDriver, FleetDriver>({ query: body => ({ url: '/fleet/drivers', method: 'POST', body }), invalidatesTags: ['Fleet', 'Audit'] }),
  saveFleetVehicle: b.mutation<FleetVehicle, FleetVehicle>({ query: body => ({ url: '/fleet/vehicles', method: 'POST', body }), invalidatesTags: ['Fleet', 'Audit', 'Catalog'] }),
  saveFleetCategory: b.mutation<FleetCategory, FleetCategory>({ query: body => ({ url: '/fleet/categories', method: 'POST', body }), invalidatesTags: ['Fleet', 'Audit'] }),
  saveFleetRoute: b.mutation<FleetRoute, FleetRoute>({ query: body => ({ url: '/fleet/routes', method: 'POST', body }), invalidatesTags: ['Fleet', 'Audit'] }),
  createFleetBlock: b.mutation<FleetBlock, { vehicleId: number | null; driverId: number | null; startsAt: string; endsAt: string; reason: string }>({ query: body => ({ url: '/fleet/blocks', method: 'POST', body }), invalidatesTags: ['Fleet', 'Audit'] }),
  releaseFleetBlock: b.mutation<void, { id: string; revision: string; reason: string }>({ query: ({ id, ...body }) => ({ url: `/fleet/blocks/${id}/release`, method: 'POST', body }), invalidatesTags: ['Fleet', 'Audit'] }),
  assignFleetDriver: b.mutation<void, { id: string; revision: string; driverId: number; reason: string }>({ query: ({ id, ...body }) => ({ url: `/fleet/bookings/${id}/driver`, method: 'POST', body }), invalidatesTags: ['Fleet', 'Audit'] }),
  fleetHandover: b.mutation<void, { id: string; openingOdometer: number; condition: string }>({ query: ({ id, ...body }) => ({ url: `/fleet/bookings/${id}/handover`, method: 'POST', body }), invalidatesTags: ['Fleet', 'Audit'] }),
  fleetReturn: b.mutation<void, { id: string; revision: string; closingOdometer: number; actualTolls: number; actualParking: number; condition: string }>({ query: ({ id, ...body }) => ({ url: `/fleet/bookings/${id}/return`, method: 'POST', body }), invalidatesTags: ['Fleet', 'Audit'] }),
}) });
export const { useFleetQuery, useFleetRoutesQuery, useFleetBookingsQuery, useSaveRentalPlanMutation, useSaveFleetDriverMutation, useSaveFleetVehicleMutation, useSaveFleetCategoryMutation, useSaveFleetRouteMutation, useCreateFleetBlockMutation, useReleaseFleetBlockMutation, useAssignFleetDriverMutation, useFleetHandoverMutation, useFleetReturnMutation } = fleetApi;
