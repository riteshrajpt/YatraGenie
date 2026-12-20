import apiClient from './client';
import type { PolicyDraft, PolicyKind, Product } from './enterprise';
import type { Booking, Passenger } from '../types';
import type { RentalTerms } from './rentals';
export interface PolicyEvidence extends Omit<PolicyDraft, 'internalNotes'> { versionId: string; definitionId: string; version: number; kind: PolicyKind; name: string }
export interface FinancialSnapshot { schemaVersion: number; currency: string; product: Product; productName: string; departureAt: string; totalAmount: number; netAmount: number; taxAmount: number; travelerCount: number;
  items: { component: string; description: string; quantity: number; unitAmount: number; netAmount: number; includedTax: number; addedTax: number; grossAmount: number; travelerIndex?: number | null }[];
  taxes: { code: string; name: string; ratePercent: number; component: string; isInclusive: boolean; amount: number }[];
  payment: { depositAmount: number; payNow: number; balanceAmount: number; balanceDueAt: string; depositRefundable: boolean; advanceRefundable: boolean; collectionMethod: string; overdueAction: string };
  policies: PolicyEvidence[]; rental?: RentalTerms | null; partner?: { partnerId: string; contractId: string; version: number; businessName: string; baseFare: number; commissionPercent: number; terms: string } | null }
export interface Quote { id: string; createdAt: string; expiresAt: string; policyFingerprint: string; pricing: FinancialSnapshot }
export interface QuoteInput { product: Product; entityId: number; travelDate: string; places: string[]; travelers: Passenger[]; fromLocation?: string; toLocation?: string; boardingPoint?: string; mealPlanId?: number; billingStateCode?: string; departureId?: number; addOnIds?: number[]; rentalPlanId?: number; rentalStartsAt?: string; rentalEndsAt?: string; partnerContractId?: string }
export const requestQuote = async (input: QuoteInput) => (await apiClient.post<Quote>('/api/v1/quotes', input)).data;
export const acceptQuote = async (quote: Quote) => (await apiClient.post<Booking>('/api/v1/quotes/accept', { quoteId: quote.id, policyFingerprint: quote.policyFingerprint, acceptedPolicyVersionIds: quote.pricing.policies.map(p => p.versionId), acceptTerms: true })).data;
