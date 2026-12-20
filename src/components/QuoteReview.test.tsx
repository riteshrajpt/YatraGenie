import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import QuoteReview from './QuoteReview';
import { quoteFixture } from '../test/fixtures';
describe('customer quote review', () => {
  it('shows the backend price, advance, balance and exact policy versions before acceptance', () => {
    render(<QuoteReview quote={quoteFixture} accepted={false} onAccept={() => {}} />);
    expect(screen.getByText(/Pay now/)).toHaveTextContent('300');
    expect(screen.getByText(/Balance.*due by/)).toHaveTextContent('800');
    for (const kind of ['Tax', 'Cancellation', 'Refund', 'Payment']) expect(screen.getByText(`${kind}: Test ${kind} · version 2`)).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });
  it('requires an explicit customer interaction to accept the shown terms', async () => {
    const accept = vi.fn(); render(<QuoteReview quote={quoteFixture} accepted={false} onAccept={accept} />);
    expect(accept).not.toHaveBeenCalled(); await userEvent.click(screen.getByRole('checkbox')); expect(accept).toHaveBeenCalledWith(true);
  });
  it('displays the accepted agent contract version and its terms alongside the backend fare', () => {
    render(<QuoteReview quote={{ ...quoteFixture, pricing: { ...quoteFixture.pricing, partner: { partnerId: 'fixture', contractId: 'contract-fixture', version: 3, businessName: 'Fixture agency', baseFare: 800, commissionPercent: 10, terms: 'Agreed all-age fare and agency traveler responsibilities' } } }} accepted={false} onAccept={() => {}} />);
    expect(screen.getByText('Agent contract · Fixture agency · version 3')).toBeInTheDocument();
    expect(screen.getByText('Agreed all-age fare and agency traveler responsibilities')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });
});
