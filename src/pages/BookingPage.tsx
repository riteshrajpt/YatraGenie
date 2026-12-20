import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { getPackageById, getVehicles, getRoutePrices } from '../api/inventory';
import { requestQuote, acceptQuote } from '../api/quotes';
import type { Quote } from '../api/quotes';
import QuoteReview from '../components/QuoteReview';
import { getBoardingPoints } from '../api/settings';
import type { BoardingPoint } from '../api/settings';
import { payForBooking } from '../api/payment';
import { errorMessage } from '../api/errors';
import { sbGetAvailability } from '../api/supabaseCore';
import axios from 'axios';
import type { Passenger, RoutePrice, TravelPackage, Vehicle } from '../types';
import type { RootState } from '../store';
import { getCatalogPackage, getDepartureContent } from '../api/catalog';
import type { PackageVersion, PublicPackage } from '../api/catalog';
import RentalBookingOptions from '../components/RentalBookingOptions';
import type { RentalSelection } from '../components/RentalBookingOptions';

const emptyPassenger = (): Passenger => ({ fullName: '', age: 18, gender: '' });
const input = 'w-full border border-slate-200 rounded-xl px-3.5 py-2.5 bg-slate-50 text-sm text-[#13243b] focus:bg-white focus:border-blue-600 focus:ring-3 focus:ring-blue-500/15 outline-none transition-all';
const money = (amount: number) => amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
const indiaDate = (value: string) => new Date(new Date(value).getTime() + 19800000).toISOString().slice(0, 10);
export default function BookingPage() {
  const { type, id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useSelector((state: RootState) => state.auth);
  const [entity, setEntity] = useState<TravelPackage | Vehicle | null>(null);
  const [routes, setRoutes] = useState<RoutePrice[]>([]);
  const [rental, setRental] = useState<RentalSelection>({ planId: '', startsAt: '', endsAt: '' });
  const [catalog, setCatalog] = useState<PublicPackage | null>(null);
  const [content, setContent] = useState<PackageVersion | null>(null);
  const [contentLoading, setContentLoading] = useState(() => !!searchParams.get('departureId'));
  const [departureId, setDepartureId] = useState(() => searchParams.get('departureId') || '');
  const [partnerContractId, setPartnerContractId] = useState(() => searchParams.get('contract') || '');
  const [addOnIds, setAddOnIds] = useState<number[]>([]);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [points, setPoints] = useState<BoardingPoint[]>([]);
  const [date, setDate] = useState(() => searchParams.get('date') || '');
  const [seats, setSeats] = useState<string[]>([]);
  const [occupied, setOccupied] = useState<string[]>([]);
  const [reserved, setReserved] = useState(false);
  const [routeId, setRouteId] = useState('');
  const [point, setPoint] = useState('');
  const [passengers, setPassengers] = useState<Passenger[]>([emptyPassenger()]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [billingState, setBillingState] = useState('');
  const [availabilityLoading, setAvailabilityLoading] = useState(() => !!searchParams.get('date'));
  const [today] = useState(() => new Date(Date.now() + 19800000).toISOString().slice(0, 10));
  const isPackage = type === 'package';
  const selectedDeparture = catalog?.departures.find(d => d.id === Number(departureId));
  const requiresDeparture = isPackage && !!catalog?.version?.content.requireScheduledDeparture;
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        if (type !== 'package' && type !== 'vehicle') throw new Error('Invalid booking type.');
        const [details, prices, boarding, published] = await Promise.all([isPackage ? getPackageById(Number(id)) : getVehicles(), getRoutePrices(), getBoardingPoints(), isPackage ? getCatalogPackage(Number(id)) : Promise.resolve(null)]);
        if (!active) return;
        const item = Array.isArray(details.data) ? details.data.find(v => v.id === Number(id)) : details.data;
        if (!item || !item.isAvailable) throw new Error('This trip or vehicle is unavailable.');
        setEntity(item); setRoutes(prices.data.filter(r => r.vehicleCategoryId === (item as Vehicle).categoryId)); setPoints(boarding.data);
        setCatalog(published); setContent(published?.version || null);
        const selected = published?.departures.find(d => d.id === Number(searchParams.get('departureId')));
        if (selected) { setDate(indiaDate(selected.startsAt)); setAvailabilityLoading(true); }
        else if (searchParams.get('departureId')) { setDepartureId(''); setDate(''); setAvailabilityLoading(false); setContentLoading(false); }
      } catch (err) { if (active) setError(errorMessage(err)); }
      finally { if (active) setLoading(false); }
    }
    void load(); return () => { active = false; };
  }, [id, type, isPackage, searchParams]);
  useEffect(() => {
    if (!catalog || !departureId) return;
    let active = true;
    getDepartureContent(Number(departureId)).then(version => { if (active) { setContent(version); setError(''); } })
      .catch(err => { if (active) setError(errorMessage(err)); }).finally(() => { if (active) setContentLoading(false); });
    return () => { active = false; };
  }, [catalog, departureId]);
  useEffect(() => {
    if (!date || loading || requiresDeparture && !selectedDeparture) return;
    let active = true;
    if (!isPackage && rental.planId)
    {
      if (!rental.startsAt || !rental.endsAt || rental.endsAt <= rental.startsAt) return;
      sbGetAvailability('Vehicle', Number(id), rental.startsAt.slice(0, 10))
        .then((data) => { if (active) { setReserved(data.isReserved); setError(''); } }).catch(err => { if (active) setError(errorMessage(err)); }).finally(() => { if (active) setAvailabilityLoading(false); });
      return () => { active = false; };
    }
    sbGetAvailability(isPackage ? 'Package' : 'Vehicle', Number(id), date)
      .then((data) => { if (active) { setOccupied(data.occupiedSeats); setReserved(data.isReserved); setRemaining(data.remaining ?? null); setError(''); } })
      .catch(err => { if (active) setError(errorMessage(err)); })
      .finally(() => { if (active) setAvailabilityLoading(false); });
    return () => { active = false; };
  }, [date, id, isPackage, selectedDeparture, requiresDeparture, loading, rental]);
  const count = isPackage ? seats.length : 1;
  const visiblePassengers = Array.from({ length: Math.max(1, count) }, (_, i) => passengers[i] || emptyPassenger());
  function updatePassenger(index: number, change: Partial<Passenger>) {
    setPassengers(previous => Array.from({ length: Math.max(previous.length, count, 1) }, (_, i) => ({ ...(previous[i] || emptyPassenger()), ...(i === index ? change : {}) })));
  }
  const selectedRoute = routes.find(r => r.id === Number(routeId));
  const allowedPointIds = content?.content.boardingPointIds || [];
  const allowedPoints = allowedPointIds.length ? points.filter(p => allowedPointIds.includes(p.id)) : points;
  const capacity = selectedDeparture?.capacity ?? content?.content.defaultCapacity ?? (entity as TravelPackage | null)?.maxCapacity ?? 0;
  function chooseDeparture(value: string) {
    const departure = catalog?.departures.find(d => d.id === Number(value));
    setContentLoading(!!departure); if (!departure) setContent(catalog?.version || null);
    setDepartureId(value); setDate(departure ? indiaDate(departure.startsAt) : ''); setSeats([]); setAddOnIds([]); setPoint(''); setQuote(null); setAccepted(false); setOccupied([]); setRemaining(null); setError(''); setAvailabilityLoading(!!departure);
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!date || (isPackage && count < 1) || (!isPackage && (!selectedRoute || reserved))) return toast.warn('Choose an available date and traveler places or route.');
    if (requiresDeparture && !selectedDeparture || catalog && !catalog.bookable || contentLoading) return toast.warn('Choose an available departure with published booking policies.');
    if (!isPackage && rental.planId && (!rental.startsAt || !rental.endsAt || rental.endsAt <= rental.startsAt)) return toast.warn('Choose a positive rental interval.');
    try {
      setProcessing(true);
      if (!quote) {
        const result = await requestQuote({ partnerContractId: partnerContractId || undefined, product: isPackage ? 'Package' : 'Vehicle', entityId: Number(id), travelDate: date, places: isPackage ? seats : [], travelers: visiblePassengers,
          fromLocation: selectedRoute?.fromLocation, toLocation: selectedRoute?.toLocation, boardingPoint: point || undefined, billingStateCode: billingState || undefined, departureId: selectedDeparture?.id, addOnIds,
          rentalPlanId: Number(rental.planId) || undefined, rentalStartsAt: rental.startsAt ? new Date(rental.startsAt + '+05:30').toISOString() : undefined, rentalEndsAt: rental.endsAt ? new Date(rental.endsAt + '+05:30').toISOString() : undefined });
        setQuote(result); setAccepted(false); return;
      }
      if (!accepted) return toast.warn('Review and accept the applicable policy versions.');
      const booking = await acceptQuote(quote);
      toast.info(`Reservation saved. Pay now: ${money(quote.pricing.payment.payNow)}`);
      try { const paid = await payForBooking(booking.id, user?.email); toast.success(paid.status === 'Confirmed' ? 'Payment verified. Booking confirmed.' : paid.status === 'Partial' ? 'Advance verified. Booking reserved; balance is shown in My bookings.' : 'Payment received. Contact the agency for financial review.'); }
      catch (err) { toast.info(errorMessage(err)); }
      navigate('/my-bookings');
    } catch (err) { if (axios.isAxiosError(err) && [409, 410].includes(err.response?.status || 0)) { setQuote(null); setAccepted(false); } toast.error(errorMessage(err)); }
    finally { setProcessing(false); }
  }
  if (loading) return <div className="yg-page-loader" role="status"><span className="yg-spinner" aria-hidden="true" />Loading booking details…</div>;
  if (!entity) return <div role="alert" className="max-w-4xl mx-auto p-8"><p className="erp-error">{error || 'Trip not found.'}</p></div>;
  return <form onSubmit={submit} onChange={event => { if (!(event.target as HTMLElement).closest('[aria-label="Review pricing and applicable policies"]')) { setQuote(null); setAccepted(false); } }} className="max-w-4xl mx-auto px-5 py-10 space-y-5">
    <div className="erp-heading !mb-2"><div><p className="erp-eyebrow">{isPackage ? 'Package Booking' : 'Vehicle Rental'}</p><h1>Book {isPackage ? content?.content.title || (entity as TravelPackage).title : (entity as Vehicle).modelName}</h1></div></div>
    {error && <p role="alert" className="erp-error">{error}</p>}
    {catalog && !catalog.bookable && <p role="alert" className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-sm text-amber-950">{catalog.unavailableReason}</p>}
    {isPackage && (requiresDeparture || !!catalog?.departures.length) && <label className="block erp-card !mb-0 text-sm font-semibold text-slate-700">Scheduled departure<select className={`${input} mt-2`} required={requiresDeparture} value={departureId} onChange={e => chooseDeparture(e.target.value)}><option value="">{requiresDeparture ? 'Choose an open departure' : 'Choose a departure or select your own date'}</option>{catalog?.departures.map(d => <option key={d.id} value={d.id} disabled={d.remaining < 1}>{new Date(d.startsAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })} IST · {d.origin} · {d.remaining} places · standard fare {money(d.pricePerTraveler)}</option>)}</select></label>}
    {!isPackage && <RentalBookingOptions categoryId={(entity as Vehicle).categoryId} value={rental} onChange={selection => { setRental(selection); setQuote(null); setAccepted(false); setError(''); setDate(selection.startsAt.slice(0, 10)); setAvailabilityLoading(!!selection.startsAt && !!selection.endsAt && selection.endsAt > selection.startsAt); }} />}
    {!requiresDeparture && !departureId && !rental.planId && <label className="block erp-card !mb-0 text-sm font-semibold text-slate-700">Travel date<input className={`${input} mt-2`} required type="date" min={today} value={date} onChange={e => { setDate(e.target.value); setSeats([]); setAvailabilityLoading(true); }} /></label>}
    {selectedDeparture && <section className="erp-notice !mb-0 space-y-1"><h2 className="font-bold text-sm mb-1">Departure fare and schedule</h2><p>{new Date(selectedDeparture.startsAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST — {new Date(selectedDeparture.endsAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p><p>Standard fare {money(selectedDeparture.pricePerTraveler)} per traveler. Final taxes and charges are shown in your server quote.</p>{selectedDeparture.agePrices.map(band => <p key={band.minimumAge}>{band.label} · ages {band.minimumAge}–{band.maximumAge}: {money(band.price)}</p>)}<p>Booking closes {new Date(selectedDeparture.bookingClosesAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST.</p></section>}
    {contentLoading && <p className="text-sm text-slate-500">Loading the selected itinerary…</p>}
    {availabilityLoading && <p className="text-sm text-slate-500">Checking availability…</p>}
    {isPackage ? <fieldset className="erp-card !mb-0" disabled={!date || availabilityLoading || processing || contentLoading || requiresDeparture && !selectedDeparture || catalog?.bookable === false}><legend className="font-bold mb-2">Traveler places ({count} selected)</legend><p className="mb-4 text-sm text-slate-500">These numbers reserve package capacity; physical transport seating is assigned by the agency.{remaining !== null && ` ${remaining} places currently available.`}</p><div className="flex flex-wrap gap-2">
      {Array.from({ length: Math.min(capacity, 100) }, (_, i) => String(i + 1)).map(seat => <button key={seat} type="button" aria-pressed={seats.includes(seat)} disabled={occupied.includes(seat) || remaining !== null && seats.length >= remaining && !seats.includes(seat)} onClick={() => { setQuote(null); setAccepted(false); setSeats(previous => previous.includes(seat) ? previous.filter(s => s !== seat) : [...previous, seat]); }} className={`w-11 h-11 rounded-xl border text-sm font-semibold transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${seats.includes(seat) ? 'bg-[#2463eb] border-[#2463eb] text-white shadow-xs' : 'bg-white border-slate-200 text-slate-700 hover:border-blue-400'}`}>{seat}</button>)}
    </div></fieldset> : <label className="block erp-card !mb-0 text-sm font-semibold text-slate-700">Route (whole vehicle, one day)<select className={`${input} mt-2`} required value={routeId} onChange={e => setRouteId(e.target.value)}><option value="">Choose a route</option>{routes.map(r => <option key={r.id} value={r.id}>{r.fromLocation} → {r.toLocation} · {money(r.price)}</option>)}</select>{routes.length === 0 && <span className="block mt-2 text-xs font-normal text-slate-500">Contact the agency to add a route for this vehicle category.</span>}{reserved && <p className="text-red-700 text-xs mt-2">Vehicle is reserved on this date.</p>}</label>}
    {allowedPoints.length > 0 && <label className="block erp-card !mb-0 text-sm font-semibold text-slate-700">Boarding point{allowedPointIds.length ? ' (required)' : ' (optional)'}<select className={`${input} mt-2`} required={allowedPointIds.length > 0} value={point} onChange={e => setPoint(e.target.value)}><option value="">{allowedPointIds.length ? 'Choose an allowed boarding point' : 'Arrange with the agency'}</option>{allowedPoints.map(p => <option key={p.id}>{p.name}</option>)}</select></label>}
    {!!content?.content.addOns.some(a => a.active) && <fieldset className="erp-card !mb-0"><legend className="font-bold">Optional services</legend>{content.content.addOns.filter(a => a.active).map(a => <label className="flex items-start gap-3 p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl my-2 text-sm cursor-pointer hover:border-blue-300 transition-colors" key={a.id}><input className="mt-1 accent-blue-600" type="checkbox" checked={addOnIds.includes(a.id)} onChange={e => setAddOnIds(previous => e.target.checked ? [...previous, a.id] : previous.filter(id => id !== a.id))} /><span><span className="font-semibold text-[#13243b]">{a.name}</span> · {money(a.price)} {a.basis === 'PerTraveler' ? 'per traveler' : 'per booking'}<span className="block text-xs text-slate-500 mt-0.5">{a.description}</span></span></label>)}</fieldset>}
    <fieldset className="erp-card !mb-0 space-y-4"><legend className="font-bold">Traveler details</legend>{visiblePassengers.map((p, i) => <div key={i} className="grid md:grid-cols-3 gap-3"><label className="text-xs font-semibold text-slate-600">Traveler {i + 1}<input className={`${input} mt-1.5`} required maxLength={150} placeholder="Full name" value={p.fullName} onChange={e => updatePassenger(i, { fullName: e.target.value })} /></label><label className="text-xs font-semibold text-slate-600">Age<input className={`${input} mt-1.5`} required type="number" min={0} max={120} value={p.age} onChange={e => updatePassenger(i, { age: Number(e.target.value) })} /></label><label className="text-xs font-semibold text-slate-600">Gender<select className={`${input} mt-1.5`} required value={p.gender} onChange={e => updatePassenger(i, { gender: e.target.value })}><option value="">Choose</option><option>Female</option><option>Male</option><option>Other</option></select></label></div>)}</fieldset>
    <label className="block erp-card !mb-0 text-sm font-semibold text-slate-700">Billing state code (two digits)<input className={`${input} mt-2`} inputMode="numeric" pattern="[0-9]{2}" maxLength={2} value={billingState} onChange={e => setBillingState(e.target.value)} placeholder="Required where tax depends on state" /></label>
    {partnerContractId && <div className="erp-notice"><p>Your agent contract will be validated and applied by the server before taxes. Review its terms with your quote.</p><button type="button" className="erp-button secondary mt-3" onClick={() => { setPartnerContractId(''); setQuote(null); setAccepted(false); }}>Use public pricing instead</button></div>}
    <p className="text-xs text-slate-500">The server calculates your itemized price and applicable policies before you reserve or pay.</p>
    {quote && <QuoteReview quote={quote} accepted={accepted} onAccept={setAccepted} />}
    <button disabled={processing || availabilityLoading || contentLoading || !!error || catalog?.bookable === false || requiresDeparture && !selectedDeparture || (!isPackage && reserved) || !!quote && !accepted} className="yg-button w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none">{processing ? 'Processing…' : quote ? 'Accept, reserve and pay with Razorpay' : 'Review price and policies'}</button>
  </form>;
}
