import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPackageById, getVehicles } from '../api/inventory';
import { createBooking } from '../api/booking';
import type { TravelPackage, Vehicle, Booking } from '../types';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { toast } from 'react-toastify';
import { 
  ShieldCheck, 
  ArrowLeft, 
  Lock, 
  ChevronRight,
  Armchair,
  Car
} from 'lucide-react';

const BookingPage: React.FC = () => {
  const { type, id } = useParams<{ type: string, id: string }>();
  const navigate = useNavigate();
  const { user, token } = useSelector((state: RootState) => state.auth);
  
  const [entity, setEntity] = useState<TravelPackage | Vehicle | null>(null);
  const [loading, setLoading] = useState(true);
  const [travelDate, setTravelDate] = useState('');
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [processing, setProcessing] = useState(false);

  // Enhanced Bus Layout Configuration (2+1 Sleeper/Seater)
  const busLayout = {
    lower: {
      left: [['L1', 'L2'], ['L4', 'L5'], ['L7', 'L8'], ['L10', 'L11'], ['L13', 'L14']],
      right: [['L3'], ['L6'], ['L9'], ['L12'], ['L15']]
    },
    upper: {
      left: [['U1', 'U2'], ['U4', 'U5'], ['U7', 'U8'], ['U10', 'U11'], ['U13', 'U14']],
      right: [['U3'], ['U6'], ['U9'], ['U12'], ['U15']]
    }
  };

  const [activeDeck, setActiveDeck] = useState<'lower' | 'upper'>('lower');

  const isBus = type === 'package' || (entity as Vehicle)?.category?.name?.toLowerCase().includes('bus');

  useEffect(() => {
    const activeToken = token || window.yatraToken || localStorage.getItem('yatra_token');
    if (!activeToken) {
      toast.warn('Please login to continue booking');
      navigate('/login');
      return;
    }
    fetchEntity();
  }, [token, type, id]);

  const fetchEntity = async () => {
    try {
      setLoading(true);
      if (type === 'package') {
        const res = await getPackageById(Number(id));
        if (res.success) setEntity(res.data);
      } else {
        const res = await getVehicles();
        if (res.success) {
          const vehicle = res.data.find(v => v.id === Number(id));
          if (vehicle) setEntity(vehicle);
        }
      }
    } catch (err) {
      toast.error('Failed to load details');
    } finally {
      setLoading(false);
    }
  };

  const toggleSeat = (seatId: string) => {
    setSelectedSeats(prev => 
      prev.includes(seatId) ? prev.filter(s => s !== seatId) : [...prev, seatId]
    );
  };

  const calculateFinancials = () => {
    const unitPrice = type === 'package' 
      ? (entity as TravelPackage)?.basePrice || 0 
      : (entity as Vehicle)?.category?.baseRatePerDay || 0;
    
    const seatCount = isBus ? (selectedSeats.length || 1) : 1;
    const basePrice = unitPrice * seatCount;
    
    const securityDeposit = type === 'package' ? 0 : (entity as Vehicle)?.category?.securityDeposit || 0;
    const taxAmount = basePrice * 0.18; // 18% GST
    const totalAmount = basePrice + taxAmount + securityDeposit;

    return { basePrice, securityDeposit, taxAmount, totalAmount, seatCount };
  };

  const handleBooking = async () => {
    if (!travelDate) {
      toast.warn('Please select a travel date');
      return;
    }
    if (isBus && selectedSeats.length === 0) {
      toast.warn('Please select at least one seat');
      return;
    }

    const { basePrice, securityDeposit, taxAmount, totalAmount } = calculateFinancials();

    const bookingPayload: Booking = {
      id: 0,
      userId: user?.id || user?.email || "guest_user", 
      entityType: type === 'package' ? 'Package' : 'Vehicle',
      entityId: Number(id),
      basePrice: Number(basePrice),
      extrasPrice: 0,
      securityDeposit: Number(securityDeposit),
      taxAmount: Number(taxAmount),
      totalAmount: Number(totalAmount),
      paidAmount: 0,
      status: 'Pending',
      travelDate: new Date(travelDate).toISOString(),
      seatNumbersJson: JSON.stringify(selectedSeats),
      razorpayOrderId: "", 
      mealPlanId: 0
    };

    try {
      setProcessing(true);
      const res = await createBooking(bookingPayload);
      if (res.success) {
        toast.success('Booking Successful!');
        navigate('/my-bookings');
      }
    } catch (err) {
      toast.error('Server rejected the booking changes.');
    } finally {
      setProcessing(false);
    }
  };

  const { basePrice, securityDeposit, taxAmount, totalAmount, seatCount } = calculateFinancials();
  const unitPrice = type === 'package' 
    ? (entity as TravelPackage)?.basePrice || 0 
    : (entity as Vehicle)?.category?.baseRatePerDay || 0;

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4" />
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Syncing Secure Manifest...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-20 text-slate-900 font-sans">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="container mx-auto px-6 py-8 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 font-bold text-sm hover:text-slate-900 transition-colors">
            <ArrowLeft size={18} /> Back to selection
          </button>
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                <ShieldCheck size={12} /> Secure Protocol
             </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left: Configuration Side */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white rounded-[3rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-10">
              <h2 className="text-3xl font-black tracking-tight mb-10 flex items-center gap-3">
                {isBus ? <Armchair size={32} className="text-blue-600" /> : <Car size={32} className="text-blue-600" />}
                {isBus ? 'Reserve Your Spot' : 'Vehicle Rental'}
              </h2>
              
              <div className="space-y-12">
                {/* Travel Date */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Departure Schedule</label>
                  <input 
                    type="date" 
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-3xl px-8 py-5 font-black outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all cursor-pointer"
                  />
                </div>

                {/* Seat Map */}
                {isBus && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-4">
                         <button 
                          onClick={() => setActiveDeck('lower')}
                          className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeDeck === 'lower' ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}
                         >
                           Lower Deck
                         </button>
                         <button 
                          onClick={() => setActiveDeck('upper')}
                          className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeDeck === 'upper' ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}
                         >
                           Upper Deck
                         </button>
                      </div>
                      <div className="flex gap-4">
                         <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-white border border-slate-200 rounded-sm" /> <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Available</span></div>
                         <div className="flex items-center gap-1.5"><div className="w-3 h-3 bg-blue-600 rounded-sm" /> <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Selected</span></div>
                      </div>
                    </div>

                    <div className="bg-slate-100 rounded-[3rem] p-4 border border-slate-200">
                      {/* Bus Frame */}
                      <div className="bg-white rounded-[2.5rem] border-4 border-slate-200 relative overflow-hidden pb-8">
                         {/* Driver Section */}
                         <div className="h-24 border-b-4 border-slate-200 flex items-center justify-between px-10 bg-slate-50">
                            <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center">
                               <Car size={24} className="text-slate-400" />
                            </div>
                            <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Front / Entrance</div>
                            <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-xs">
                               DRV
                            </div>
                         </div>

                         {/* Seats Layout */}
                         <div className="p-8 flex gap-8">
                            {/* Left Column (2 seats) */}
                            <div className="flex-1 space-y-4">
                               {busLayout[activeDeck].left.map((row, idx) => (
                                 <div key={idx} className="flex gap-3">
                                    {row.map(seatId => (
                                      <button
                                        key={seatId}
                                        onClick={() => toggleSeat(seatId)}
                                        className={`flex-1 h-20 rounded-xl border-2 font-black text-sm transition-all flex flex-col items-center justify-center gap-1 ${selectedSeats.includes(seatId) ? 'bg-blue-600 border-blue-700 text-white shadow-lg shadow-blue-600/30' : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-blue-300 hover:bg-white'}`}
                                      >
                                         <span className="opacity-40 text-[8px]">{activeDeck.toUpperCase()}</span>
                                         {seatId}
                                         <span className={`text-[9px] font-black ${selectedSeats.includes(seatId) ? 'text-blue-100' : 'text-emerald-600'}`}>₹{unitPrice}</span>
                                      </button>
                                    ))}
                                 </div>
                               ))}
                            </div>

                            {/* Aisle */}
                            <div className="w-12 flex flex-col items-center justify-center">
                               <div className="h-full w-px bg-slate-100 border-l border-dashed border-slate-200" />
                               <span className="absolute text-[8px] font-black text-slate-300 uppercase tracking-[0.5em] rotate-90 whitespace-nowrap">Passenger Aisle Way</span>
                            </div>

                            {/* Right Column (1 seat) */}
                            <div className="w-1/3 space-y-4">
                               {busLayout[activeDeck].right.map((row, idx) => (
                                 <div key={idx} className="flex">
                                    {row.map(seatId => (
                                      <button
                                        key={seatId}
                                        onClick={() => toggleSeat(seatId)}
                                        className={`flex-1 h-20 rounded-xl border-2 font-black text-sm transition-all flex flex-col items-center justify-center gap-1 ${selectedSeats.includes(seatId) ? 'bg-blue-600 border-blue-700 text-white shadow-lg shadow-blue-600/30' : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-blue-300 hover:bg-white'}`}
                                      >
                                         <span className="opacity-40 text-[8px]">{activeDeck.toUpperCase()}</span>
                                         {seatId}
                                         <span className={`text-[9px] font-black ${selectedSeats.includes(seatId) ? 'text-blue-100' : 'text-emerald-600'}`}>₹{unitPrice}</span>
                                      </button>
                                    ))}
                                 </div>
                               ))}
                            </div>
                         </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Commercial Side */}
          <div className="lg:col-span-5 sticky top-24">
            <div className="bg-white rounded-[3rem] shadow-2xl shadow-blue-900/10 border border-slate-100 overflow-hidden">
              <div className="p-10 border-b border-slate-50 bg-slate-900 text-white">
                <p className="text-blue-400 font-black text-[10px] uppercase tracking-[0.3em] mb-4">Invoice Summary</p>
                <h3 className="text-3xl font-black tracking-tight leading-tight">
                  {type === 'package' ? (entity as TravelPackage)?.title : (entity as Vehicle)?.modelName}
                </h3>
                <div className="mt-6 flex flex-wrap gap-2">
                   {isBus ? (
                     <>
                        {selectedSeats.map(s => (
                          <span key={s} className="px-3 py-1 bg-white/10 rounded-lg text-[10px] font-black tracking-widest border border-white/10 uppercase">{s}</span>
                        ))}
                        {selectedSeats.length === 0 && <span className="text-xs font-bold text-slate-500 italic">No seats selected</span>}
                     </>
                   ) : (
                     <span className="px-3 py-1 bg-white/10 rounded-lg text-[10px] font-black tracking-widest border border-white/10 uppercase">Full Vehicle Rental</span>
                   )}
                </div>
              </div>

              <div className="p-10 space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-500">{isBus ? 'Unit Fare' : 'Daily Base Rate'} × {seatCount}</span>
                  <span className="font-black text-slate-900 tracking-tight">₹{basePrice.toLocaleString()}</span>
                </div>
                {securityDeposit > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-slate-500">Refundable Collateral</span>
                    <span className="font-black text-slate-900 tracking-tight">₹{securityDeposit.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-500">Statutory Tax (18%)</span>
                  <span className="font-black text-slate-900 tracking-tight">₹{taxAmount.toLocaleString()}</span>
                </div>
                
                <div className="pt-8 border-t-2 border-dashed border-slate-100 flex justify-between items-end">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Total Outstanding</span>
                    <span className="text-4xl font-black text-blue-600 tracking-tighter leading-none">₹{totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2 block">Inclusive of GST</span>
                  </div>
                </div>

                <button 
                  onClick={handleBooking}
                  disabled={processing || (isBus && selectedSeats.length === 0)}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-black py-6 rounded-[2rem] shadow-2xl shadow-blue-600/30 transition-all flex items-center justify-center gap-3 text-xl mt-8 active:scale-95 group"
                >
                  {processing ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Confirm Reservation <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" /></>
                  )}
                </button>

                <div className="pt-8 flex items-center justify-center gap-3">
                   <Lock size={14} className="text-slate-300" />
                   <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Tier-1 End-to-End Encryption</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default BookingPage;
