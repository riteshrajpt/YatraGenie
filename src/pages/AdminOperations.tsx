import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  sbAddVehicleCategory,
  sbGetAllBookings,
  sbGetCmsPage,
  sbSaveCmsPage,
  sbSaveVehicle,
} from '../api/supabaseCore';
import { getVehicles, getVehicleCategories } from '../api/inventory';
import { errorMessage } from '../api/errors';
import type { Booking, Vehicle, VehicleCategory } from '../types';

const field = 'border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50 text-sm text-[#13243b] w-full focus:bg-white focus:border-blue-600 focus:ring-3 focus:ring-blue-500/15 outline-none transition-all';
const blankVehicle: Vehicle = { id: 0, modelName: '', regNo: '', categoryId: 0, isSelfDrive: false, isAvailable: true };
export default function AdminOperations() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [vehicle, setVehicle] = useState<Vehicle>({ ...blankVehicle });
  const [categoryName, setCategoryName] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [page, setPage] = useState(1); const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);
  const [slug, setSlug] = useState('about'); const [title, setTitle] = useState(''); const [content, setContent] = useState('');
  useEffect(() => {
    Promise.all([getVehicles(), getVehicleCategories()]).then(([v, c]) => { setVehicles(v.data); setCategories(c.data); }).catch(err => toast.error(errorMessage(err)));
  }, []);
  useEffect(() => {
    sbGetAllBookings(page, 25).then(({ items, total: count }) => { setBookings(items); setTotal(count); }).catch(err => toast.error(errorMessage(err)));
  }, [page]);
  async function refreshFleet() { const [v, c] = await Promise.all([getVehicles(), getVehicleCategories()]); setVehicles(v.data); setCategories(c.data); }
  async function saveVehicle(event: React.FormEvent) {
    event.preventDefault(); setBusy(true);
    try { await sbSaveVehicle(vehicle); setVehicle({ ...blankVehicle }); await refreshFleet(); toast.success('Vehicle saved.'); }
    catch (err) { toast.error(errorMessage(err)); } finally { setBusy(false); }
  }
  async function addCategory() {
    if (!categoryName.trim()) return;
    try { await sbAddVehicleCategory(categoryName.trim()); setCategoryName(''); await refreshFleet(); }
    catch (err) { toast.error(errorMessage(err)); }
  }
  async function reconcile(booking: Booking) {
    setBusy(true);
    try { toast.info(`Payment status: ${booking.status}. Use Razorpay webhook or dashboard to reconcile.`); }
    catch (err) { toast.error(errorMessage(err)); } finally { setBusy(false); }
  }
  async function loadPage() { try { const data = await sbGetCmsPage(slug); setTitle(data.title); setContent(data.content); } catch (err) { toast.error(errorMessage(err)); } }
  async function savePage(event: React.FormEvent) { event.preventDefault(); try { await sbSaveCmsPage(slug, title, content); toast.success('Page saved.'); } catch (err) { toast.error(errorMessage(err)); } }
  return <div className="erp-workspace max-w-6xl mx-auto space-y-6">
    <div className="erp-heading !mb-2"><div><p className="erp-eyebrow">Operations</p><h1>Agency operations</h1><p>Bookings overview, vehicle inventory, and static pages.</p></div></div>
    <section className="erp-card"><h2>Bookings ({total})</h2><p className="erp-notice">PaymentReview means money was captured after inventory became unavailable. Arrange an alternative or refund through the Razorpay dashboard.</p><div className="erp-table-wrap"><table className="erp-table"><thead><tr>{['Booking', 'Date', 'Amount / Paid', 'Status', 'Payment'].map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{bookings.map(b => <tr key={b.id}><td className="text-xs"><span className="font-mono text-slate-500">{b.id}</span><br /><span className="font-semibold text-[#13243b]">{b.entityType} #{b.entityId}</span></td><td>{b.travelDate.slice(0, 10)}</td><td className="font-medium">₹{b.totalAmount} / ₹{b.paidAmount}</td><td><span className={`erp-state ${b.status}`}>{b.status}</span></td><td>{b.razorpayOrderId && <button disabled={busy} onClick={() => void reconcile(b)} className="text-blue-600 font-semibold text-xs hover:underline cursor-pointer">Recheck capture</button>}</td></tr>)}</tbody></table></div><div className="erp-pagination"><button className="erp-button secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button><span>Page {page}</span><button className="erp-button secondary" disabled={page * 25 >= total} onClick={() => setPage(p => p + 1)}>Next</button></div></section>
    <section className="erp-card space-y-4"><h2 className="!mb-2">Fleet</h2><div className="flex flex-wrap gap-3"><input className={`${field} flex-1 min-w-[200px]`} aria-label="New category" placeholder="New vehicle category" value={categoryName} onChange={e => setCategoryName(e.target.value)} /><button onClick={() => void addCategory()} className="erp-button secondary">Add category</button></div>
      <form onSubmit={saveVehicle} className="erp-row grid md:grid-cols-3 gap-3 !mb-0"><label className="erp-field">Model<input required maxLength={150} className={field} value={vehicle.modelName} onChange={e => setVehicle(p => ({ ...p, modelName: e.target.value }))} /></label><label className="erp-field">Registration<input required maxLength={50} className={field} value={vehicle.regNo} onChange={e => setVehicle(p => ({ ...p, regNo: e.target.value }))} /></label><label className="erp-field">Category<select required className={field} value={vehicle.categoryId || ''} onChange={e => setVehicle(p => ({ ...p, categoryId: Number(e.target.value) }))}><option value="">Choose category</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label className="erp-toggle"><input type="checkbox" checked={vehicle.isSelfDrive} onChange={e => setVehicle(p => ({ ...p, isSelfDrive: e.target.checked }))} /> Self-drive</label><label className="erp-toggle"><input type="checkbox" checked={vehicle.isAvailable} onChange={e => setVehicle(p => ({ ...p, isAvailable: e.target.checked }))} /> Available</label><div className="flex items-center md:justify-end"><button disabled={busy} className="erp-button">{vehicle.id ? 'Update vehicle' : 'Add vehicle'}</button></div></form>
      <ul className="grid md:grid-cols-2 gap-3">{vehicles.map(v => <li key={v.id} className="erp-row !mb-0 flex justify-between items-center gap-3"><div className="text-sm"><span className="font-semibold text-[#13243b]">{v.modelName}</span> <span className="text-slate-400">·</span> <span className="text-slate-600">{v.regNo}</span> <span className={`erp-state ml-2 ${v.isAvailable ? 'Active' : ''}`}>{v.isAvailable ? 'Available' : 'Hidden'}</span></div><button onClick={() => setVehicle(v)} className="erp-button secondary !py-1.5 !px-3 !text-xs">Edit</button></li>)}</ul>
    </section>
    <section className="erp-card space-y-4"><h2 className="!mb-2">Website pages</h2><div className="flex flex-wrap gap-3"><input aria-label="Page URL name" className={`${field} flex-1 min-w-[200px]`} value={slug} onChange={e => setSlug(e.target.value)} /><button onClick={() => void loadPage()} className="erp-button secondary">Load page</button></div><form onSubmit={savePage} className="space-y-3"><label className="erp-field">Page title<input required className={field} value={title} onChange={e => setTitle(e.target.value)} /></label><label className="erp-field">Content<textarea required rows={10} className={field} value={content} onChange={e => setContent(e.target.value)} /></label><button className="erp-button">Save page</button></form><p className="text-xs text-slate-500">Public pages are available at /pages/{slug}. Content is displayed as plain text.</p></section>
  </div>;
}
