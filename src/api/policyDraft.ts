import type { PolicyDraft, PolicyKind } from './enterprise';
export function emptyDraft(kind: PolicyKind): PolicyDraft {
  return { customerText: '', internalNotes: 'Unapproved draft. Requires independent business review.', effectiveFrom: new Date().toISOString(), effectiveTo: null, supplierStateCode: null,
    taxRules: [], cancellationRules: [],
    refundTerms: kind === 'Refund' ? { allowFullRefund: false, allowPartialRefund: false, processingDays: 0, approvalMethod: 'Manual', allowManualOverride: false, refundDepositOnCancellation: false } : null,
    paymentTerms: kind === 'Payment' ? { collectionMethod: 'Full', advanceValue: 0, balanceDeadlineHoursBeforeDeparture: 0, depositMethod: 'None', depositValue: 0, depositRefundable: false, advanceRefundable: false, overdueAction: 'ManualReview', advanceBasis: 'TotalIncludingDeposit', collectDepositWithAdvance: false } : null,
    cancellationSettings: kind === 'Cancellation' ? { allowCustomerCancellation: false, allowAgencyCancellation: false, allowPartialTravelerCancellation: false, allowManualOverride: false, nonRefundableComponents: 'None', agencyTreatment: 'ManualReview', chargeCombination: 'GreaterOfRuleOrNonRefundable', partialSharedTreatment: 'Unspecified' } : null };
}
