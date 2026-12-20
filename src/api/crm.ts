import { enterpriseApi } from './enterprise';
import { API_ORIGIN } from './client';
import type { Page } from './enterprise';
import type { FinancialSnapshot, Quote } from './quotes';
import type { ApiResponse, TravelPackage } from '../types';
import type { Departure } from './catalog';
export interface InquiryTraveler { fullName: string; age: number; gender: string }
export interface InquiryInput { origin: string; preferredDestinations: string; travelDate: string; returnDate: string; budget: number; accommodationPreference: string; transportPreference: string; requirements: string; contactPhone: string; travelers: InquiryTraveler[] }
export interface Inquiry extends Omit<InquiryInput, 'travelers'> { id: string; userId: string; state: string; assignedTo: string | null; createdAt: string; updatedAt: string; revision: string; convertedBookingId: string | null; travelers: InquiryTraveler[] }
export interface Proposal { id: string; version: number; state: string; title: string; description: string; validUntil: string; revision: string; convertedBookingId: string | null; originalPricing: FinancialSnapshot }
export interface FollowUp { id: string; dueAt: string; note: string; completedAt: string | null; revision: string }
export interface ProposalInput { title: string; description: string; validUntil: string; packageId: number; departureId: number | null; travelDate: string; places: string[]; boardingPoint: string | null; addOnIds: number[]; billingStateCode: string | null }
export const crmApi = enterpriseApi.injectEndpoints({ endpoints: b => ({
  inquiries: b.query<Page<Omit<Inquiry, 'travelers'> & { travelers: number }>, { page: number; staff?: boolean; state?: string; search?: string; followUpsDue?: boolean }>({ query: params => ({ url: '/crm/inquiries', params }), providesTags: ['Crm'] }),
  inquiry: b.query<{ inquiry: Inquiry; quotations: Proposal[]; followUps: FollowUp[] }, string>({ query: id => `/crm/inquiries/${id}`, providesTags: ['Crm'] }),
  createInquiry: b.mutation<{ id: string }, InquiryInput>({ query: body => ({ url: '/crm/inquiries', method: 'POST', body }), invalidatesTags: ['Crm', 'Audit'] }),
  inquiryState: b.mutation<void, { id: string; revision: string; state: string; assignedTo: string | null; reason: string }>({ query: ({ id, ...body }) => ({ url: `/crm/inquiries/${id}/state`, method: 'POST', body }), invalidatesTags: ['Crm', 'Audit'] }),
  createFollowUp: b.mutation<void, { id: string; dueAt: string; note: string }>({ query: ({ id, ...body }) => ({ url: `/crm/inquiries/${id}/follow-ups`, method: 'POST', body }), invalidatesTags: ['Crm', 'Audit'] }),
  completeFollowUp: b.mutation<void, { id: string; revision: string }>({ query: ({ id, ...body }) => ({ url: `/crm/follow-ups/${id}/complete`, method: 'POST', body }), invalidatesTags: ['Crm', 'Audit'] }),
  createProposal: b.mutation<{ id: string; version: number }, { id: string; body: ProposalInput }>({ query: ({ id, body }) => ({ url: `/crm/inquiries/${id}/quotations`, method: 'POST', body }), invalidatesTags: ['Crm', 'Audit'] }),
  shareProposal: b.mutation<void, { id: string; revision: string; reason: string }>({ query: ({ id, ...body }) => ({ url: `/crm/quotations/${id}/share`, method: 'POST', body }), invalidatesTags: ['Crm', 'Audit', 'Notices'] }),
  rejectProposal: b.mutation<void, { id: string; revision: string; reason: string }>({ query: ({ id, ...body }) => ({ url: `/crm/quotations/${id}/reject`, method: 'POST', body }), invalidatesTags: ['Crm', 'Audit'] }),
  proposalPrice: b.mutation<Quote, string>({ query: id => ({ url: `/crm/quotations/${id}/current-price`, method: 'POST' }) }),
  proposalPackages: b.query<TravelPackage[], void>({ query: () => API_ORIGIN + '/api/Inventory/packages', transformResponse: (r: ApiResponse<TravelPackage[]>) => r.data }),
  proposalDepartures: b.query<Departure[], number>({ query: id => `/catalog/packages/${id}/departures` }),
}) });
export const { useInquiriesQuery, useInquiryQuery, useCreateInquiryMutation, useInquiryStateMutation, useCreateFollowUpMutation, useCompleteFollowUpMutation, useCreateProposalMutation, useShareProposalMutation, useRejectProposalMutation, useProposalPriceMutation, useProposalPackagesQuery, useProposalDeparturesQuery } = crmApi;
