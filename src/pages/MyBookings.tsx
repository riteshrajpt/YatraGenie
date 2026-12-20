import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPinned, Download } from 'lucide-react';
import { toast } from 'react-toastify';
import { getMyBookings } from '../api/booking';
import { payForBooking } from '../api/payment';
import { errorMessage } from '../api/errors';
import apiClient from '../api/client';
import type { Booking } from '../types';
import BookingFinance from '../components/BookingFinance';
const money = (value: number) => value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
export default function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { try { const result = await getMyBookings(); setBookings(result.data); setError(''); } catch (error) { setError(errorMessage(error)); } finally { setLoading(false); } }, []);
  useEffect(() => { let active = true; getMyBookings().then(result => { if (active) { setBookings(result.data); setError(''); } }).catch(error => { if (active) setError(errorMessage(error)); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, []);
  async function pay(id: string) {
    setBusy(true);
    try { const booking = await payForBooking(id); toast.success(booking.status === 'Confirmed' ? 'Payment verified. Booking confirmed.' : booking.status === 'Partial' ? 'Advance received. Your places are reserved; the remaining balance is shown below.' : 'Payment received. The agency will review allocation.'); }
    catch (error) { toast.info(errorMessage(error)); }
    finally { setBusy(false); await load(); }
  }
  async function reconcile(id: string) { setBusy(true); try { await apiClient.post(`/api/Payment/reconcile/${id}`); await load(); toast.success('Payment status refreshed.'); } catch (error) { toast.info(errorMessage(error)); } finally { setBusy(false); } }
  async function invoice(id: string) { try { const { data } = await apiClient.get(`/api/Booking/${id}/invoice`, { responseType: 'blob' }); const url = URL.createObjectURL(data); const link = document.createElement('a'); link.href = url; link.download = `YatraGenie-${id}.pdf`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); } catch (error) { toast.error(errorMessage(error)); } }
  return <div className="max-w-5xl mx-auto px-5 py-10"><div className="erp-heading"><div><p className="erp-eyebrow">Your Travel Account</p><h1>My journeys</h1><p>Reservations, payments, accepted policies and refund history.</p></div><Link className="erp-button secondary" to="/packages">Explore journeys</Link></div>{error && <p role="alert" className="erp-error">{error} <button className="underline ml-2 font-semibold" onClick={() => void load()}>Retry</button></p>}{loading && <div className="yg-page-loader !min-h-[200px]" role="status"><span className="yg-spinner" aria-hidden="true" />Loading your bookings…</div>}{!loading && !bookings.length && <section className="erp-card py-14 text-center"><div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4"><MapPinned size={28} /></div><h2 className="!mb-2">Your next journey starts here</h2><p className="text-sm text-slate-500 max-w-md mx-auto mb-6">No bookings yet. Explore available travel packages or contact our team for help planning a trip.</p><Link className="erp-button" to="/packages">Browse packages</Link></section>}
    {bookings.map(b => { const balance = (b.balanceDue ?? 0); const expired = ['Pending', 'PaymentPending'].includes(b.status) && !!b.holdExpiresAt && new Date(b.holdExpiresAt) < new Date(); return <article className="erp-card" key={b.id}><div className="erp-heading !mb-4"><div><span className={`erp-state ${expired ? 'Cancelled' : b.status}`}>{expired ? 'Reservation expired' : b.status}</span><h2 className="mt-2.5 !mb-1">{b.entityType === 'Package' ? 'Travel package' : 'Vehicle rental'} #{b.entityId}</h2><p className="flex items-center gap-1.5 !text-sm"><CalendarDays size={15} className="text-blue-600" />{new Date(b.travelDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p><p className="!text-xs font-mono text-slate-400 break-all mt-1">Booking {b.id}</p></div><div className="grid grid-cols-3 gap-4 text-right bg-slate-50 border border-slate-200/70 rounded-xl px-4 py-3 text-xs"><div><span className="text-slate-500 block">Total</span><strong className="text-sm text-[#13243b]">{money(b.totalAmount)}</strong></div><div><span className="text-slate-500 block">Paid</span><strong className="text-sm text-emerald-700">{money(b.paidAmount)}</strong></div><div><span className="text-slate-500 block">Balance</span><strong className="text-sm text-[#13243b]">{money(balance)}</strong></div></div></div><div className="erp-actions"><button className="erp-button secondary" onClick={() => setSelected(selected === b.id ? '' : b.id)}>{selected === b.id ? 'Close details' : 'Details, policies and cancellations'}</button>{!expired && ['Pending', 'PaymentPending', 'Partial'].includes(b.status) && balance > 0 && <button className="erp-button" disabled={busy} onClick={() => void pay(b.id)}>Pay with Razorpay</button>}{b.razorpayOrderId && <button className="erp-button secondary" disabled={busy} onClick={() => void reconcile(b.id)}>Check payment status</button>}{b.paidAmount > 0 && <button className="erp-button secondary" onClick={() => void invoice(b.id)}><Download size={15} />Download invoice</button>}</div>{selected === b.id && <div className="mt-5 pt-5 border-t border-slate-100"><BookingFinance key={b.id + b.paidAmount + b.status} id={b.id} /></div>}</article>; })}
  </div>;
}
