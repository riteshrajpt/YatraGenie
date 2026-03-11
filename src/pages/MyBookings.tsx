import React, { useState, useEffect } from 'react';
import { getMyBookings, getBookingById } from '../api/booking';
import type { Booking } from '../types';
import { 
  Calendar, 
  CheckCircle2, 
  ArrowRight, 
  Armchair, 
  CreditCard, 
  Download,
  Info,
  X,
  Car,
  Compass,
  Zap,
  Lock,
  MapPin
} from 'lucide-react';
import { Link } from 'react-router-dom';

const MyBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await getMyBookings();
      if (response.success) {
        setBookings(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch bookings', error);
    } finally {
      setLoading(false);
    }
  };

  const viewDetails = async (id: number) => {
    try {
      const res = await getBookingById(id);
      if (res.success) {
        setSelectedBooking(res.data);
      }
    } catch (error) {
      console.error('Detail fetch failed', error);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-white"><div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" /></div>;

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-4xl font-black text-slate-900 tracking-tight">Your Expeditions.</h1>
              <p className="text-slate-500 font-medium mt-2">Manage your active reservations and travel history.</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">
               <Info size={14} /> Global Sync: Active
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        {bookings.length === 0 ? (
          <div className="bg-white rounded-[3rem] p-20 text-center border border-slate-100 shadow-xl shadow-slate-200/50 max-w-2xl mx-auto">
            <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
              <Calendar size={40} className="text-slate-300" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-4">No Active Journeys</h3>
            <p className="text-slate-500 font-medium mb-10">Your travel log is currently empty. Ready to start your first adventure?</p>
            <Link to="/packages" className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-[2rem] font-black shadow-2xl shadow-blue-600/30 transition-all inline-flex items-center gap-3">
              Explore Fleet & Tours <ArrowRight size={20} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            {bookings.map((booking) => (
              <div key={booking.id} className="group bg-white border border-slate-100 rounded-[3rem] p-10 hover:shadow-2xl hover:shadow-blue-900/10 transition-all duration-500 hover:-translate-y-1 relative overflow-hidden flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10">
                {/* Status Accent */}
                <div className={`absolute top-0 left-0 w-3 h-full transition-all duration-500 group-hover:w-4 ${booking.status === 'Confirmed' ? 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]' : 'bg-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.3)]'}`} />
                
                <div className="flex items-center gap-8 pl-4">
                  <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center text-blue-600 shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-all duration-700">
                    {booking.entityType === 'Vehicle' ? <Car size={36} className="group-hover:rotate-12 transition-transform" /> : <Compass size={36} className="group-hover:animate-spin-slow transition-transform" />}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full border ${booking.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                        {booking.status}
                      </span>
                      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">Reservation Record #{booking.id}</span>
                    </div>
                    <h3 className="text-3xl font-black text-slate-900 tracking-tighter group-hover:text-blue-600 transition-colors">
                      {booking.entityType === 'Vehicle' ? 'Premium Fleet Booking' : 'Elite Tour Reservation'}
                    </h3>
                    <div className="flex items-center gap-4 pt-1">
                       <p className="text-xs font-black text-slate-400 flex items-center gap-2 uppercase tracking-widest">
                          <Calendar size={14} className="text-blue-500" /> 
                          {new Date(booking.travelDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                       </p>
                       <div className="w-1 h-1 bg-slate-200 rounded-full" />
                       <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Secured Node</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-12 bg-slate-50/80 backdrop-blur-sm p-8 rounded-[2.5rem] border border-slate-100 w-full lg:w-auto group-hover:bg-white transition-colors duration-500 group-hover:border-blue-100">
                  <div className="text-left md:text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2 leading-none">Capital Investment</p>
                    <p className="text-3xl font-black text-slate-900 tracking-tighter leading-none">₹{booking.totalAmount.toLocaleString()}</p>
                  </div>
                  <div className="h-12 w-[1px] bg-slate-200 hidden md:block" />
                  <div className="flex gap-4">
                     <button 
                      onClick={() => viewDetails(booking.id)}
                      className="bg-slate-900 hover:bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] px-8 py-4 rounded-2xl transition-all shadow-xl shadow-slate-200 flex items-center gap-3 active:scale-95"
                     >
                       Manifest <Zap size={14} className="fill-white" />
                     </button>
                     {booking.status === 'Pending' && (
                       <button className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black uppercase tracking-[0.2em] px-8 py-4 rounded-2xl transition-all shadow-xl shadow-blue-600/30 active:scale-95">Liquidate</button>
                     )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedBooking(null)} />
          
          <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in slide-in-from-bottom-10 duration-500">
            {/* Modal Header */}
            <div className="bg-slate-900 p-10 text-white flex justify-between items-center relative overflow-hidden">
               <div className="absolute -top-20 -right-20 w-60 h-60 bg-blue-600 rounded-full blur-[100px] opacity-20" />
               <div className="relative z-10">
                  <p className="text-blue-400 font-black text-[10px] uppercase tracking-[0.3em] mb-3">Manifest Summary</p>
                  <h2 className="text-3xl font-black tracking-tight">Booking Manifest #{selectedBooking.id}</h2>
               </div>
               <button onClick={() => setSelectedBooking(null)} className="relative z-10 p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-colors"><X size={24} /></button>
            </div>

            <div className="p-10 max-h-[70vh] overflow-y-auto">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  {/* Journey Data */}
                  <div className="space-y-10">
                     <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                           <Calendar size={14} className="text-blue-600" /> Temporal & Route Details
                        </label>
                        <div className="grid grid-cols-1 gap-4">
                           <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                              <p className="text-lg font-black text-slate-900">{new Date(selectedBooking.travelDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                              <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">Scheduled Departure</p>
                           </div>
                           {selectedBooking.fromLocation && (
                              <div className="bg-blue-50/50 p-6 rounded-[2rem] border border-blue-100">
                                 <p className="text-lg font-black text-slate-900 flex items-center gap-2">
                                    {selectedBooking.fromLocation} <ArrowRight size={14} className="text-blue-400" /> {selectedBooking.toLocation}
                                 </p>
                                 <p className="text-xs font-bold text-blue-400 mt-1 uppercase tracking-widest">Active Travel Route</p>
                              </div>
                           )}
                           {selectedBooking.boardingPoint && (
                              <div className="bg-emerald-50/50 p-6 rounded-[2rem] border border-emerald-100">
                                 <p className="text-lg font-black text-slate-900 flex items-center gap-2">
                                    <MapPin size={18} className="text-emerald-600" />
                                    {selectedBooking.boardingPoint}
                                 </p>
                                 <p className="text-xs font-bold text-emerald-600 mt-1 uppercase tracking-widest">Boarding Manifest</p>
                              </div>
                           )}
                        </div>
                     </div>

                     {/* SEAT SELECTION DISPLAY - HIGHLIGHTED */}
                     <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                           <Armchair size={14} className="text-blue-600" /> 
                           {(selectedBooking.seatNumbersJson && selectedBooking.seatNumbersJson !== '[]') ? 'Allocated Berth Matrix' : 'Allocation Details'}
                        </label>
                        <div className="bg-blue-50 p-8 rounded-[2rem] border border-blue-100">
                           <div className="flex flex-wrap gap-3">
                              {JSON.parse(selectedBooking.seatNumbersJson || '[]').map((seat: string) => (
                                 <div key={seat} className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-blue-200 flex flex-col items-center min-w-[80px]">
                                    <span className="text-xs font-black text-blue-600 leading-none mb-1">{seat}</span>
                                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">Secured</span>
                                 </div>
                              ))}
                              {(!selectedBooking.seatNumbersJson || selectedBooking.seatNumbersJson === '[]') && (
                                 <p className="text-sm font-bold text-blue-400 italic">
                                    {selectedBooking.entityType === 'Vehicle' ? 'Full Vehicle Allocation (Rental)' : 'No specific seats allocated.'}
                                 </p>
                              )}
                           </div>
                           <p className="text-[9px] text-blue-400 font-black uppercase tracking-widest mt-6 flex items-center gap-2">
                              <CheckCircle2 size={12} /> 
                              {(selectedBooking.seatNumbersJson && selectedBooking.seatNumbersJson !== '[]') ? 'Seats confirmed in global manifest' : 'Reservation confirmed in global manifest'}
                           </p>
                        </div>
                     </div>
                  </div>

                  {/* Financial Data */}
                  <div className="space-y-10">
                     <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                           <CreditCard size={14} className="text-blue-600" /> Commercial Matrix
                        </label>
                        <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 space-y-4">
                           <div className="flex justify-between text-sm font-bold text-slate-500">
                              <span>Base Allocation</span>
                              <span>₹{selectedBooking.basePrice?.toLocaleString()}</span>
                           </div>
                           <div className="flex justify-between text-sm font-bold text-slate-500">
                              <span>Security Deposit</span>
                              <span>₹{selectedBooking.securityDeposit?.toLocaleString()}</span>
                           </div>
                           <div className="flex justify-between text-sm font-bold text-slate-500">
                              <span>Statutory Tax</span>
                              <span>₹{selectedBooking.taxAmount?.toLocaleString()}</span>
                           </div>
                           <div className="pt-4 border-t border-slate-200 flex justify-between items-end">
                              <span className="text-lg font-black text-slate-900">Final Audit</span>
                              <span className="text-3xl font-black text-blue-600 tracking-tighter">₹{selectedBooking.totalAmount?.toLocaleString()}</span>
                           </div>
                        </div>
                     </div>

                     <div className="flex flex-col gap-3">
                        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-[2rem] shadow-xl shadow-blue-600/30 transition-all flex items-center justify-center gap-3">
                           <Download size={20} /> Download E-Ticket
                        </button>
                        <div className="flex items-center justify-center gap-2">
                           <Lock size={12} className="text-slate-300" />
                           <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">End-to-End Encrypted Manifest</span>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
