import { enterpriseApi } from './enterprise';
import type { Page } from './enterprise';
export interface Profile { userId: string; revision: string; firstName: string; lastName: string; contactPhone: string; address: string; city: string; state: string; postalCode: string; travelPreferences: string; marketingConsent: boolean; emailNotifications: boolean }
export interface Traveler { id: string; userId: string; revision: string; fullName: string; age: number; gender: string }
export type SupportState = 'Open' | 'InProgress' | 'AwaitingCustomer' | 'Resolved' | 'Closed';
export interface Ticket { id: string; subject: string; state: SupportState; bookingId: string | null; assignedTo: string | null; createdAt: string; updatedAt: string; revision: string }
export interface TicketDetails extends Ticket { messages: { id: number; body: string; internal: boolean; staffReply: boolean; createdAt: string }[] }
export interface Notice { id: string; title: string; message: string; link: string; createdAt: string; readAt: string | null }
export const customerApi = enterpriseApi.injectEndpoints({ endpoints: b => ({
  customerProfile: b.query<{ profile: Profile; email: string }, void>({ query: () => '/account/profile', providesTags: ['Customer'] }),
  saveCustomerProfile: b.mutation<Profile, Profile>({ query: body => ({ url: '/account/profile', method: 'PUT', body }), invalidatesTags: ['Customer', 'Audit'] }),
  savedTravelers: b.query<Traveler[], void>({ query: () => '/account/travelers', providesTags: ['Customer'] }),
  saveTraveler: b.mutation<Traveler, Traveler>({ query: ({ id, ...body }) => ({ url: `/account/travelers/${id}`, method: 'PUT', body }), invalidatesTags: ['Customer'] }),
  deleteTraveler: b.mutation<void, string>({ query: id => ({ url: `/account/travelers/${id}`, method: 'DELETE' }), invalidatesTags: ['Customer'] }),
  wishlist: b.query<Page<{ id: number; title: string; isAvailable: boolean; savedAt: string }>, number>({ query: page => `/account/wishlist?page=${page}`, providesTags: ['Customer'] }),
  saveWishlist: b.mutation<void, number>({ query: id => ({ url: `/account/wishlist/${id}`, method: 'PUT' }), invalidatesTags: ['Customer'] }),
  deleteWishlist: b.mutation<void, number>({ query: id => ({ url: `/account/wishlist/${id}`, method: 'DELETE' }), invalidatesTags: ['Customer'] }),
  supportTickets: b.query<Page<Ticket>, { page: number; staff?: boolean; state?: string; search?: string }>({ query: params => ({ url: '/support', params }), providesTags: ['Support'] }),
  supportTicket: b.query<TicketDetails, string>({ query: id => `/support/${id}`, providesTags: ['Support'] }),
  createSupportTicket: b.mutation<{ id: string }, { subject: string; message: string; bookingId: string | null }>({ query: body => ({ url: '/support', method: 'POST', body }), invalidatesTags: ['Support', 'Audit'] }),
  supportReply: b.mutation<void, { id: string; body: string; internal: boolean }>({ query: ({ id, ...body }) => ({ url: `/support/${id}/messages`, method: 'POST', body }), invalidatesTags: ['Support', 'Audit'] }),
  supportState: b.mutation<void, { id: string; revision: string; state: SupportState; assignedTo: string | null; reason: string }>({ query: ({ id, ...body }) => ({ url: `/support/${id}/state`, method: 'POST', body }), invalidatesTags: ['Support', 'Audit'] }),
  customerNotices: b.query<Page<Notice> & { unread: number }, number>({ query: page => `/notifications?page=${page}`, providesTags: ['Notices'] }),
  markNoticeRead: b.mutation<void, string>({ query: id => ({ url: `/notifications/${id}/read`, method: 'POST' }), invalidatesTags: ['Notices'] }),
}) });
export const { useCustomerProfileQuery, useSaveCustomerProfileMutation, useSavedTravelersQuery, useSaveTravelerMutation, useDeleteTravelerMutation, useWishlistQuery, useSaveWishlistMutation, useDeleteWishlistMutation, useSupportTicketsQuery, useSupportTicketQuery, useCreateSupportTicketMutation, useSupportReplyMutation, useSupportStateMutation, useCustomerNoticesQuery, useMarkNoticeReadMutation } = customerApi;
