import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import BalanceDeadlines from './BalanceDeadlines';
import type { FinanceDetail } from '../api/finance';
import apiClient from '../api/client';
vi.mock('../api/client', () => ({ default: { post: vi.fn().mockResolvedValue({}) } }));
const detail: FinanceDetail = {
  booking: { id: 'booking-fixture', userId: 'fixture', entityType: 'Package', entityId: 1, basePrice: 1000, extrasPrice: 0, securityDeposit: 0, taxAmount: 0, totalAmount: 1000, paidAmount: 250, status: 'Partial', travelDate: '2030-01-10', seatNumbersJson: '["1"]', passengers: [], reservationStatus: 'Suspended', overdueStatus: 'Suspended' },
  balance: 750, liveGateway: true, effectiveBalanceDueAt: '2030-01-09T10:00:00Z', deadlineChanges: [{ id: 'extension-fixture', revision: 'revision-fixture', originalDueAt: '2030-01-09T10:00:00Z', proposedDueAt: '2030-01-10T10:00:00Z', state: 'Requested', reason: 'Customer requested additional time', requestedAt: '2030-01-08T10:00:00Z', requestedBy: 'staff-maker' }], orders: [], payments: [], cancellations: [], refunds: [], history: [],
};
describe('balance deadline reviews', () => {
  it('shows the customer the current deadline and inventory suspension without staff decision controls', () => {
    render(<BalanceDeadlines detail={detail} permissions={[]} busy={false} onAction={vi.fn()} />);
    expect(screen.getByText(/Current deadline/)).toBeInTheDocument();
    expect(screen.getByText(/no longer holds inventory/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /approve/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
  it('requires a justification and passes the exact request revision for an independent decision', async () => {
    const action = vi.fn(async (operation: () => Promise<unknown>) => { await operation(); });
    render(<BalanceDeadlines detail={detail} permissions={['finance.override', 'refunds.approve']} busy={false} onAction={action} />);
    const approve = screen.getByRole('button', { name: 'Independently approve' }); expect(approve).toBeDisabled();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Independently reviewed extension' } }); expect(approve).toBeEnabled(); fireEvent.click(approve);
    expect(apiClient.post).toHaveBeenCalledWith('/api/v1/finance/deadlines/extension-fixture/decision', { revision: 'revision-fixture', reason: 'Independently reviewed extension', approve: true });
  });
});
