import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getPackages, addPackage, deletePackage } from '../api/inventory';
import { sbGetDestinations, sbSaveDestination, sbUploadDestinationImage } from '../api/supabaseCore';
import { errorMessage } from '../api/errors';
import type { Destination, TravelPackage } from '../types';

const emptyPackage: TravelPackage = { id: 0, title: '', description: '', category: '', basePrice: 0, durationDays: 1, maxCapacity: 10, isAvailable: true, destinationId: 0, highlightsJson: '[]', highlights: [] };
const input = 'w-full border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50 text-sm text-[#13243b] focus:bg-white focus:border-blue-600 focus:ring-3 focus:ring-blue-500/15 outline-none transition-all';
export default function ManagePackages() {
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [form, setForm] = useState<TravelPackage>({ ...emptyPackage });
  const [destinationName, setDestinationName] = useState('');
  const [busy, setBusy] = useState(false);
  async function load() {
    try { const [p, d] = await Promise.all([getPackages(), sbGetDestinations()]); setPackages(p.data); setDestinations(d.data); }
    catch (error) { toast.error(errorMessage(error)); }
  }
  useEffect(() => { Promise.all([getPackages(), sbGetDestinations()]).then(([p, d]) => { setPackages(p.data); setDestinations(d.data); }).catch(error => toast.error(errorMessage(error))); }, []);
  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true);
    try { await addPackage(form); setForm({ ...emptyPackage }); await load(); toast.success('Package saved.'); }
    catch (error) { toast.error(errorMessage(error)); } finally { setBusy(false); }
  }
  async function addDestination() {
    if (!destinationName.trim()) return;
    try { const saved = await sbSaveDestination({ name: destinationName.trim(), description: '', region: '' }); setForm(p => ({ ...p, destinationId: saved.data.id })); setDestinationName(''); await load(); }
    catch (error) { toast.error(errorMessage(error)); }
  }
  async function upload(file: File) {
    if (!form.destinationId) return toast.warn('Choose a destination before uploading its image.');
    setBusy(true);
    try {
      const uploaded = await sbUploadDestinationImage(form.destinationId, file);
      const destination = destinations.find(d => d.id === form.destinationId)!;
      await sbSaveDestination({ ...destination, primaryImageId: uploaded.data.id }); await load(); toast.success('Destination image saved.');
    } catch (error) { toast.error(errorMessage(error)); } finally { setBusy(false); }
  }
  async function remove(id: number) { if (!confirm('Delete this package?')) return; try { await deletePackage(id); await load(); } catch (error) { toast.error(errorMessage(error)); } }
  return <div className="erp-workspace max-w-5xl mx-auto"><div className="erp-heading"><div><p className="erp-eyebrow">Catalog Management</p><h1>Packages &amp; destinations</h1><p>Add destinations, upload cover photos, and manage available packages.</p></div></div>
    <div className="erp-card flex flex-wrap gap-3"><input aria-label="New destination" className={`${input} flex-1 min-w-[220px]`} placeholder="New destination name" value={destinationName} onChange={e => setDestinationName(e.target.value)} /><button type="button" onClick={() => void addDestination()} className="erp-button secondary">Add destination</button></div>
    <form onSubmit={save} className="erp-card grid md:grid-cols-2 gap-4">
      <label className="erp-field">Package title<input className={input} required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} /></label>
      <label className="erp-field">Destination<select className={input} value={form.destinationId || ''} onChange={e => setForm(p => ({ ...p, destinationId: Number(e.target.value) }))}><option value="">Choose destination</option>{destinations.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
      <label className="erp-field md:col-span-2">Description<textarea className={input} required rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} /></label>
      <label className="erp-field">Price per traveler (INR)<input className={input} required type="number" min="0.01" step="0.01" value={form.basePrice} onChange={e => setForm(p => ({ ...p, basePrice: Number(e.target.value) }))} /></label>
      <label className="erp-field">Duration (days)<input className={input} required type="number" min={1} value={form.durationDays} onChange={e => setForm(p => ({ ...p, durationDays: Number(e.target.value) }))} /></label>
      <label className="erp-field">Capacity per departure<input className={input} required type="number" min={1} max={100} value={form.maxCapacity} onChange={e => setForm(p => ({ ...p, maxCapacity: Number(e.target.value) }))} /></label>
      <label className="erp-field">Destination image<input className={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={e => { if (e.target.files?.[0]) void upload(e.target.files[0]); }} /></label>
      <label className="erp-field md:col-span-2">Highlights (one per line)<textarea className={input} value={(form.highlights || []).join('\n')} onChange={e => setForm(p => ({ ...p, highlights: e.target.value.split('\n') }))} /></label>
      <label className="erp-toggle"><input type="checkbox" checked={form.isAvailable} onChange={e => setForm(p => ({ ...p, isAvailable: e.target.checked }))} /> Available to book</label>
      <div className="erp-actions !mt-0 md:justify-end"><button disabled={busy} className="erp-button">{busy ? 'Saving…' : form.id ? 'Update package' : 'Create package'}</button>{form.id > 0 && <button type="button" className="erp-button secondary" onClick={() => setForm({ ...emptyPackage })}>Cancel edit</button>}</div>
    </form>
    <ul className="space-y-2.5">{packages.map(p => <li key={p.id} className="erp-card !mb-0 flex flex-wrap gap-4 justify-between items-center"><div className="flex flex-wrap items-center gap-3"><span className="font-semibold text-[#13243b]">{p.title}</span><span className="text-sm text-slate-500">₹{p.basePrice.toLocaleString('en-IN')}</span><span className={`erp-state ${p.isAvailable ? 'Active' : ''}`}>{p.isAvailable ? 'Available' : 'Hidden'}</span></div><div className="flex gap-2"><button onClick={() => setForm({ ...p, destinationId: p.destinationId || 0 })} className="erp-button secondary">Edit</button><button onClick={() => void remove(p.id)} className="erp-button danger">Delete</button></div></li>)}</ul>
  </div>;
}
