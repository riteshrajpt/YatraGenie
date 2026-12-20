import { enterpriseApi } from './enterprise';
import type { Page } from './enterprise';
export interface DeliverySettings { id: number; emailEnabled: boolean; maximumAttempts: number; retryMinutes: number; pollSeconds: number; reminderHoursBeforeDeparture: number; revision: string }
export interface Delivery { id: string; userId: string; eventCode: string; state: string; attempts: number; createdAt: string; nextAttemptAt: string; sentAt: string | null; lastError: string; revision: string }
export interface MessageTemplate { id: string; eventCode: string; version: number; subject: string; body: string; published: boolean; revision: string }
export const communicationsApi = enterpriseApi.injectEndpoints({ endpoints: b => ({
  communications: b.query<Page<Delivery> & { settings: DeliverySettings; emailConfigured: boolean; workerEnabled: boolean; smsConfigured: boolean; whatsAppConfigured: boolean }, { page: number; state?: string }>({ query: params => ({ url: '/notifications/admin', params }), providesTags: ['Communications'] }),
  notificationTemplates: b.query<{ items: MessageTemplate[]; eventCodes: string[]; variables: string[] }, void>({ query: () => '/notifications/templates', providesTags: ['Communications'] }),
  saveDeliverySettings: b.mutation<void, DeliverySettings>({ query: body => ({ url: '/notifications/settings', method: 'PUT', body }), invalidatesTags: ['Communications', 'Audit'] }),
  draftMessageTemplate: b.mutation<MessageTemplate, Pick<MessageTemplate, 'eventCode' | 'subject' | 'body'>>({ query: body => ({ url: '/notifications/templates', method: 'POST', body }), invalidatesTags: ['Communications', 'Audit'] }),
  publishMessageTemplate: b.mutation<void, { id: string; revision: string; reason: string }>({ query: ({ id, ...body }) => ({ url: `/notifications/templates/${id}/publish`, method: 'POST', body }), invalidatesTags: ['Communications', 'Audit'] }),
  retryNotification: b.mutation<void, { id: string; revision: string; reason: string; acknowledgePossibleDuplicate: boolean }>({ query: ({ id, ...body }) => ({ url: `/notifications/deliveries/${id}/retry`, method: 'POST', body }), invalidatesTags: ['Communications', 'Audit'] }),
}) });
export const { useCommunicationsQuery, useNotificationTemplatesQuery, useSaveDeliverySettingsMutation, useDraftMessageTemplateMutation, usePublishMessageTemplateMutation, useRetryNotificationMutation } = communicationsApi;
