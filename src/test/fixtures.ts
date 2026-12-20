import type { Quote } from '../api/quotes';
export const quoteFixture: Quote = {
  id: 'quote-fixture', createdAt: '2099-01-01T00:00:00Z', expiresAt: '2099-01-01T00:10:00Z', policyFingerprint: 'fixture-acceptance-fingerprint',
  pricing: { schemaVersion: 1, currency: 'INR', product: 'Package', productName: 'Isolated test journey', departureAt: '2099-01-07T04:30:00Z', totalAmount: 1100, netAmount: 1000, taxAmount: 100, travelerCount: 1,
    items: [{ component: 'BaseFare', description: 'Package fare', quantity: 1, unitAmount: 1000, netAmount: 1000, includedTax: 0, addedTax: 100, grossAmount: 1100 }],
    taxes: [{ code: 'ILLUSTRATIVE', name: 'Illustrative test tax', ratePercent: 10, component: 'BaseFare', isInclusive: false, amount: 100 }],
    payment: { depositAmount: 0, payNow: 300, balanceAmount: 800, balanceDueAt: '2099-01-05T04:30:00Z', depositRefundable: true, advanceRefundable: true, collectionMethod: 'FixedAdvance', overdueAction: 'ManualReview' },
    policies: (['Tax', 'Cancellation', 'Refund', 'Payment'] as const).map(kind => ({ versionId: 'test-' + kind, definitionId: 'definition-' + kind, version: 2, kind, name: 'Test ' + kind, customerText: kind + ' terms in an isolated test fixture.', effectiveFrom: '2098-01-01T00:00:00Z', effectiveTo: null, supplierStateCode: null, taxRules: [], cancellationRules: [], refundTerms: null, paymentTerms: null, cancellationSettings: null })) },
};
