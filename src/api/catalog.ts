import { enterpriseApi } from './enterprise';
import type { Page } from './enterprise';
import { supabaseRest } from './supabaseClient';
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
export const getCatalogPackage = async (id: number): Promise<PublicPackage> => {
  const pkgRows = await supabaseRest<Array<{ id: number; is_available: boolean; destination?: { primary_image?: { id: number; storage_url: string } | null } | null }>>(
    `packages?id=eq.${id}&select=id,is_available,destination:destinations(primary_image:media_assets(id,storage_url))&limit=1`
  );
  const pkg = pkgRows[0];
  if (!pkg) {
    return { packageId: id, version: null, gallery: [], departures: [], bookable: false, unavailableReason: 'Package not found.' };
  }
  const [versions, departures] = await Promise.all([
    supabaseRest<Array<{ id: string; package_id: number; version: number; state: CatalogState; revision: string; content: PackageDraft }>>(
      `package_versions?package_id=eq.${id}&state=eq.Published&select=*&order=version.desc&limit=1`
    ).catch(() => []),
    supabaseRest<Array<{ id: number; package_id: number; package_version_id: string; state: Departure['state']; starts_at: string; ends_at: string; booking_closes_at: string; origin: string; capacity: number; blocked_capacity: number; minimum_travelers: number; price_per_traveler: number; revision: string; age_prices: AgePrice[]; reserved: number }>>(
      `package_departures?package_id=eq.${id}&state=eq.Published&select=*&order=starts_at.asc`
    ).catch(() => []),
  ]);
  const latest = versions[0];
  const mappedVersion: PackageVersion | null = latest
    ? { id: latest.id, packageId: latest.package_id, version: latest.version, state: latest.state, revision: latest.revision, content: latest.content }
    : null;
  const mappedDepartures: Departure[] = departures.map(d => ({
    id: d.id,
    packageId: d.package_id,
    packageVersionId: d.package_version_id,
    state: d.state,
    startsAt: d.starts_at,
    endsAt: d.ends_at,
    bookingClosesAt: d.booking_closes_at,
    origin: d.origin,
    capacity: d.capacity,
    blockedCapacity: d.blocked_capacity,
    minimumTravelers: d.minimum_travelers,
    pricePerTraveler: Number(d.price_per_traveler),
    revision: d.revision,
    agePrices: d.age_prices || [],
    reserved: d.reserved,
    remaining: Math.max(0, d.capacity - d.blocked_capacity - d.reserved),
  }));
  const primaryImg = pkg.destination?.primary_image;
  return {
    packageId: pkg.id,
    version: mappedVersion,
    gallery: primaryImg ? [{ id: primaryImg.id, storageUrl: primaryImg.storage_url }] : [],
    departures: mappedDepartures,
    bookable: pkg.is_available,
    unavailableReason: pkg.is_available ? null : 'This package is currently unavailable for booking.',
  };
};
export const getDepartureContent = async (id: number): Promise<PackageVersion> => {
  const rows = await supabaseRest<Array<{ package_version?: { id: string; package_id: number; version: number; state: CatalogState; revision: string; content: PackageDraft } | null }>>(
    `package_departures?id=eq.${id}&select=package_version:package_versions(*)&limit=1`
  );
  const v = rows[0]?.package_version;
  if (!v) throw new Error('Departure itinerary not found.');
  return { id: v.id, packageId: v.package_id, version: v.version, state: v.state, revision: v.revision, content: v.content };
};
export interface CatalogMedia { id: number; fileName: string; storageUrl: string; entityType: string }
export const catalogApi = enterpriseApi.injectEndpoints({ endpoints: builder => ({
  catalogPackages: builder.query<Page<CatalogItem>, { page: number; search?: string }>({ query: params => ({ url: '/catalog/admin/packages', params }), providesTags: ['Catalog'] }),
  catalogDestinations: builder.query<Destination[], void>({ query: () => '/api/Destinations', transformResponse: (response: ApiResponse<Destination[]>) => response.data, providesTags: ['Catalog'] }),
  catalogMedia: builder.query<CatalogMedia[], void>({ query: () => '/api/Media', transformResponse: (response: ApiResponse<CatalogMedia[]>) => response.data, providesTags: ['Catalog'] }),
  catalogBoardingPoints: builder.query<{ id: number; name: string }[], void>({ query: () => '/api/MasterData/boarding-points', transformResponse: (response: ApiResponse<{ id: number; name: string }[]>) => response.data, providesTags: ['Catalog'] }),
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
