import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Booking } from '../types';
import type { Page } from '../api/enterprise';
import { supabaseRestWithCount } from '../api/supabaseClient';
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
  useEffect(() => {
    let active = true;
    const pageSize = 25;
    const offset = (page - 1) * pageSize;
    const statusFilter = status ? `&status=eq.${encodeURIComponent(status)}` : '';
    supabaseRestWithCount<{
      id: string; user_id: string; entity_type: 'Package' | 'Vehicle'; entity_id: number;
      base_price: number; extras_price: number; security_deposit: number; tax_amount: number;
      total_amount: number; paid_amount: number; status: string; travel_date: string;
      seat_numbers: string[] | null; reservation_status: string; payment_status: string;
      razorpay_order_id: string | null;
    }>(`bookings?select=*${statusFilter}&order=created_at.desc&limit=${pageSize}&offset=${offset}`)
      .then(({ items, totalCount }) => {
        if (!active) return;
        setData({
          page,
          pageSize,
          totalCount,
          items: items.map(b => ({
            id: b.id,
            userId: b.user_id,
            entityType: b.entity_type,
            entityId: b.entity_id,
            basePrice: Number(b.base_price),
            extrasPrice: Number(b.extras_price),
            securityDeposit: Number(b.security_deposit),
            taxAmount: Number(b.tax_amount),
            totalAmount: Number(b.total_amount),
            paidAmount: Number(b.paid_amount),
            balanceDue: Math.max(0, Number(b.total_amount) - Number(b.paid_amount)),
            status: b.status,
            travelDate: b.travel_date,
            seatNumbersJson: JSON.stringify(b.seat_numbers || []),
            reservationStatus: b.reservation_status,
            paymentStatus: b.payment_status,
            razorpayOrderId: b.razorpay_order_id ?? undefined,
          })),
        });
        setError('');
      })
      .catch(err => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, [page, status, overdueOnly]);
  return <AdminShell><div className="erp-heading"><div><p className="erp-eyebrow">PAYMENTS & RECONCILIATION</p><h1>Finance workspace</h1><p>Verified captures, installment orders, cancellations and refund approvals.</p></div>{id && <button className="erp-button secondary" onClick={() => setParams({})}>Back to bookings</button>}</div>{id ? <BookingFinance key={id} id={id} staff /> : <>{error && <p className="erp-error" role="alert">{error}</p>}<div className="erp-card"><Field label="Booking status"><select value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}><option value="">All bookings</option>{['Pending', 'PaymentPending', 'Partial', 'Confirmed', 'Cancelled', 'PaymentReview'].map(s => <option key={s}>{s}</option>)}</select></Field><label className="flex gap-2 mt-4"><input type="checkbox" checked={overdueOnly} onChange={event => { setOverdueOnly(event.target.checked); setPage(1); }} />Overdue reviews only</label></div><div className="erp-card erp-table-wrap"><table className="erp-table"><thead><tr>{['Booking', 'Travel date', 'Captured / original', 'Status', ''].map((h, i) => <th key={i}>{h}</th>)}</tr></thead><tbody>{data?.items.map(b => <tr key={b.id}><td>{b.entityType} #{b.entityId}<br /><span className="text-xs">{b.id}</span></td><td>{b.travelDate.slice(0, 10)}</td><td>₹{b.paidAmount.toLocaleString('en-IN')} / ₹{b.totalAmount.toLocaleString('en-IN')}</td><td>{b.status}<br />Refund: {b.refundStatus || 'None'}<br />Overdue: {b.overdueStatus || 'None'}</td><td><button className="erp-button secondary" onClick={() => setParams({ booking: b.id })}>Open ledger</button></td></tr>)}</tbody></table>{data?.items.length === 0 && <p className="p-5">No bookings match this filter.</p>}<div className="erp-pagination"><button className="erp-button secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page}</span><button className="erp-button secondary" disabled={!data || page * data.pageSize >= data.totalCount} onClick={() => setPage(page + 1)}>Next</button></div></div></>}</AdminShell>;
}
