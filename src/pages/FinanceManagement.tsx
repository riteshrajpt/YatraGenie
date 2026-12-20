import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Booking } from '../types';
import type { Page } from '../api/enterprise';
import apiClient from '../api/client';
import { errorMessage } from '../api/errors';
import AdminShell from '../components/AdminShell';
import BookingFinance from '../components/BookingFinance';
import { Field } from '../components/PolicyFields';
export default function FinanceManagement() {
  const [params, setParams] = useSearchParams();
  const id = params.get('booking');
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [data, setData] = useState<Page<Booking> | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { let active = true; apiClient.get<Page<Booking>>('/api/v1/finance/bookings', { params: { page, status: status || undefined, overdueOnly } }).then(({ data }) => { if (active) { setData(data); setError(''); } }).catch(error => { if (active) setError(errorMessage(error)); }); return () => { active = false; }; }, [page, status, overdueOnly]);
  return <AdminShell><div className="erp-heading"><div><p className="erp-eyebrow">PAYMENTS & RECONCILIATION</p><h1>Finance workspace</h1><p>Verified captures, installment orders, cancellations and refund approvals.</p></div>{id && <button className="erp-button secondary" onClick={() => setParams({})}>Back to bookings</button>}</div>{id ? <BookingFinance key={id} id={id} staff /> : <>{error && <p className="erp-error" role="alert">{error}</p>}<div className="erp-card"><Field label="Booking status"><select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="">All bookings</option>{['Pending', 'PaymentPending', 'Partial', 'Confirmed', 'Cancelled', 'PaymentReview'].map(s => <option key={s}>{s}</option>)}</select></Field><label className="flex gap-2 mt-4"><input type="checkbox" checked={overdueOnly} onChange={event => { setOverdueOnly(event.target.checked); setPage(1); }} />Overdue reviews only</label></div><div className="erp-card erp-table-wrap"><table className="erp-table"><thead><tr>{['Booking', 'Travel date', 'Captured / original', 'Status', ''].map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{data?.items.map(b => <tr key={b.id}><td>{b.entityType} #{b.entityId}<br /><span className="text-xs">{b.id}</span></td><td>{b.travelDate.slice(0, 10)}</td><td>₹{b.paidAmount.toLocaleString('en-IN')} / ₹{b.totalAmount.toLocaleString('en-IN')}</td><td>{b.status}<br />Refund: {b.refundStatus || 'None'}<br />Overdue: {b.overdueStatus || 'None'}</td><td><button className="erp-button secondary" onClick={() => setParams({ booking: b.id })}>Open ledger</button></td></tr>)}</tbody></table>{data?.items.length === 0 && <p className="p-5">No bookings match this filter.</p>}<div className="erp-pagination"><button className="erp-button secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page}</span><button className="erp-button secondary" disabled={!data || page * data.pageSize >= data.totalCount} onClick={() => setPage(page + 1)}>Next</button></div></div></>}</AdminShell>;
}
