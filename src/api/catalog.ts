import { enterpriseApi } from './enterprise';
import type { Page } from './enterprise';
import apiClient from './client';
import { API_ORIGIN } from './client';
import type { ApiResponse, Destination } from '../types';
export type CatalogState = 'Draft' | 'Published' | 'Inactive' | 'Archived';
export type TourType = 'Group' | 'Private' | 'Family' | 'Honeymoon' | 'Weekend' | 'Pilgrimage' | 'Adventure' | 'Corporate' | 'Educational' | 'Customized';
export interface CatalogCategory { id: number; name: string; slug: string; isTheme: boolean; active: boolean; displayOrder: number }
export interface ItineraryDay { day: number; title: string; description: string; accommodation: string; transport: string; meals: string }
export interface PackageText { kind: 'Inclusion' | 'Exclusion' | 'Instruction' | 'Requirement' | 'Faq' | 'Highlight'; displayOrder: number; title: string; body: string }
export interface PackageImage { imageId: number; altText: string; displayOrder: number }
export interface PackageAddOn { id: number; name: string; description: string; price: number; basis: 'PerTraveler' | 'PerBooking'; active: boolean }
export interface PackageDraft { title: string; slug: string; overview: string; destinationId: number | null; categoryId: number | null; tourType: TourType; days: number; nights: number; startingPrice: number; defaultCapacity: number; requireScheduledDeparture: boolean; departureCity: string; hotelCategory: string; accommodation: string; transport: string; meals: string; seoTitle: string; seoDescription: string; effectiveFrom: string; effectiveTo: string | null; themeIds: number[]; itinerary: ItineraryDay[]; textEntries: PackageText[]; gallery: PackageImage[]; addOns: PackageAddOn[]; boardingPointIds: number[] }
export interface PackageVersion { id: string; packageId: number; version: number; state: CatalogState; revision: string; content: PackageDraft }
export interface CatalogItem { id: number; title: string; isAvailable: boolean; useVersionedCatalog: boolean; latestVersion: number | null; latestState: CatalogState | null }
export interface AgePrice { minimumAge: number; maximumAge: number; price: number; label: string }
export interface Departure { id: number; packageId: number; packageVersionId: string; state: 'Draft' | 'Published' | 'Cancelled' | 'Archived'; startsAt: string; endsAt: string; bookingClosesAt: string; origin: string; capacity: number; blockedCapacity: number; minimumTravelers: number; pricePerTraveler: number; revision: string; agePrices: AgePrice[]; reserved: number; remaining: number }
export interface PublicPackage { packageId: number; version: PackageVersion | null; gallery: { id: number; storageUrl: string }[]; departures: Departure[]; bookable: boolean; unavailableReason: string | null }
export const getCatalogPackage = async (id: number) => (await apiClient.get<PublicPackage>(`/api/v1/catalog/packages/${id}`)).data;
export const getDepartureContent = async (id: number) => (await apiClient.get<PackageVersion>(`/api/v1/catalog/departures/${id}/content`)).data;
export interface CatalogMedia { id: number; fileName: string; storageUrl: string; entityType: string }
export const catalogApi = enterpriseApi.injectEndpoints({ endpoints: builder => ({
  catalogPackages: builder.query<Page<CatalogItem>, { page: number; search?: string }>({ query: params => ({ url: '/catalog/admin/packages', params }), providesTags: ['Catalog'] }),
  catalogDestinations: builder.query<Destination[], void>({ query: () => API_ORIGIN + '/api/Destinations', transformResponse: (response: ApiResponse<Destination[]>) => response.data, providesTags: ['Catalog'] }),
  catalogMedia: builder.query<CatalogMedia[], void>({ query: () => API_ORIGIN + '/api/Media', transformResponse: (response: ApiResponse<CatalogMedia[]>) => response.data, providesTags: ['Catalog'] }),
  catalogBoardingPoints: builder.query<{ id: number; name: string }[], void>({ query: () => API_ORIGIN + '/api/MasterData/boarding-points', transformResponse: (response: ApiResponse<{ id: number; name: string }[]>) => response.data, providesTags: ['Catalog'] }),
  packageVersions: builder.query<PackageVersion[], number>({ query: id => `/catalog/packages/${id}/versions`, providesTags: ['Catalog'] }),
  createCatalogPackage: builder.mutation<PackageVersion, string>({ query: title => ({ url: '/catalog/packages', method: 'POST', body: { title } }), invalidatesTags: ['Catalog', 'Audit'] }),
  importLegacyPackage: builder.mutation<PackageVersion, number>({ query: id => ({ url: `/catalog/packages/${id}/import-legacy`, method: 'POST' }), invalidatesTags: ['Catalog', 'Audit'] }),
  saveCatalogVersion: builder.mutation<PackageVersion, { id: string; revision: string; content: PackageDraft }>({ query: ({ id, ...body }) => ({ url: `/catalog/versions/${id}`, method: 'PUT', body }), invalidatesTags: ['Catalog', 'Audit'] }),
  catalogVersionAction: builder.mutation<PackageVersion, { id: string; action: string; revision: string; reason: string }>({ query: ({ id, action, ...body }) => ({ url: `/catalog/versions/${id}/${action}`, method: 'POST', body }), invalidatesTags: ['Catalog', 'Audit'] }),
  archiveCatalogPackage: builder.mutation<void, { id: number; reason: string }>({ query: ({ id, reason }) => ({ url: `/catalog/packages/${id}/archive`, method: 'POST', body: { reason } }), invalidatesTags: ['Catalog', 'Audit'] }),
  departures: builder.query<Departure[], number>({ query: id => `/catalog/packages/${id}/departures?includeDrafts=true`, providesTags: ['Catalog'] }),
  saveDeparture: builder.mutation<Departure, Omit<Departure, 'reserved' | 'remaining'> & { reason: string }>({ query: body => ({ url: '/catalog/departures', method: 'POST', body }), invalidatesTags: ['Catalog', 'Audit'] }),
  catalogCategories: builder.query<CatalogCategory[], void>({ query: () => '/catalog/categories', providesTags: ['Catalog'] }),
  saveCatalogCategory: builder.mutation<CatalogCategory, CatalogCategory>({ query: body => ({ url: '/catalog/categories', method: 'POST', body }), invalidatesTags: ['Catalog', 'Audit'] }),
}) });
export const { useCatalogPackagesQuery, useCatalogDestinationsQuery, useCatalogMediaQuery, useCatalogBoardingPointsQuery, usePackageVersionsQuery, useCreateCatalogPackageMutation, useImportLegacyPackageMutation, useSaveCatalogVersionMutation, useCatalogVersionActionMutation, useArchiveCatalogPackageMutation, useDeparturesQuery, useSaveDepartureMutation, useCatalogCategoriesQuery, useSaveCatalogCategoryMutation } = catalogApi;
