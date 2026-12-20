import { enterpriseApi } from './enterprise';
export type SectionKind = 'Hero' | 'PackageGrid' | 'Fleet' | 'Inspiration' | 'ValueProps' | 'CallToAction' | 'Faq' | 'DestinationGrid' | 'SearchPanel';
export type SiteIcon = 'Compass' | 'Car' | 'Heart' | 'MapPin' | 'Headphones' | 'Mountain' | 'Waves' | 'Trees' | 'ShieldCheck' | 'Luggage' | 'Sparkles';
export interface NavigationItem { key: string; parentKey: string | null; area: 'Header' | 'FooterExplore' | 'FooterCompany' | 'Social'; label: string; url: string; displayOrder: number; enabled: boolean }
export interface SectionItem { displayOrder: number; title: string; body: string; imageUrl: string; linkUrl: string; icon: SiteIcon; packageId: number | null }
export interface SiteSection { key: string; kind: SectionKind; displayOrder: number; enabled: boolean; title: string; emphasis: string; kicker: string; description: string; imageUrl: string; linkLabel: string; linkUrl: string; publishFrom: string | null; publishUntil: string | null; items: SectionItem[] }
export interface SiteDraft { brandName: string; tagline: string; logoUrl: string; footerDescription: string; footerCaption: string; contactHeadline: string; contactLabel: string; contactUrl: string; contactEmail: string; contactPhone: string; pageTitle: string; pageDescription: string; canonicalBaseUrl: string; allowIndexing: boolean; effectiveFrom: string; effectiveTo: string | null; navigation: NavigationItem[]; sections: SiteSection[] }
export interface SiteVersion { id: string; version: number; state: 'Draft' | 'Published' | 'Inactive' | 'Archived'; revision: string; createdAt: string; publishedAt: string | null; content: SiteDraft }
export interface SiteSummary { id: string; version: number; state: SiteVersion['state']; effectiveFrom: string; effectiveTo: string | null; revision: string; publishedAt: string | null }
export const siteApi = enterpriseApi.injectEndpoints({ endpoints: builder => ({
  publicSite: builder.query<SiteVersion, void>({ query: () => '/site', providesTags: ['Site'] }),
  siteVersions: builder.query<SiteSummary[], void>({ query: () => '/site/versions', providesTags: ['Site'] }),
  siteVersion: builder.query<SiteVersion, string>({ query: id => `/site/versions/${id}`, providesTags: ['Site'] }),
  saveSite: builder.mutation<SiteVersion, { id: string; revision: string; content: SiteDraft }>({ query: ({ id, ...body }) => ({ url: `/site/versions/${id}`, method: 'PUT', body }), invalidatesTags: ['Site', 'Audit'] }),
  siteAction: builder.mutation<SiteVersion, { id: string; action: string; revision: string; reason: string }>({ query: ({ id, action, ...body }) => ({ url: `/site/versions/${id}/${action}`, method: 'POST', body }), invalidatesTags: ['Site', 'Audit'] }),
}) });
export const { usePublicSiteQuery, useSiteVersionsQuery, useSiteVersionQuery, useSaveSiteMutation, useSiteActionMutation } = siteApi;
export const siteMedia = (url: string) => url;
