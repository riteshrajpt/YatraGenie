import { useState } from 'react';
import type { FinanceDetail } from '../api/finance';
import apiClient from '../api/client';
import { Field } from './PolicyFields';

export default function BalanceDeadlines({ detail, permissions, busy, onAction }: {
  detail: FinanceDetail; permissions: string[]; busy: boolean;
  onAction: (action: () => Promise<unknown>, message: string) => Promise<void>;
}) {
  const [dueAt, setDueAt] = useState('');
  const [reason, setReason] = useState('');
  const canRequest = permissions.includes('finance.override');
  const canDecide = canRequest && permissions.includes('refunds.approve');
  const pending = detail.deadlineChanges?.some(change => change.state === 'Requested');
  return <section className="erp-card"><h2>Balance deadline and overdue review</h2>
    <p>Current deadline: {detail.effectiveBalanceDueAt ? new Date(detail.effectiveBalanceDueAt).toLocaleString() : 'No versioned payment schedule recorded'}</p>
    <p>Overdue review: {detail.booking.overdueStatus || 'None'}</p>
    {detail.booking.reservationStatus === 'Suspended' && <p className="erp-notice">This reservation no longer holds inventory. An independent approval must recheck availability before restoring it.</p>}
    {(canRequest || canDecide) && <Field label="Extension or decision justification"><textarea maxLength={2000} value={reason} onChange={event => setReason(event.target.value)} /></Field>}
    {canRequest && detail.balance > 0 && detail.effectiveBalanceDueAt && !pending && ['Confirmed', 'Partial'].includes(detail.booking.status) && <div className="erp-fields mt-4">
      <Field label="Proposed later deadline (your local time)"><input type="datetime-local" value={dueAt} onChange={event => setDueAt(event.target.value)} /></Field>
      <button className="erp-button secondary" disabled={busy || !reason.trim() || !dueAt || !Number.isFinite(Date.parse(dueAt))} onClick={() => void onAction(async () => {
        await apiClient.post(`/api/v1/finance/deadlines/${detail.booking.id}`, { dueAt: new Date(dueAt).toISOString(), reason }); setDueAt(''); setReason('');
      }, 'Extension requested for independent approval.')}>Request deadline extension</button>
    </div>}
    {detail.deadlineChanges?.map(change => <div className="erp-row mt-4" key={change.id}>
      <strong>{change.state}</strong><p>{new Date(change.originalDueAt).toLocaleString()} → {new Date(change.proposedDueAt).toLocaleString()}</p><p>{change.reason}</p>
      {canDecide && change.state === 'Requested' && <div className="erp-actions">{[true, false].map(approve => <button key={String(approve)} className="erp-button secondary" disabled={busy || !reason.trim()} onClick={() => void onAction(() => apiClient.post(`/api/v1/finance/deadlines/${change.id}/decision`, { revision: change.revision, reason, approve }), approve ? 'Deadline extension approved after availability checks.' : 'Deadline extension rejected.')}>
        {approve ? 'Independently approve' : 'Reject extension'}
      </button>)}</div>}
    </div>)}
  </section>;
}
