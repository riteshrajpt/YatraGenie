import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getBoardingPoints, addBoardingPoint, deleteBoardingPoint } from '../api/settings';
import type { BoardingPoint } from '../api/settings';
import { errorMessage } from '../api/errors';
export default function ManageBoardingPoints() {
  const [points, setPoints] = useState<BoardingPoint[]>([]); const [name, setName] = useState(''); const [busy, setBusy] = useState(false);
  async function load() { try { setPoints((await getBoardingPoints()).data); } catch (error) { toast.error(errorMessage(error)); } }
  useEffect(() => { getBoardingPoints().then(result => setPoints(result.data)).catch(error => toast.error(errorMessage(error))); }, []);
  async function add(event: React.FormEvent) { event.preventDefault(); setBusy(true); try { await addBoardingPoint(name.trim()); setName(''); await load(); toast.success('Boarding point saved for all users.'); } catch (error) { toast.error(errorMessage(error)); } finally { setBusy(false); } }
  async function remove(point: BoardingPoint) { if (!confirm(`Delete ${point.name}?`)) return; try { await deleteBoardingPoint(point.id); await load(); } catch (error) { toast.error(errorMessage(error)); } }
  return <div className="erp-workspace max-w-3xl mx-auto"><div className="erp-heading"><div><p className="erp-eyebrow">Pickup Locations</p><h1>Boarding points</h1><p>Manage pickup points shown to travelers during booking.</p></div></div><form onSubmit={add} className="erp-card flex flex-wrap gap-3"><input aria-label="Boarding point name" placeholder="Enter boarding point name" className="erp-search flex-1 min-w-[200px]" required maxLength={200} value={name} onChange={e => setName(e.target.value)} /><button disabled={busy} className="erp-button">Add point</button></form><ul className="space-y-2.5">{points.map(p => <li key={p.id} className="erp-card !mb-0 !py-3.5 flex justify-between items-center"><span className="font-medium text-sm text-[#13243b]">{p.name}</span><button onClick={() => void remove(p)} className="erp-button danger !py-1.5 !px-3 !text-xs">Delete</button></li>)}</ul></div>;
}
