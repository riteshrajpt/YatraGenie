import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, Clock3, MapPin, SlidersHorizontal, Heart, Search } from 'lucide-react';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import type { RootState } from '../store';
import { useDiscoverPackagesQuery, useDiscoveryFiltersQuery } from '../api/discovery';
import { useSaveWishlistMutation } from '../api/customers';
import { enterpriseError } from '../api/enterprise';

const money = (value: number) =>
  value.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const readable = (value: string) => value.replace(/([a-z])([A-Z])/g, '$1 $2');

const field =
  'block w-full border border-slate-200 bg-slate-50 px-3 py-2.5 rounded-xl mt-1.5 text-sm text-slate-800 font-medium focus:bg-white focus:border-blue-600 focus:ring-3 focus:ring-blue-500/15 outline-none transition-all';

export default function Packages() {
  const [params, setParams] = useSearchParams();
  const filters = useDiscoveryFiltersQuery();
  const results = useDiscoverPackagesQuery(params.toString());
  const [saveWish, saving] = useSaveWishlistMutation();
  const authenticated = useSelector((s: RootState) => !!s.auth.token);

  const page = Math.max(1, Number(params.get('page')) || 1);
  const comparison = (params.get('compare') || '')
    .split(',')
    .map(Number)
    .filter(Boolean)
    .slice(0, 3);
  const compareRows = results.data?.items.filter((p) => comparison.includes(p.id)) || [];

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    if (key !== 'compare') next.delete('compare');
    setParams(next);
  }

  function wish(id: number) {
    if (!authenticated) {
      toast.info('Sign in to save packages to your wishlist.');
      return;
    }
    void saveWish(id)
      .unwrap()
      .then(() => toast.success('Package saved to your wishlist.'))
      .catch((err) => toast.error(enterpriseError(err)));
  }

  return (
    <div className="min-h-screen bg-[#f7f9fc] pb-16">
      <section className="relative overflow-hidden bg-[#13243b] text-white">
        <div
          className="absolute inset-y-0 right-0 w-1/2 opacity-30 bg-cover bg-center"
          style={{
            backgroundImage:
              'linear-gradient(90deg, #13243b, transparent), url(/images/mountain-escape.webp)',
          }}
        />
        <div className="yg-shell relative py-12 sm:py-16">
          <p className="text-amber-300 uppercase tracking-widest text-xs font-bold mb-3">
            Holiday Packages
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold max-w-2xl leading-tight tracking-tight">
            Find a journey{' '}
            <span className="italic font-normal text-blue-200" style={{ fontFamily: 'var(--yg-serif)' }}>
              that feels like you.
            </span>
          </h1>
          <p className="max-w-xl text-slate-300 mt-4 text-sm sm:text-base leading-relaxed">
            Explore curated itineraries, compare options, and choose a departure. Review exact pricing and policies before you pay.
          </p>
          <label className="relative block max-w-xl mt-7">
            <span className="sr-only">Where would you like to go?</span>
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              className="block w-full bg-white text-slate-900 placeholder:text-slate-400 rounded-xl pl-11 pr-4 py-3.5 text-sm shadow-lg border border-white/20 outline-none focus:ring-3 focus:ring-blue-400/40"
              type="search"
              maxLength={100}
              value={params.get('q') || ''}
              placeholder="Search a destination or experience…"
              onChange={(e) => update('q', e.target.value)}
            />
          </label>
        </div>
      </section>

      <div className="yg-shell grid lg:grid-cols-[260px_minmax(0,1fr)] gap-7 pt-8">
        <aside className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 h-fit lg:sticky lg:top-28">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-[#13243b] text-sm flex gap-2 items-center">
              <SlidersHorizontal size={16} className="text-blue-600" />
              Filters
            </h2>
            <button
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
              onClick={() => setParams({})}
            >
              Reset
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3.5 text-xs font-semibold text-slate-600">
            <label>
              Destination
              <select
                className={field}
                value={params.get('destinationId') || ''}
                onChange={(e) => update('destinationId', e.target.value)}
              >
                <option value="">All destinations</option>
                {filters.data?.destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Category
              <select
                className={field}
                value={params.get('categoryId') || ''}
                onChange={(e) => update('categoryId', e.target.value)}
              >
                <option value="">All categories</option>
                {filters.data?.categories
                  .filter((c) => !c.isTheme)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Tour format
              <select
                className={field}
                value={params.get('tourType') || ''}
                onChange={(e) => update('tourType', e.target.value)}
              >
                <option value="">All formats</option>
                {filters.data?.tourTypes.map((t) => (
                  <option key={t} value={t}>
                    {readable(t)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Departure city
              <input
                className={field}
                maxLength={100}
                placeholder="Any city"
                value={params.get('origin') || ''}
                onChange={(e) => update('origin', e.target.value)}
              />
            </label>
            <label>
              Travel date
              <input
                className={field}
                type="date"
                value={params.get('date') || ''}
                onChange={(e) => update('date', e.target.value)}
              />
            </label>
            <label>
              Travelers
              <input
                className={field}
                type="number"
                min={1}
                max={100}
                value={params.get('travelers') || '1'}
                onChange={(e) => update('travelers', e.target.value)}
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:col-span-2 lg:col-span-1">
              <label>
                Min fare (₹)
                <input
                  className={field}
                  type="number"
                  min={0}
                  step="0.01"
                  value={params.get('minPrice') || ''}
                  onChange={(e) => update('minPrice', e.target.value)}
                />
              </label>
              <label>
                Max fare (₹)
                <input
                  className={field}
                  type="number"
                  min={0}
                  step="0.01"
                  value={params.get('maxPrice') || ''}
                  onChange={(e) => update('maxPrice', e.target.value)}
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:col-span-2 lg:col-span-1">
              <label>
                Min days
                <input
                  className={field}
                  type="number"
                  min={1}
                  max={365}
                  value={params.get('minimumDays') || ''}
                  onChange={(e) => update('minimumDays', e.target.value)}
                />
              </label>
              <label>
                Max days
                <input
                  className={field}
                  type="number"
                  min={1}
                  max={365}
                  value={params.get('maximumDays') || ''}
                  onChange={(e) => update('maximumDays', e.target.value)}
                />
              </label>
            </div>
          </div>

          <label className="flex gap-2.5 items-start mt-5 text-xs font-medium text-slate-600 cursor-pointer">
            <input
              className="mt-0.5 accent-blue-600"
              type="checkbox"
              checked={params.get('availableOnly') === 'true'}
              onChange={(e) => update('availableOnly', e.target.checked ? 'true' : '')}
            />
            Filter by configured available capacity
          </label>

          {!!filters.data?.categories.some((c) => c.isTheme) && (
            <fieldset className="mt-5 pt-4 border-t border-slate-100">
              <legend className="text-xs font-bold text-[#13243b] mb-2.5">Travel themes</legend>
              <div className="space-y-2">
                {filters.data.categories
                  .filter((c) => c.isTheme)
                  .map((c) => (
                    <label
                      className="flex gap-2.5 items-center text-xs font-medium text-slate-600 cursor-pointer"
                      key={c.id}
                    >
                      <input
                        className="accent-blue-600"
                        type="checkbox"
                        checked={params.getAll('themes').includes(String(c.id))}
                        onChange={(e) => {
                          const next = new URLSearchParams(params);
                          const values = params.getAll('themes').filter((id) => id !== String(c.id));
                          if (e.target.checked) values.push(String(c.id));
                          next.delete('themes');
                          values.forEach((id) => next.append('themes', id));
                          next.delete('page');
                          next.delete('compare');
                          setParams(next);
                        }}
                      />
                      {c.name}
                    </label>
                  ))}
              </div>
            </fieldset>
          )}
        </aside>

        <section className="min-w-0">
          <div className="flex flex-wrap gap-4 justify-between items-end mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#13243b] tracking-tight">
                {results.data ? `${results.data.totalCount} journeys to explore` : 'Explore travel packages'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Standard fares per traveler. Final taxes and terms appear in your quote.
              </p>
            </div>
            <label className="text-xs font-semibold text-slate-600 min-w-[180px]">
              Sort by
              <select
                className={field}
                value={params.get('sort') || 'title'}
                onChange={(e) => update('sort', e.target.value)}
              >
                <option value="title">Package name</option>
                <option value="price-low">Lowest starting fare</option>
                <option value="price-high">Highest starting fare</option>
                <option value="duration">Shortest journey</option>
                <option value="departure">Next departure</option>
              </select>
            </label>
          </div>

          {(results.error || filters.error) && (
            <p role="alert" className="erp-error">
              {enterpriseError(results.error || filters.error)}
            </p>
          )}
          {results.isFetching && (
            <p role="status" className="mb-4 text-sm text-slate-500 flex items-center gap-2">
              <span className="yg-spinner !w-4 !h-4" aria-hidden="true" />
              Finding matching journeys…
            </p>
          )}

          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {results.data?.items.map((p) => (
              <article
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col shadow-xs hover:shadow-md hover:border-slate-300/80 hover:-translate-y-0.5 transition-all"
              >
                <div className="relative overflow-hidden bg-slate-100">
                  <img
                    loading="lazy"
                    className="w-full aspect-[4/3] object-cover"
                    src={p.imageUrl || '/images/mountain-escape.webp'}
                    alt={p.imageUrl ? p.destination || p.title : 'Travel landscape inspiration'}
                  />
                  <button
                    aria-label={`Save ${p.title} to wishlist`}
                    disabled={saving.isLoading}
                    className="absolute top-3 right-3 bg-white/95 hover:bg-white p-2.5 rounded-full text-slate-700 hover:text-rose-500 shadow-sm transition-colors cursor-pointer"
                    onClick={() => wish(p.id)}
                  >
                    <Heart size={16} />
                  </button>
                  {p.tourType && (
                    <span className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-semibold text-[#13243b] shadow-xs">
                      {readable(p.tourType)}
                    </span>
                  )}
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <p className="flex gap-1.5 items-center text-xs font-semibold text-blue-600 mb-1.5">
                    <MapPin size={14} />
                    {p.destination || 'Agency-curated itinerary'}
                    {p.region ? ` · ${p.region}` : ''}
                  </p>
                  <h3 className="text-lg font-bold text-[#13243b] leading-snug">{p.title}</h3>
                  <p className="text-sm text-slate-500 mt-2 line-clamp-2 leading-relaxed">{p.description}</p>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-600 font-medium">
                    <p className="flex gap-2 items-center">
                      <Clock3 size={14} className="text-slate-400" />
                      {p.days} days · {p.nights} nights
                    </p>
                    {p.nextDepartureAt && (
                      <p className="flex gap-2 items-center">
                        <CalendarDays size={14} className="text-slate-400" />
                        Next departure{' '}
                        {new Date(p.nextDepartureAt).toLocaleDateString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                        })}
                      </p>
                    )}
                  </div>

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">From</p>
                      <p className="text-xl font-bold text-[#13243b] tracking-tight">
                        {money(p.startingPrice)}
                      </p>
                    </div>
                    <Link
                      className="bg-[#2463eb] hover:bg-[#1d4ed8] text-white px-4 py-2.5 rounded-xl font-semibold text-xs transition-colors shadow-xs"
                      to={`/package/${p.id}${params.get('date') ? '?date=' + encodeURIComponent(params.get('date')!) : ''}`}
                    >
                      View journey
                    </Link>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-500 mt-3.5 pt-3 border-t border-slate-50 cursor-pointer">
                    <input
                      className="accent-blue-600"
                      type="checkbox"
                      checked={comparison.includes(p.id)}
                      disabled={!comparison.includes(p.id) && comparison.length >= 3}
                      onChange={(e) => {
                        const values = e.target.checked
                          ? [...comparison, p.id]
                          : comparison.filter((id) => id !== p.id);
                        const next = new URLSearchParams(params);
                        if (values.length) next.set('compare', values.join(','));
                        else next.delete('compare');
                        setParams(next);
                      }}
                    />
                    Compare this journey
                  </label>
                </div>
              </article>
            ))}
          </div>

          {results.data?.items.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl text-center p-12 shadow-xs">
              <h3 className="text-lg font-bold text-[#13243b] mb-2">
                No journeys match these filters yet.
              </h3>
              <p className="text-sm text-slate-500 mb-6">
                Try another date or tell us what kind of trip you have in mind.
              </p>
              <Link className="yg-button yg-button--small" to="/account/inquiries">
                Request a custom journey
              </Link>
            </div>
          )}

          {compareRows.length > 0 && (
            <section className="erp-card mt-7">
              <h2>Compare your shortlist</h2>
              <p className="text-xs text-slate-500 mb-4">
                Compare up to three journeys from this results page.
              </p>
              <div className="erp-table-wrap">
                <table className="erp-table">
                  <thead>
                    <tr>
                      <th>Journey</th>
                      <th>Destination</th>
                      <th>Duration</th>
                      <th>Standard fare from</th>
                      <th>Next departure</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compareRows.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <Link className="text-blue-600 font-semibold hover:underline" to={`/package/${p.id}`}>
                            {p.title}
                          </Link>
                        </td>
                        <td>{p.destination || 'See itinerary'}</td>
                        <td>
                          {p.days} days / {p.nights} nights
                        </td>
                        <td className="font-semibold text-[#13243b]">{money(p.startingPrice)}</td>
                        <td>
                          {p.nextDepartureAt
                            ? new Date(p.nextDepartureAt).toLocaleDateString('en-IN', {
                                timeZone: 'Asia/Kolkata',
                              })
                            : 'See available dates'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <div className="erp-pagination mt-8">
            <button
              className="erp-button secondary"
              disabled={page === 1}
              onClick={() => {
                const next = new URLSearchParams(params);
                next.set('page', String(page - 1));
                next.delete('compare');
                setParams(next);
              }}
            >
              Previous
            </button>
            <span>Page {page}</span>
            <button
              className="erp-button secondary"
              disabled={!results.data || page * results.data.pageSize >= results.data.totalCount}
              onClick={() => {
                const next = new URLSearchParams(params);
                next.set('page', String(page + 1));
                next.delete('compare');
                setParams(next);
              }}
            >
              Next
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
