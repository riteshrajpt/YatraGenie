import apiClient from './client';
import type { Booking } from '../types';
import type { FinancialSnapshot } from './quotes';
export interface Cancellation { id: string; revision: string; requestedBy: string; requestedAt: string; state: string; reason: string; selectedValue: number; cancellationCharge: number; eligibleRefund: number; calculationJson: string; overrideCharge?: number | null; overrideSharedTreatment?: string | null; customerAcceptedExceptionAt?: string | null }
export interface Refund { id: string; revision: string; purpose: string; amountPaise: number; state: string; requestedBy: string; approvedBy: string | null; providerRefundId: string | null; reason: string; createdAt: string; transactionId: number }
export interface DeadlineChange { id: string; revision: string; originalDueAt: string; proposedDueAt: string; state: string; reason: string; requestedAt: string; requestedBy: string; decidedAt?: string | null }
export interface FinanceDetail { booking: Omit<Booking, 'passengers'> & { passengers: { id: number; fullName: string; age: number; gender: string; cancelledAt: string | null }[] }; balance: number; liveGateway: boolean; effectiveBalanceDueAt?: string | null; deadlineChanges?: DeadlineChange[];
  orders: { id: string; amountPaise: number; providerOrderId: string | null; state: string; createdAt: string }[];
  payments: { id: number; razorpayPaymentId: string; amount: number; status: string; createdAt: string }[];
  cancellations: Cancellation[]; refunds: Refund[]; deposits?: { id: string; revision: string; state: string; depositAmount: number; deduction: number; refundAmount: number; reason: string }[]; history: { id: number; action: string; status: string; reason: string; createdAt: string }[] }
export interface CancellationRequest { passengerIds: number[]; reason: string; agencyInitiated: boolean; expectedCharge?: number; expectedRefund?: number; acceptCalculation?: boolean }
export const financeDetails = async (id: string) => (await apiClient.get<FinanceDetail>(`/api/v1/finance/bookings/${id}`)).data;
export const bookingPolicies = async (id: string) => (await apiClient.get<{ legacy: boolean; message?: string; acceptedAt?: string; pricing?: FinancialSnapshot }>(`/api/v1/quotes/bookings/${id}/policies`)).data;
export const previewCancellation = async (id: string, body: CancellationRequest) => (await apiClient.post<Cancellation>(`/api/v1/finance/bookings/${id}/cancellations/preview`, body)).data;
export const requestCancellation = async (id: string, body: CancellationRequest) => (await apiClient.post<Cancellation>(`/api/v1/finance/bookings/${id}/cancellations`, body)).data;
export const decideCancellation = async (id: string, revision: string, reason: string, approve: boolean) => apiClient.post(`/api/v1/finance/cancellations/${id}/decision`, { revision, reason, approve });
export const decideRefund = async (id: string, revision: string, reason: string, approve: boolean) => apiClient.post(`/api/v1/finance/refunds/${id}/decision`, { revision, reason, approve });
export const executeRefund = async (id: string, confirmLiveOperation: boolean) => apiClient.post(`/api/v1/finance/refunds/${id}/execute`, { confirmLiveOperation });
export const reconcileRefunds = async (id: number) => apiClient.post(`/api/v1/finance/payments/${id}/reconcile-refunds`);
