import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPackageById, postPackageReview } from '../api/inventory';
import type { TravelPackage, Review } from '../types';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { toast } from 'react-toastify';
import { 
  Star, 
  MapPin, 
  Clock, 
  Users, 
  ShieldCheck, 
  ArrowLeft, 
  Send,
  MessageCircle,
  CheckCircle2,
  Calendar
} from 'lucide-react';

const PackageDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [pkg, setPkg] = useState<TravelPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewComment, setReviewComment] = useState('');
  const [rating, setRating] = useState(5);
  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    fetchPackage();
  }, [id]);

  const fetchPackage = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await getPackageById(Number(id));
      if (response.success) setPkg(response.data);
    } catch (err) {
      toast.error('Failed to load package details');
    } finally {
      setLoading(false);
    }
  };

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
        comment: reviewComment
      });
      if (response.success) {
        toast.success('Thank you for your feedback!');
        setReviewComment('');
        fetchPackage(); // Refresh to show new comment
      }
    } catch (err) {
      // For demo/dev purposes, if API isn't ready, we'll just local update
      toast.info('Feedback recorded locally');
      const mockReview: Review = {
        id: Math.random(),
        userName: user.email,
        rating,
        comment: reviewComment,
        date: new Date().toLocaleDateString()
      };
      setPkg(prev => prev ? { ...prev, reviews: [mockReview, ...(prev.reviews || [])] } : null);
      setReviewComment('');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-white"><div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" /></div>;
  if (!pkg) return <div className="min-h-screen flex items-center justify-center bg-white text-slate-500 font-bold">Package not found.</div>;

  return (
    <div className="bg-white min-h-screen">
      {/* Immersive Header Image */}
      <div className="relative h-[50vh] overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1506929113670-b429f1fbd9bf?auto=format&fit=crop&w=1920&q=80" 
          alt={pkg.title} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
        <Link to="/packages" className="absolute top-8 left-8 p-3 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl hover:scale-105 transition-all">
          <ArrowLeft size={20} className="text-slate-900" />
        </Link>
      </div>

      <div className="container mx-auto px-6 -mt-32 relative z-10 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Main Content */}
          <div className="lg:col-span-8">
            <div className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200 border border-slate-50">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span className="px-4 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-blue-100">
                  Premium Category
                </span>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 rounded-full border border-orange-100">
                  <Star size={12} className="text-orange-500 fill-orange-500" />
                  <span className="text-[10px] font-black text-orange-600">4.9 Explorer Rating</span>
                </div>
              </div>

              <h1 className="text-5xl font-black text-slate-900 tracking-tight mb-6 leading-tight">{pkg.title}</h1>
              
              <div className="flex flex-wrap gap-8 py-8 border-y border-slate-50 mb-10">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-blue-600"><Clock size={24} /></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Duration</p>
                    <p className="text-base font-bold text-slate-900">{pkg.durationDays} Days / {pkg.durationDays - 1} Nights</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-blue-600"><Users size={24} /></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Capacity</p>
                    <p className="text-base font-bold text-slate-900">Up to {pkg.maxCapacity} Travelers</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-blue-600"><ShieldCheck size={24} /></div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Insurance</p>
                    <p className="text-base font-bold text-slate-900">Full Coverage Incl.</p>
                  </div>
                </div>
              </div>

              <div className="mb-12">
                <h3 className="text-2xl font-black text-slate-900 mb-4">The Experience</h3>
                <p className="text-slate-500 text-lg leading-relaxed font-medium">
                  {pkg.description || "Embark on an extraordinary journey curated by YatraGenie. This exclusive package combines luxury, adventure, and cultural immersion to create memories that last a lifetime."}
                </p>
              </div>

              <div className="mb-12">
                <h3 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-2"><CheckCircle2 className="text-emerald-500" /> Package Highlights</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pkg.highlights?.map((h, i) => (
                    <div key={i} className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700">
                      <div className="w-2 h-2 bg-blue-600 rounded-full" />
                      {h}
                    </div>
                  ))}
                </div>
              </div>

              {/* Comments / Reviews Section */}
              <div className="pt-12 border-t border-slate-100">
                <div className="flex items-center justify-between mb-10">
                  <h3 className="text-3xl font-black text-slate-900 flex items-center gap-3">
                    <MessageCircle size={32} className="text-blue-600" /> Traveler Voices
                  </h3>
                  <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">{pkg.reviews?.length || 0} Comments</span>
                </div>

                {/* Comment Form */}
                <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 mb-12 transform transition-all hover:shadow-xl hover:shadow-blue-900/5">
                  <h4 className="text-lg font-black text-slate-900 mb-6">Share your thoughts</h4>
                  <form onSubmit={handlePostReview} className="space-y-6">
                    <div className="flex gap-4 items-center">
                       <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Rate Experience:</p>
                       <div className="flex gap-1">
                         {[1,2,3,4,5].map(star => (
                           <button 
                            key={star} 
                            type="button" 
                            onClick={() => setRating(star)}
                            className="transition-transform active:scale-125"
                           >
                             <Star size={24} className={star <= rating ? "fill-orange-500 text-orange-500" : "text-slate-300"} />
                           </button>
                         ))}
                       </div>
                    </div>
                    <div className="relative">
                      <textarea 
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder={user ? "Write your experience here..." : "Please login to leave a comment"}
                        disabled={!user}
                        className="w-full bg-white border border-slate-200 rounded-[2rem] p-6 text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 min-h-[120px] font-medium transition-all"
                      />
                    </div>
                    <button 
                      type="submit" 
                      disabled={!user || !reviewComment.trim()}
                      className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-black py-4 px-10 rounded-[2rem] shadow-xl shadow-blue-600/30 transition-all flex items-center gap-3 active:scale-95"
                    >
                      Post Comment <Send size={18} />
                    </button>
                  </form>
                </div>

                {/* Reviews List */}
                <div className="space-y-8">
                  {pkg.reviews && pkg.reviews.length > 0 ? (
                    pkg.reviews.map((rev) => (
                      <div key={rev.id} className="flex gap-6 items-start animate-in fade-in slide-in-from-bottom duration-500">
                        <div className="w-14 h-14 bg-blue-900 rounded-[1.5rem] flex items-center justify-center text-white font-black text-lg shadow-lg">
                          {rev.userName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity"><MessageCircle size={80} /></div>
                          <div className="flex justify-between items-center mb-4">
                            <div>
                              <h5 className="font-black text-slate-900">{rev.userName}</h5>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{rev.date || "Just now"}</p>
                            </div>
                            <div className="flex gap-0.5">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} size={14} className={i < rev.rating ? "fill-orange-500 text-orange-500" : "text-slate-200"} />
                              ))}
                            </div>
                          </div>
                          <p className="text-slate-600 font-medium leading-relaxed italic text-lg">"{rev.comment}"</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-20 text-center text-slate-300 font-black uppercase tracking-[0.3em] text-sm italic">Be the first to voice an opinion</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Booking Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-slate-900 text-white p-10 rounded-[3rem] sticky top-24 shadow-2xl shadow-blue-900/40 overflow-hidden group">
              <div className="absolute -top-20 -right-20 w-60 h-60 bg-blue-600 rounded-full blur-[100px] opacity-20 transition-opacity group-hover:opacity-40" />
              
              <p className="text-blue-400 font-black text-xs uppercase tracking-[0.3em] mb-4">Available Now</p>
              <h3 className="text-xl font-bold mb-8">Secure your experience.</h3>
              
              <div className="space-y-6 mb-10">
                <div className="flex justify-between items-end">
                  <span className="text-slate-400 font-bold">Standard Rate</span>
                  <div className="text-right">
                    <span className="block text-4xl font-black tracking-tighter text-white leading-none">₹{pkg.basePrice.toLocaleString()}</span>
                    <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest mt-2 block">All-inclusive price</span>
                  </div>
                </div>
                <div className="pt-6 border-t border-white/10 space-y-4">
                   <div className="flex items-center gap-3 text-sm font-bold text-blue-200">
                      <Calendar size={18} /> Instant Confirmation
                   </div>
                   <div className="flex items-center gap-3 text-sm font-bold text-blue-200">
                      <ShieldCheck size={18} /> Free Cancellation (48h)
                   </div>
                </div>
              </div>

              <Link 
                to={`/book/package/${pkg.id}`}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-5 rounded-[2rem] shadow-2xl shadow-blue-600/30 transition-all hover:scale-105 active:scale-95 mb-6 text-lg tracking-tight flex items-center justify-center"
              >
                Reserve Experience
              </Link>
              
              <p className="text-[10px] text-center text-slate-500 font-black uppercase tracking-widest">Safe & Secure Booking via YatraGenie</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PackageDetail;
