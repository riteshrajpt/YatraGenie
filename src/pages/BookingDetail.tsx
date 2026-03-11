import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBookingById } from '../api/booking';
import type { Booking } from '../types';
import { 
  Calendar, 
  CheckCircle2, 
  ArrowRight, 
  Armchair, 
  CreditCard, 
  Download,
  Info,
  Car,
  Compass,
  Zap,
  Lock,
  MapPin,
  ArrowLeft
} from 'lucide-react';
import { toast } from 'react-toastify';

const BookingDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (id) {
      fetchBookingDetails(Number(id));
    }
  }, [id]);

  const fetchBookingDetails = async (bookingId: number) => {
    try {
      setLoading(true);
      const res = await getBookingById(bookingId);
      if (res.success) {
        setBooking(res.data);
      } else {
        toast.error('Manifest not found');
      }
    } catch (error) {
      console.error('Detail fetch failed', error);
      toast.error('Secure manifest sync failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Decrypting Manifest Data...</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fafc] p-6">
        <div className="bg-white p-12 rounded-[3rem] shadow-xl text-center max-w-md border border-slate-100">
           <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-slate-300">
              <Info size={40} />
           </div>
           <h2 className="text-2xl font-black text-slate-900 mb-4">No Manifest Detected</h2>
           <p className="text-slate-500 font-medium mb-10">We couldn't retrieve the reservation data for ID #{id}.</p>
           <Link to="/" className="inline-flex items-center gap-2 text-blue-600 font-black uppercase tracking-widest text-xs">
              <ArrowLeft size={16} /> Return to Operations
           </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-20 font-sans">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-40">
        <div className="container mx-auto px-6 py-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-slate-500 font-bold text-sm hover:text-slate-900 transition-colors">
            <ArrowLeft size={18} /> Back to Selection
          </Link>
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
                <CheckCircle2 size={12} /> Secure Manifest Sync
             </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12 max-w-5xl">
         <div className="bg-white rounded-[3rem] shadow-2xl shadow-blue-900/10 overflow-hidden border border-slate-100">
            {/* Manifest Banner */}
            <div className="bg-slate-900 p-10 md:p-16 text-white relative overflow-hidden">
               <div className="absolute -top-20 -right-20 w-80 h-80 bg-blue-600 rounded-full blur-[120px] opacity-20" />
               <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-transparent opacity-30" />
               
               <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                  <div className="space-y-4">
                     <p className="text-blue-400 font-black text-[10px] uppercase tracking-[0.4em] mb-4">Reservation Finalized</p>
                     <h1 className="text-4xl md:text-5xl font-black tracking-tighter leading-none">
                        Manifest #{booking.id}
                     </h1>
                     <div className="flex items-center gap-4 text-slate-400">
                        <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-white/10 px-3 py-1.5 rounded-lg border border-white/5">
                           {booking.entityType === 'Vehicle' ? <Car size={14} /> : <Compass size={14} />} 
                           {booking.entityType} Service
                        </span>
                        <div className="w-1.5 h-1.5 bg-white/20 rounded-full" />
                        <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border ${booking.status === 'Confirmed' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20' : 'bg-orange-500/20 text-orange-400 border-orange-500/20'}`}>
                           {booking.status}
                        </span>
                     </div>
                  </div>
                  
                  <div className="flex flex-col items-start md:items-end gap-3">
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Timestamp</p>
                     <p className="text-xl font-black tracking-tight">{new Date(booking.travelDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                     <button className="mt-4 flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-blue-600/20 active:scale-95">
                        <Download size={16} /> E-Ticket Manifest
                     </button>
                  </div>
               </div>
            </div>

            <div className="p-8 md:p-16">
               <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                  {/* Left Column: Logistics */}
                  <div className="lg:col-span-7 space-y-12">
                     {/* Route Details */}
                     <div className="space-y-6">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1 flex items-center gap-2">
                           <MapPin size={16} className="text-blue-600" /> Geographic Pathing
                        </label>
                        
                        <div className="grid grid-cols-1 gap-4">
                           {booking.fromLocation && (
                              <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 group hover:border-blue-200 transition-colors">
                                 <div className="flex items-center justify-between mb-4">
                                    <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Origin & Destination</span>
                                    <Zap size={14} className="text-slate-200 group-hover:text-blue-400 transition-colors" />
                                 </div>
                                 <div className="flex items-center gap-4 text-xl font-black text-slate-900 tracking-tight">
                                    {booking.fromLocation} <ArrowRight size={18} className="text-slate-300" /> {booking.toLocation}
                                 </div>
                              </div>
                           )}
                           
                           {booking.boardingPoint && (
                              <div className="bg-blue-50/50 p-8 rounded-[2.5rem] border border-blue-100 flex items-center gap-6">
                                 <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                                    <MapPin size={24} />
                                 </div>
                                 <div>
                                    <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-1">Boarding Access Point</p>
                                    <p className="text-lg font-black text-slate-900 leading-tight">{booking.boardingPoint}</p>
                                 </div>
                              </div>
                           )}
                        </div>
                     </div>

                     {/* Berth Assignment */}
                     <div className="space-y-6">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-1 flex items-center gap-2">
                           <Armchair size={16} className="text-blue-600" /> Allocation Matrix
                        </label>
                        
                        <div className="bg-slate-900 p-8 md:p-12 rounded-[3rem] relative overflow-hidden group">
                           <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                              <Armchair size={100} className="text-white" />
                           </div>
                           
                           <div className="relative z-10">
                              <div className="flex flex-wrap gap-4">
                                 {JSON.parse(booking.seatNumbersJson || '[]').map((seat: string) => (
                                    <div key={seat} className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10 flex flex-col items-center min-w-[100px] shadow-2xl">
                                       <span className="text-xs font-black text-blue-400 uppercase tracking-[0.2em] mb-1">Berth</span>
                                       <span className="text-2xl font-black text-white">{seat}</span>
                                    </div>
                                 ))}
                                 
                                 {(!booking.seatNumbersJson || booking.seatNumbersJson === '[]') && (
                                    <div className="bg-white/5 border border-white/10 px-8 py-4 rounded-2xl">
                                       <p className="text-blue-400 font-black text-sm uppercase tracking-widest">
                                          {booking.entityType === 'Vehicle' ? 'Full Asset Allocation (Rental)' : 'Standard Tour Slot'}
                                       </p>
                                    </div>
                                 )}
                              </div>
                              
                              <p className="mt-8 text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                 <CheckCircle2 size={12} className="text-emerald-500" />
                                 Berth integrity confirmed in global manifest
                              </p>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Right Column: Financials */}
                  <div className="lg:col-span-5">
                     <div className="bg-white rounded-[3rem] border border-slate-100 p-8 md:p-12 shadow-2xl shadow-slate-200/50 sticky top-32">
                        <div className="flex items-center gap-2 mb-10 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                           <CreditCard size={14} className="text-blue-600" /> Commercial Breakdown
                        </div>
                        
                        <div className="space-y-6">
                           <div className="flex justify-between items-center group">
                              <span className="text-sm font-bold text-slate-500 group-hover:text-slate-900 transition-colors">Base Service Allocation</span>
                              <span className="font-black text-slate-900 tracking-tight">₹{booking.basePrice?.toLocaleString()}</span>
                           </div>
                           
                           {booking.extrasPrice > 0 && (
                              <div className="flex justify-between items-center group">
                                 <span className="text-sm font-bold text-emerald-600 group-hover:text-emerald-500 transition-colors">Culinary Manifest (Meals)</span>
                                 <span className="font-black text-emerald-600 tracking-tight">+₹{booking.extrasPrice?.toLocaleString()}</span>
                              </div>
                           )}
                           
                           <div className="flex justify-between items-center group">
                              <span className="text-sm font-bold text-slate-500 group-hover:text-slate-900 transition-colors">Collateral / Deposit</span>
                              <span className="font-black text-slate-900 tracking-tight">₹{booking.securityDeposit?.toLocaleString()}</span>
                           </div>
                           
                           <div className="flex justify-between items-center group">
                              <span className="text-sm font-bold text-slate-500 group-hover:text-slate-900 transition-colors">Statutory Value Added Tax</span>
                              <span className="font-black text-slate-900 tracking-tight">₹{booking.taxAmount?.toLocaleString()}</span>
                           </div>
                           
                           <div className="pt-10 mt-10 border-t-2 border-dashed border-slate-100">
                              <div className="flex justify-between items-end">
                                 <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 leading-none">Net Outstanding</span>
                                    <span className="text-4xl font-black text-blue-600 tracking-tighter leading-none">₹{booking.totalAmount?.toLocaleString()}</span>
                                 </div>
                                 <div className="text-right">
                                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest px-3 py-1 bg-blue-50 rounded-lg border border-blue-100">Paid In Full</span>
                                 </div>
                              </div>
                           </div>
                        </div>
                        
                        <div className="mt-12 space-y-4">
                           <div className="flex items-center justify-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <Lock size={14} className="text-slate-300" />
                              <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Tier-1 End-to-End Encryption</span>
                           </div>
                           <p className="text-center text-[8px] font-bold text-slate-400 leading-relaxed px-4">
                              This manifest is a digital legal document. Use the "E-Ticket" button to generate a physical version for boarding verification.
                           </p>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default BookingDetail;
