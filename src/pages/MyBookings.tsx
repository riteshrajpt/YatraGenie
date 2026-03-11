import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Zap, 
  Info,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { toast } from 'react-toastify';

const MyBookings: React.FC = () => {
  const [bookingId, setBookingId] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId.trim()) {
      toast.warn('Please enter a valid manifest ID');
      return;
    }
    navigate(`/booking-detail/${bookingId.trim()}`);
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-20 font-sans">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="container mx-auto px-6 py-12 md:py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100 mb-8">
             <ShieldCheck size={14} /> Secure Manifest Tracking
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter mb-6">Track Your Expedition.</h1>
          <p className="text-slate-500 font-medium text-lg md:text-xl max-w-2xl mx-auto">
            Access your secure travel manifest by entering your unique booking reference ID.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 -mt-10">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-[3rem] p-10 md:p-16 shadow-2xl shadow-blue-900/10 border border-slate-100 relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
               <Search size={120} className="text-slate-900" />
            </div>

            <form onSubmit={handleSearch} className="relative z-10 space-y-10">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] ml-2 flex items-center gap-2">
                   <Info size={14} className="text-blue-600" /> Manifest Reference ID
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-8 flex items-center pointer-events-none">
                    <Search className="h-6 w-6 text-slate-300 group-focus-within:text-blue-600 transition-colors" />
                  </div>
                  <input
                    type="text"
                    value={bookingId}
                    onChange={(e) => setBookingId(e.target.value)}
                    placeholder="Enter ID (e.g. 33)"
                    className="block w-full bg-slate-50 border border-slate-100 rounded-[2rem] pl-20 pr-8 py-8 text-xl font-black placeholder-slate-300 focus:outline-none focus:ring-4 focus:ring-blue-600/10 focus:border-blue-600 focus:bg-white transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-blue-600 text-white font-black py-8 rounded-[2rem] shadow-2xl shadow-slate-900/20 transition-all flex items-center justify-center gap-4 text-xl group active:scale-95"
              >
                Sync Manifest <Zap size={24} className="fill-white group-hover:scale-110 transition-transform" />
              </button>
            </form>

            <div className="mt-12 pt-12 border-t border-slate-50 flex flex-col md:flex-row items-center justify-between gap-6">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                     <Info size={20} />
                  </div>
                  <div className="text-left">
                     <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest leading-none mb-1">Need Assistance?</p>
                     <p className="text-xs font-bold text-slate-400 leading-none">Manifest IDs are provided in your confirmation email.</p>
                  </div>
               </div>
               <Link to="/packages" className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase tracking-widest hover:translate-x-1 transition-transform">
                  New Reservation <ArrowRight size={14} />
               </Link>
            </div>
          </div>

          <div className="mt-12 text-center">
             <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.4em]">Global Operations Network v1.0.1</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Simple link helper to avoid import issues if not explicitly imported
const Link = ({ to, children, className }: { to: string, children: React.ReactNode, className?: string }) => {
  const navigate = useNavigate();
  return (
    <a 
      href={to} 
      onClick={(e) => { e.preventDefault(); navigate(to); }} 
      className={className}
    >
      {children}
    </a>
  );
};

export default MyBookings;
