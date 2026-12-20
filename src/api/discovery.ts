import { enterpriseApi } from './enterprise';
import type { Page } from './enterprise';
import type { CatalogCategory } from './catalog';
export interface PackageResult { id: number; title: string; description: string; slug: string | null; destinationId: number | null; destination: string | null; region: string | null; imageUrl: string | null; days: number; nights: number; startingPrice: number; capacity: number; tourType: string | null; categoryId: number | null; nextDepartureAt: string | null }
export const discoveryApi = enterpriseApi.injectEndpoints({ endpoints: b => ({
  discoverPackages: b.query<Page<PackageResult>, string>({ query: parameters => '/discovery/packages?' + parameters, providesTags: ['Catalog'] }),
  discoveryFilters: b.query<{ destinations: { id: number; name: string; region: string }[]; categories: CatalogCategory[]; tourTypes: string[] }, void>({ query: () => '/discovery/filters', providesTags: ['Catalog'] }),
}) });
export const { useDiscoverPackagesQuery, useDiscoveryFiltersQuery } = discoveryApi;
