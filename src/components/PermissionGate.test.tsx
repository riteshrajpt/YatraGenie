import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import PermissionGate from './PermissionGate';
const access = vi.hoisted(() => ({ result: { data: { permissions: [] as string[] }, isLoading: false, error: undefined as unknown, refetch: vi.fn() } }));
vi.mock('../api/enterprise', () => ({ usePermissionsQuery: () => access.result, enterpriseError: () => 'Access check unavailable' }));
describe('staff permission gate', () => {
  it('does not render a finance action for a policy editor', () => { access.result.data.permissions = ['policies.write']; render(<PermissionGate permission="refunds.execute"><button>Execute refund</button></PermissionGate>); expect(screen.queryByRole('button', { name: 'Execute refund' })).not.toBeInTheDocument(); expect(screen.getByRole('alert')).toHaveTextContent('do not allow'); });
  it('renders the authorized workspace after permission resolution', () => { access.result.data.permissions = ['policies.read']; render(<PermissionGate permission="policies.read"><h1>Policy workspace</h1></PermissionGate>); expect(screen.getByRole('heading', { name: 'Policy workspace' })).toBeInTheDocument(); });
  it('blocks actions while permission checks are loading or unavailable', () => { access.result.isLoading = true; const view = render(<PermissionGate permission="refunds.execute"><button>Execute refund</button></PermissionGate>); expect(screen.getByRole('status')).toBeInTheDocument(); access.result.isLoading = false; access.result.error = { status: 503 }; view.rerender(<PermissionGate permission="refunds.execute"><button>Execute refund</button></PermissionGate>); expect(screen.getByRole('alert')).toHaveTextContent('unavailable'); expect(screen.queryByRole('button', { name: 'Execute refund' })).not.toBeInTheDocument(); access.result.error = undefined; });
});
