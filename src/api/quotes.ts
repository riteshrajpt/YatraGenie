import { sbCreateBooking, sbGetPackageById, sbGetRoutePrices, sbGetVehicles } from './supabaseCore';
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
const pendingQuotes = new Map<string, QuoteInput>();

export const requestQuote = async (input: QuoteInput): Promise<Quote> => {
  let productName = 'Travel booking';
  let unitAmount = 0;
  let quantity = 1;
  let deposit = 0;

  if (input.product === 'Package') {
    const pkg = (await sbGetPackageById(input.entityId)).data;
    productName = pkg.title;
    unitAmount = pkg.basePrice;
    quantity = Math.max(1, input.places.length || input.travelers.length || 1);
  } else {
    const [vehiclesRes, routesRes] = await Promise.all([sbGetVehicles(), sbGetRoutePrices()]);
    const vehicle = vehiclesRes.data.find(v => v.id === input.entityId);
    if (!vehicle) throw new Error('Vehicle not found.');
    const route = routesRes.data.find(
      r => r.vehicleCategoryId === vehicle.categoryId && r.fromLocation === input.fromLocation && r.toLocation === input.toLocation
    );
    if (!route) throw new Error('Selected route fare is unavailable.');
    productName = `${vehicle.modelName} (${route.fromLocation} → ${route.toLocation})`;
    unitAmount = route.price;
    deposit = vehicle.category?.securityDeposit || 0;
  }

  const netAmount = Math.round(unitAmount * quantity * 100) / 100;
  const taxAmount = Math.round(netAmount * 0.05 * 100) / 100;
  const totalAmount = Math.round((netAmount + deposit + taxAmount) * 100) / 100;
  const quoteId = crypto.randomUUID();
  pendingQuotes.set(quoteId, input);

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 20 * 60 * 1000).toISOString();
  const defaultPolicy = (kind: PolicyKind, name: string, customerText: string): PolicyEvidence => ({
    versionId: `default-${kind.toLowerCase()}`,
    definitionId: `def-${kind.toLowerCase()}`,
    version: 1,
    kind,
    name,
    customerText,
    effectiveFrom: now.toISOString(),
    effectiveTo: null,
    supplierStateCode: null,
    taxRules: [],
    cancellationRules: [],
    refundTerms: null,
    paymentTerms: null,
    cancellationSettings: null,
  });

  return {
    id: quoteId,
    createdAt: now.toISOString(),
    expiresAt,
    policyFingerprint: 'standard-v1',
    pricing: {
      schemaVersion: 1,
      currency: 'INR',
      product: input.product,
      productName,
      departureAt: `${input.travelDate}T00:00:00.000Z`,
      totalAmount,
      netAmount,
      taxAmount,
      travelerCount: input.travelers.length || quantity,
      items: [
        {
          component: 'BaseFare',
          description: productName,
          quantity,
          unitAmount,
          netAmount,
          includedTax: 0,
          addedTax: taxAmount,
          grossAmount: netAmount + taxAmount,
        },
        ...(deposit > 0
          ? [{ component: 'SecurityDeposit', description: 'Refundable security deposit', quantity: 1, unitAmount: deposit, netAmount: deposit, includedTax: 0, addedTax: 0, grossAmount: deposit }]
          : []),
      ],
      taxes: [{ code: 'GST5', name: 'GST', ratePercent: 5, component: 'BaseFare', isInclusive: false, amount: taxAmount }],
      payment: {
        depositAmount: deposit,
        payNow: totalAmount,
        balanceAmount: 0,
        balanceDueAt: expiresAt,
        depositRefundable: true,
        advanceRefundable: true,
        collectionMethod: 'Full',
        overdueAction: 'ManualReview',
      },
      policies: [
        defaultPolicy('Tax', 'Standard GST', '5% GST is computed authoritatively on the server during booking creation.'),
        defaultPolicy('Cancellation', 'Standard Cancellation', 'Contact the travel team for cancellation eligibility and fee details.'),
        defaultPolicy('Refund', 'Standard Refund', 'Approved refunds are returned to the original payment method.'),
        defaultPolicy('Payment', 'Full Payment', 'Full payment confirms your reservation immediately via Razorpay.'),
      ],
      rental: null,
      partner: null,
    },
  };
};

export const acceptQuote = async (quote: Quote): Promise<Booking> => {
  const input = pendingQuotes.get(quote.id);
  if (!input) {
    throw new Error('Your quote preview expired. Please click "Review price and policies" again.');
  }
  const response = await sbCreateBooking({
    entityType: input.product,
    entityId: input.entityId,
    travelDate: input.travelDate,
    seatNumbersJson: JSON.stringify(input.places || []),
    passengers: input.travelers,
    fromLocation: input.fromLocation,
    toLocation: input.toLocation,
    boardingPoint: input.boardingPoint,
  });
  pendingQuotes.delete(quote.id);
  return response.data;
};
