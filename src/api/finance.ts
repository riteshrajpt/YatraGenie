import apiClient from './client';
import { supabaseRest } from './supabaseClient';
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
export const financeDetails = async (id: string): Promise<FinanceDetail> => {
  const [bookingRows, passengers, orders, cancellations, refunds, deadlineChanges] = await Promise.all([
    supabaseRest<Array<Record<string, unknown>>>(`bookings?id=eq.${encodeURIComponent(id)}&select=*&limit=1`),
    supabaseRest<Array<{ id: number; full_name: string; age: number; gender: string }>>(`booking_passengers?booking_id=eq.${encodeURIComponent(id)}&select=*`).catch(() => []),
    supabaseRest<Array<{ id: string; amount_paise: number; razorpay_order_id: string; razorpay_payment_id: string | null; status: string; created_at: string; verified_at: string | null }>>(`payment_orders?booking_id=eq.${encodeURIComponent(id)}&select=*&order=created_at.desc`).catch(() => []),
    supabaseRest<Array<Record<string, unknown>>>(`cancellations?booking_id=eq.${encodeURIComponent(id)}&select=*&order=created_at.desc`).catch(() => []),
    supabaseRest<Array<Record<string, unknown>>>(`refunds?booking_id=eq.${encodeURIComponent(id)}&select=*&order=created_at.desc`).catch(() => []),
    supabaseRest<Array<Record<string, unknown>>>(`balance_deadline_changes?booking_id=eq.${encodeURIComponent(id)}&select=*&order=requested_at.desc`).catch(() => []),
  ]);
  const b = bookingRows[0];
  if (!b) throw new Error('Booking not found.');
  const total = Number(b.total_amount || 0);
  const paid = Number(b.paid_amount || 0);
  return {
    booking: {
      id: String(b.id),
      userId: String(b.user_id),
      entityType: b.entity_type as 'Package' | 'Vehicle',
      entityId: Number(b.entity_id),
      basePrice: Number(b.base_price || 0),
      extrasPrice: Number(b.extras_price || 0),
      securityDeposit: Number(b.security_deposit || 0),
      taxAmount: Number(b.tax_amount || 0),
      totalAmount: total,
      paidAmount: paid,
      balanceDue: Math.max(0, total - paid),
      status: String(b.status),
      travelDate: String(b.travel_date),
      seatNumbersJson: JSON.stringify(b.seat_numbers || []),
      razorpayOrderId: (b.razorpay_order_id as string | null) ?? undefined,
      passengers: passengers.map(p => ({ id: p.id, fullName: p.full_name, age: p.age, gender: p.gender, cancelledAt: null })),
    },
    balance: Math.max(0, total - paid),
    liveGateway: true,
    effectiveBalanceDueAt: (b.hold_expires_at as string | null) ?? null,
    deadlineChanges: deadlineChanges.map(d => ({
      id: String(d.id), revision: String(d.revision), originalDueAt: String(d.original_due_at),
      proposedDueAt: String(d.proposed_due_at), state: String(d.state), reason: String(d.reason || ''),
      requestedAt: String(d.requested_at), requestedBy: String(d.requested_by || ''),
      decidedAt: (d.decided_at as string | null) ?? null,
    })),
    orders: orders.map(o => ({ id: o.id, amountPaise: Number(o.amount_paise), providerOrderId: o.razorpay_order_id, state: o.status, createdAt: o.created_at })),
    payments: orders.filter(o => o.razorpay_payment_id).map((o, idx) => ({ id: idx + 1, razorpayPaymentId: o.razorpay_payment_id!, amount: Number(o.amount_paise) / 100, status: o.status, createdAt: o.verified_at || o.created_at })),
    cancellations: cancellations.map(c => ({
      id: String(c.id), revision: String(c.revision), requestedBy: String(c.requested_by || ''),
      requestedAt: String(c.created_at), state: String(c.state), reason: String(c.reason || ''),
      selectedValue: 0, cancellationCharge: Number(c.charge_amount || 0), eligibleRefund: Number(c.refund_amount || 0),
      calculationJson: '{}',
    })),
    refunds: refunds.map(r => ({
      id: String(r.id), revision: String(r.revision), purpose: 'Cancellation',
      amountPaise: Math.round(Number(r.amount || 0) * 100), state: String(r.state),
      requestedBy: '', approvedBy: (r.decided_by as string | null) ?? null,
      providerRefundId: (r.razorpay_refund_id as string | null) ?? null,
      reason: String(r.reason || ''), createdAt: String(r.created_at), transactionId: 0,
    })),
    history: [],
  };
};
export const bookingPolicies = async (id: string): Promise<{ legacy: boolean; message?: string; acceptedAt?: string; pricing?: FinancialSnapshot }> => {
  void id;
  return {
    legacy: true,
    message: 'Policy snapshot records are enabled once Phase 2 quote Edge Functions are configured.',
  };
};
export const previewCancellation = async (id: string, body: CancellationRequest) => (await apiClient.post<Cancellation>(`/api/v1/finance/bookings/${id}/cancellations/preview`, body)).data;
export const requestCancellation = async (id: string, body: CancellationRequest) => (await apiClient.post<Cancellation>(`/api/v1/finance/bookings/${id}/cancellations`, body)).data;
export const decideCancellation = async (id: string, revision: string, reason: string, approve: boolean) => apiClient.post(`/api/v1/finance/cancellations/${id}/decision`, { revision, reason, approve });
export const decideRefund = async (id: string, revision: string, reason: string, approve: boolean) => apiClient.post(`/api/v1/finance/refunds/${id}/decision`, { revision, reason, approve });
export const executeRefund = async (id: string, confirmLiveOperation: boolean) => apiClient.post(`/api/v1/finance/refunds/${id}/execute`, { confirmLiveOperation });
export const reconcileRefunds = async (id: number) => apiClient.post(`/api/v1/finance/payments/${id}/reconcile-refunds`);
