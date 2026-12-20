import { createApi } from '@reduxjs/toolkit/query/react';
import { supabaseBaseQuery } from './supabaseBaseQuery';

export type PolicyKind = 'Tax' | 'Cancellation' | 'Refund' | 'Payment';
export type PolicyScope = 'Global' | 'Service' | 'Package' | 'VehicleCategory' | 'Vehicle';
export type Product = 'Package' | 'Vehicle';
export type PolicyState = 'Draft' | 'InReview' | 'Approved' | 'Published' | 'Inactive' | 'Archived';
export interface TaxRule { name: string; code: string; classification: string; jurisdiction: string; ratePercent: number; isInclusive: boolean; components: string }
export interface CancellationRule { minimumHoursBeforeDeparture: number; chargeMethod: string; chargeValue: number; basis: string; fixedChargePerTraveler: boolean; nonRefundable: boolean }
export interface RefundTerms { allowFullRefund: boolean; allowPartialRefund: boolean; processingDays: number; approvalMethod: string; allowManualOverride: boolean; refundDepositOnCancellation: boolean }
export interface PaymentTerms { collectionMethod: string; advanceValue: number; balanceDeadlineHoursBeforeDeparture: number; depositMethod: string; depositValue: number; depositRefundable: boolean; advanceRefundable: boolean; overdueAction: string; advanceBasis: string; collectDepositWithAdvance: boolean }
export interface CancellationSettings { allowCustomerCancellation: boolean; allowAgencyCancellation: boolean; allowPartialTravelerCancellation: boolean; allowManualOverride: boolean; nonRefundableComponents: string; agencyTreatment: string; chargeCombination: string; partialSharedTreatment: string }
export interface PolicyDraft { customerText: string; internalNotes: string; effectiveFrom: string; effectiveTo: string | null; supplierStateCode: string | null; taxRules: TaxRule[]; cancellationRules: CancellationRule[]; refundTerms: RefundTerms | null; paymentTerms: PaymentTerms | null; cancellationSettings: CancellationSettings | null }
export interface PolicyFamily { id: string; name: string; kind: PolicyKind; scope: PolicyScope; product: Product | null; packageId: number | null; vehicleCategoryId: number | null; vehicleId: number | null; isArchived: boolean; latestVersion: number; latestState: PolicyState }
export interface PolicyCreate extends Omit<PolicyFamily, 'id' | 'isArchived' | 'latestVersion' | 'latestState'> { draft: PolicyDraft }
export interface PolicyVersion extends PolicyDraft { id: string; definitionId: string; name: string; kind: PolicyKind; scope: PolicyScope; product: Product | null; packageId: number | null; vehicleCategoryId: number | null; vehicleId: number | null; version: number; state: PolicyState; revision: string; createdBy: string; lastEditedBy: string; createdAt: string; approvedBy: string | null; approvedAt: string | null; publishedAt: string | null }
export interface Page<T> { items: T[]; page: number; pageSize: number; totalCount: number }
export interface AuditEvent { id: number; createdAt: string; actorId: string; action: string; entityType: string; entityId: string; reason: string; evidenceJson: string; correlationId: string }
export interface Staff { id: string; email: string; roles: string[] }

export const enterpriseApi = createApi({
  reducerPath: 'enterpriseApi',
  baseQuery: supabaseBaseQuery,
  tagTypes: ['Policies', 'Permissions', 'Staff', 'Audit', 'Site', 'Catalog', 'Customer', 'Support', 'Notices', 'Communications', 'Crm', 'Reports', 'Fleet', 'Partners'],
  endpoints: builder => ({
    permissions: builder.query<{ permissions: string[]; requiresMfaSetup?: boolean }, void>({ query: () => '/platform/permissions', providesTags: ['Permissions'] }),
    policies: builder.query<Page<PolicyFamily>, { search?: string; kind?: string; page: number }>({ query: params => ({ url: '/policies', params }), providesTags: ['Policies'] }),
    policyHistory: builder.query<PolicyVersion[], string>({ query: id => `/policies/${id}/versions`, providesTags: ['Policies'] }),
    createPolicy: builder.mutation<PolicyVersion, PolicyCreate>({ query: body => ({ url: '/policies', method: 'POST', body }), invalidatesTags: ['Policies', 'Audit'] }),
    savePolicy: builder.mutation<PolicyVersion, { id: string; revision: string; draft: PolicyDraft }>({ query: ({ id, ...body }) => ({ url: `/policies/versions/${id}`, method: 'PUT', body }), invalidatesTags: ['Policies', 'Audit'] }),
    transitionPolicy: builder.mutation<PolicyVersion, { id: string; action: string; revision: string; reason: string }>({ query: ({ id, action, ...body }) => ({ url: `/policies/versions/${id}/${action}`, method: 'POST', body }), invalidatesTags: ['Policies', 'Audit'] }),
    staff: builder.query<{ items: Staff[]; roles: string[]; permissionCatalog: string[] }, string>({ query: search => ({ url: '/platform/staff', params: { search } }), providesTags: ['Staff'] }),
    assignStaff: builder.mutation<{ message: string }, { id: string; roles: string[]; reason: string }>({ query: ({ id, ...body }) => ({ url: `/platform/staff/${id}/roles`, method: 'PUT', body }), invalidatesTags: ['Staff', 'Permissions', 'Audit'] }),
    audit: builder.query<Page<AuditEvent>, { page: number; entityId?: string }>({ query: params => ({ url: '/platform/audit', params }), providesTags: ['Audit'] }),
  }),
});
export const { usePermissionsQuery, usePoliciesQuery, usePolicyHistoryQuery, useCreatePolicyMutation, useSavePolicyMutation, useTransitionPolicyMutation, useStaffQuery, useAssignStaffMutation, useAuditQuery } = enterpriseApi;

export function enterpriseError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = error.data as { detail?: string; title?: string; message?: string; errors?: Record<string, string[]> };
    return data?.detail || data?.message || (data?.errors && Object.values(data.errors).flat().join(' ')) || data?.title || 'Request failed. Please reload and retry.';
  }
  return error instanceof Error ? error.message : 'Request failed. Please reload and retry.';
}
