import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { getPackageById, postPackageReview } from '../api/inventory';
import { getCatalogPackage, getDepartureContent } from '../api/catalog';
import type { PublicPackage, PackageVersion } from '../api/catalog';
import type { TravelPackage } from '../types';
import { errorMessage } from '../api/errors';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { toast } from 'react-toastify';
import {
  Star,
  Clock,
  Users,
  ArrowLeft,
  Send,
  MessageCircle,
  CheckCircle2,
  Calendar,
} from 'lucide-react';

const PackageDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const [pkg, setPkg] = useState<TravelPackage | null>(null);
  const [catalog, setCatalog] = useState<PublicPackage | null>(null);
  const [version, setVersion] = useState<PackageVersion | null>(null);
  const [departureId, setDepartureId] = useState('');
  const [contentLoading, setContentLoading] = useState(false);
  const [contentError, setContentError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reviewComment, setReviewComment] = useState('');
  const [rating, setRating] = useState(5);
  const { user } = useSelector((state: RootState) => state.auth);

  const fetchPackage = useCallback(async () => {
    if (!id) return;
    try {
      const response = await getPackageById(Number(id));
      if (response.success) setPkg(response.data);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    Promise.all([getPackageById(Number(id)), getCatalogPackage(Number(id))])
      .then(([response, published]) => {
        if (active && response.success) {
          setPkg(response.data);
          setCatalog(published);
          setVersion(published.version);
        }
      })
      .catch((err) => toast.error(errorMessage(err)))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!catalog || !departureId) return;
    let active = true;
    getDepartureContent(Number(departureId))
      .then((content) => {
        if (active) setVersion(content);
      })
      .catch((err) => {
        if (active) setContentError(errorMessage(err));
      })
      .finally(() => {
        if (active) setContentLoading(false);
      });
    return () => {
      active = false;
    };
  }, [departureId, catalog]);

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.warn('Please login to post a comment');
      return;
    }
    if (!reviewComment.trim()) return;

    try {
      const response = await postPackageReview(Number(id), {
        userName: user.email,
        rating,
        comment: reviewComment,
      });
      if (response.success) {
        toast.success('Thank you for your feedback!');
        setReviewComment('');
        fetchPackage();
      }
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="yg-page-loader" role="status">
        <span className="yg-spinner" aria-hidden="true" />
        Loading journey…
      </div>
    );
  }
  if (!pkg) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#f7f9fc] text-slate-500 font-semibold">
        Package not found.
      </div>
    );
  }

  const content = version?.content;
  const selectedDeparture = catalog?.departures.find((d) => d.id === Number(departureId));
  const requiresDeparture = !!catalog?.version?.content.requireScheduledDeparture;
  const canBook =
    !!catalog?.bookable && (!requiresDeparture || !!selectedDeparture) && !contentLoading && !contentError;
  const mediaUrl = (value: string) => value;
  const bookingUrl =
    `/book/package/${pkg.id}?` +
    new URLSearchParams(departureId ? { departureId } : { date: searchParams.get('date') || '' }).toString();

  return (
    <div className="bg-[#f7f9fc] min-h-screen pb-16">
      {/* Header Image */}
      <div className="relative h-[44vh] min-h-[300px] overflow-hidden bg-[#13243b]">
        <img
          src={
            pkg.destination?.primaryImage?.storageUrl ||
            'https://images.unsplash.com/photo-1506929113670-b429f1fbd9bf?auto=format&fit=crop&w=1920&q=80'
          }
          alt={pkg.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#f7f9fc] via-transparent to-black/25" />
        <Link
          to="/packages"
          aria-label="Back to packages"
          className="absolute top-6 left-6 inline-flex items-center gap-2 px-3.5 py-2.5 bg-white/95 backdrop-blur-md rounded-xl shadow-sm text-sm font-semibold text-[#13243b] hover:bg-white transition-colors"
        >
          <ArrowLeft size={17} />
          <span className="hidden sm:inline">All packages</span>
        </Link>
      </div>

      <div className="yg-shell -mt-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full border border-blue-100">
                  {content?.tourType || 'Travel experience'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 text-xs font-semibold rounded-full border border-amber-100">
                  <Star size={13} className="text-amber-500 fill-amber-500" />
                  {pkg.reviews?.length
                    ? `${(
                        pkg.reviews.reduce((sum, review) => sum + review.rating, 0) / pkg.reviews.length
                      ).toFixed(1)} rating`
                    : 'No reviews yet'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold text-[#13243b] tracking-tight mb-6 leading-tight">
                {content?.title || pkg.title}
              </h1>

              <div className="flex flex-wrap gap-6 py-5 border-y border-slate-100 mb-7">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                    <Clock size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Duration</p>
                    <p className="text-sm font-bold text-[#13243b]">
                      {content?.days || pkg.durationDays} Days /{' '}
                      {content?.nights ?? Math.max(0, pkg.durationDays - 1)} Nights
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                    <Users size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Capacity</p>
                    <p className="text-sm font-bold text-[#13243b]">
                      Up to {selectedDeparture?.capacity ?? content?.defaultCapacity ?? pkg.maxCapacity} Travelers
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <h2 className="text-lg font-bold text-[#13243b] mb-3">Overview</h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  {content?.overview || pkg.description}
                </p>
              </div>

              {(content?.textEntries.filter((t) => t.kind === 'Highlight').length || pkg.highlights?.length) ? (
                <div className="mb-8">
                  <h2 className="text-lg font-bold text-[#13243b] mb-4 flex items-center gap-2">
                    <CheckCircle2 size={20} className="text-emerald-600" /> Highlights
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {(content?.textEntries.filter((t) => t.kind === 'Highlight').map((t) => t.title) || pkg.highlights)?.map(
                      (h, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 p-3.5 bg-slate-50 border border-slate-200/70 rounded-xl text-sm font-medium text-slate-700"
                        >
                          <span className="w-2 h-2 bg-blue-600 rounded-full shrink-0" />
                          {h}
                        </div>
                      )
                    )}
                  </div>
                </div>
              ) : null}

              {contentLoading && <p role="status" className="text-sm text-slate-500">Loading the selected departure itinerary…</p>}
              {contentError && <p role="alert" className="erp-error">{contentError}</p>}

              {!!catalog?.gallery.length && (
                <section className="mb-8">
                  <h2 className="text-lg font-bold text-[#13243b] mb-4">Gallery</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {catalog.gallery.map((image) => (
                      <img
                        key={image.id}
                        loading="lazy"
                        className="rounded-xl w-full aspect-[4/3] object-cover border border-slate-200/70"
                        src={mediaUrl(image.storageUrl)}
                        alt={content?.gallery.find((g) => g.imageId === image.id)?.altText || pkg.title}
                      />
                    ))}
                  </div>
                </section>
              )}

              {!!content?.itinerary.length && (
                <section className="mb-8">
                  <h2 className="text-lg font-bold text-[#13243b] mb-4">Itinerary</h2>
                  <div className="space-y-2.5">
                    {content.itinerary.map((day) => (
                      <details
                        key={day.day}
                        className="erp-card !mb-0 !p-4"
                        open={day.day === 1}
                      >
                        <summary className="text-sm font-semibold text-[#13243b]">
                          Day {day.day} · {day.title}
                        </summary>
                        <p className="whitespace-pre-wrap text-sm text-slate-600 mt-3 leading-relaxed">
                          {day.description}
                        </p>
                        <div className="mt-3 space-y-1 text-xs text-slate-500">
                          {day.accommodation && <p><strong className="text-slate-700">Stay:</strong> {day.accommodation}</p>}
                          {day.transport && <p><strong className="text-slate-700">Travel:</strong> {day.transport}</p>}
                          {day.meals && <p><strong className="text-slate-700">Meals:</strong> {day.meals}</p>}
                        </div>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {content && (content.accommodation || content.transport || content.meals) && (
                <section className="mb-8 grid sm:grid-cols-3 gap-3">
                  {(['accommodation', 'transport', 'meals'] as const).map(
                    (key) =>
                      content[key] && (
                        <div key={key} className="p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                          <h2 className="text-sm font-bold text-[#13243b] capitalize mb-1.5">{key}</h2>
                          <p className="whitespace-pre-wrap text-xs text-slate-600 leading-relaxed">
                            {content[key]}
                          </p>
                        </div>
                      )
                  )}
                </section>
              )}

              {(['Inclusion', 'Exclusion', 'Instruction', 'Requirement', 'Faq'] as const).map((kind) => {
                const entries =
                  content?.textEntries
                    .filter((t) => t.kind === kind)
                    .sort((a, b) => a.displayOrder - b.displayOrder) || [];
                return (
                  entries.length > 0 && (
                    <section key={kind} className="mb-8">
                      <h2 className="text-lg font-bold text-[#13243b] mb-3">
                        {
                          {
                            Inclusion: 'What’s included',
                            Exclusion: 'What’s excluded',
                            Instruction: 'Travel instructions',
                            Requirement: 'Before you travel',
                            Faq: 'FAQs',
                          }[kind]
                        }
                      </h2>
                      <div className="space-y-2">
                        {entries.map((entry, index) => (
                          <details key={index} className="erp-card !mb-0 !p-4" open={kind !== 'Faq'}>
                            <summary className="text-sm font-semibold text-[#13243b]">{entry.title}</summary>
                            <p className="whitespace-pre-wrap text-sm text-slate-600 mt-2.5 leading-relaxed">
                              {entry.body}
                            </p>
                          </details>
                        ))}
                      </div>
                    </section>
                  )
                );
              })}
            </div>

            {/* Reviews Section */}
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-[#13243b] flex items-center gap-2.5">
                  <MessageCircle size={22} className="text-blue-600" /> Traveler reviews
                </h2>
                <span className="text-xs font-semibold text-slate-500">
                  {pkg.reviews?.length || 0} {pkg.reviews?.length === 1 ? 'review' : 'reviews'}
                </span>
              </div>

              <form
                onSubmit={handlePostReview}
                className="bg-slate-50 p-5 rounded-xl border border-slate-200/80 mb-7 space-y-4"
              >
                <div className="flex flex-wrap gap-3 items-center justify-between">
                  <h3 className="text-sm font-bold text-[#13243b]">Share your experience</h3>
                  <div className="flex gap-1 items-center">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} stars`}
                        onClick={() => setRating(star)}
                        className="p-0.5 transition-transform active:scale-110 cursor-pointer"
                      >
                        <Star
                          size={20}
                          className={
                            star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder={user ? 'Write your review here…' : 'Sign in to leave a review'}
                  disabled={!user}
                  className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:ring-3 focus:ring-blue-500/15 focus:border-blue-600 min-h-[100px] transition-all disabled:bg-slate-100"
                />
                <button
                  type="submit"
                  disabled={!user || !reviewComment.trim()}
                  className="bg-[#2463eb] hover:bg-[#1d4ed8] disabled:bg-slate-300 text-white font-semibold py-2.5 px-5 rounded-xl text-sm transition-colors inline-flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                >
                  Post review <Send size={15} />
                </button>
              </form>

              <div className="space-y-4">
                {pkg.reviews && pkg.reviews.length > 0 ? (
                  pkg.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="flex gap-4 items-start p-4 rounded-xl border border-slate-100 bg-white"
                    >
                      <div className="w-10 h-10 bg-blue-50 text-blue-700 border border-blue-100 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                        {rev.userName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap justify-between items-center gap-2 mb-1.5">
                          <div>
                            <h4 className="font-semibold text-sm text-[#13243b]">{rev.userName}</h4>
                            <p className="text-xs text-slate-400">{rev.date || 'Just now'}</p>
                          </div>
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={13}
                                className={
                                  i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                                }
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="py-10 text-center text-sm text-slate-400">
                    No reviews yet. Be the first to share your thoughts.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Sticky Booking Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white border border-slate-200/80 shadow-sm p-6 sm:p-7 rounded-2xl sticky top-28">
              <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">
                Book this trip
              </p>
              <h2 className="text-lg font-bold text-[#13243b] mb-5">Plan your departure</h2>

              {(requiresDeparture || !!catalog?.departures.length) && (
                <label className="block mb-5 text-xs font-semibold text-slate-600">
                  Departure
                  <select
                    className="block mt-1.5 w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#13243b] font-medium focus:bg-white focus:border-blue-600 focus:ring-3 focus:ring-blue-500/15 outline-none"
                    value={departureId}
                    onChange={(e) => {
                      setDepartureId(e.target.value);
                      setContentLoading(!!e.target.value);
                      setContentError('');
                      if (!e.target.value) setVersion(catalog?.version || null);
                    }}
                  >
                    <option value="">
                      {requiresDeparture ? 'Choose an open departure' : 'Choose a date when booking'}
                    </option>
                    {catalog?.departures.map((d) => (
                      <option key={d.id} value={d.id} disabled={d.remaining < 1}>
                        {new Date(d.startsAt).toLocaleString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}{' '}
                        IST · {d.remaining} places
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {selectedDeparture && (
                <p className="mb-5 text-xs text-slate-600 bg-blue-50/70 border border-blue-100 rounded-xl p-3">
                  From <strong>{selectedDeparture.origin}</strong>. Booking closes{' '}
                  {new Date(selectedDeparture.bookingClosesAt).toLocaleString('en-IN', {
                    timeZone: 'Asia/Kolkata',
                  })}{' '}
                  IST.
                </p>
              )}

              <div className="py-5 border-y border-slate-100 mb-6">
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-medium text-slate-500">Standard rate</span>
                  <span className="text-3xl font-bold tracking-tight text-[#13243b]">
                    ₹
                    {(
                      selectedDeparture?.pricePerTraveler ??
                      content?.startingPrice ??
                      pkg.basePrice
                    ).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-xs text-slate-500 text-right mt-1">
                  per traveler · final charges in your quote
                </p>
                <div className="mt-4 flex items-start gap-2.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
                  <Calendar size={15} className="text-blue-600 shrink-0 mt-0.5" />
                  <span>Review payment and cancellation terms before paying.</span>
                </div>
              </div>

              {canBook ? (
                <Link
                  to={bookingUrl}
                  className="w-full bg-[#2463eb] hover:bg-[#1d4ed8] text-white font-semibold py-3.5 rounded-xl shadow-sm hover:shadow-md transition-all active:scale-[0.99] text-sm flex items-center justify-center"
                >
                  Reserve Experience
                </Link>
              ) : (
                <p className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 font-medium">
                  {catalog?.unavailableReason ||
                    contentError ||
                    (contentLoading
                      ? 'Loading departure details…'
                      : 'Choose an available departure to continue.')}
                </p>
              )}

              <p className="text-xs text-center text-slate-400 mt-4">
                Safe &amp; secure booking via YatraGenie
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PackageDetail;
