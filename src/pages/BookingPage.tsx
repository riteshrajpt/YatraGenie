import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPackageById, getVehicles, getRoutePrices } from '../api/inventory';
import { createBooking } from '../api/booking';
import { getMealPlans } from '../api/masterData';
import type { TravelPackage, Vehicle, Booking, RoutePrice, MealPlan } from '../types';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { toast } from 'react-toastify';
import { 
  ShieldCheck, 
  ArrowLeft, 
  Lock, 
  ChevronRight,
  Armchair,
  Car,
  MapPin,
  Map,
  Utensils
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
  
  const [availableRoutes, setAvailableRoutes] = useState<RoutePrice[]>([]);
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [simulatedDistance, setSimulatedDistance] = useState<number | null>(null);
  const [calculatingDistance, setCalculatingDistance] = useState(false);
  
  const [boardingPoints, setBoardingPoints] = useState<string[]>([]);
  const [selectedBoardingPoint, setSelectedBoardingPoint] = useState('');
  
  const [dynamicHourlyRate, setDynamicHourlyRate] = useState<number>(250);

  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [selectedMealPlanId, setSelectedMealPlanId] = useState<number>(0);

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

    // Load dynamic boarding points
    const savedPoints = localStorage.getItem('yatra_boarding_points');
    if (savedPoints) {
      setBoardingPoints(JSON.parse(savedPoints));
    } else {
      const defaults = [
        "Noida Sector 62 (Electronic City Metro)",
        "Noida Sector 18 (Atta Market)",
        "Noida City Center Metro",
        "Advant Navis (Sector 142)",
        "Botanical Garden Metro",
        "Pari Chowk (Greater Noida)"
      ];
      setBoardingPoints(defaults);
    }

    // Load dynamic hourly rate
    const savedRate = localStorage.getItem('yatra_car_hourly_rate');
    if (savedRate) {
      setDynamicHourlyRate(Number(savedRate));
    }
  }, [token, type, id]);


  const fetchEntity = async () => {
    try {
      setLoading(true);
      const [mealRes] = await Promise.all([getMealPlans()]);
      if (mealRes.success) {
        setMealPlans(mealRes.data);
        if (mealRes.data.length > 0) {
          // Default to no meal plan (id 0) or first one if preferred. 
          // Keeping 0 as default to make it optional.
        }
      }

      if (type === 'package') {
        const res = await getPackageById(Number(id));
        if (res.success) setEntity(res.data);
      } else {
        const [vRes, rRes] = await Promise.all([getVehicles(), getRoutePrices()]);
        
        if (vRes.success) {
          const vehicle = vRes.data.find(v => v.id === Number(id));
          if (vehicle) {
            setEntity(vehicle);
            
            // Filter routes for this vehicle category
            if (rRes.success) {
              const filtered = rRes.data.filter(r => r.vehicleCategoryId === vehicle.categoryId);
              setAvailableRoutes(filtered);
            }
          }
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

  const triggerDistanceCalculation = async () => {
    if (!fromLocation || !toLocation) {
      toast.warn('Please specify both points for distance mapping');
      return;
    }
    
    try {
      setCalculatingDistance(true);
      // Simulate Map Matrix Sync
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Random simulated distance between 10km and 500km
      const distance = Math.floor(Math.random() * 490) + 10;
      setSimulatedDistance(distance);
      toast.success(`Route Mapped: ${distance} KM detected`);
    } catch (err) {
      toast.error('Distance matrix sync failed');
    } finally {
      setCalculatingDistance(false);
    }
  };

  const calculateFinancials = () => {
    let unitPrice = 0;
    
    if (type === 'package') {
      unitPrice = (entity as TravelPackage)?.basePrice || 0;
    } else {
      // Check if manual route matches any predefined pricing
      const matchingRoute = availableRoutes.find(r => 
        r.fromLocation.toLowerCase() === fromLocation.toLowerCase() && 
        r.toLocation.toLowerCase() === toLocation.toLowerCase()
      );
      
      if (matchingRoute) {
        unitPrice = matchingRoute.price;
      } else {
        // Use admin-defined dynamic rate from Boarding Points management
        // Fallback to category rate if dynamic rate is invalid
        const baseRate = dynamicHourlyRate > 0 ? dynamicHourlyRate : ((entity as Vehicle)?.category?.baseRatePerKm || 12);
        unitPrice = simulatedDistance ? (baseRate * simulatedDistance) : ((entity as Vehicle)?.category?.baseRatePerDay || 0);
      }
    }
    
    const seatCount = isBus ? (selectedSeats.length || 1) : 1;
    const basePrice = unitPrice * seatCount;

    // Meal Plan Calculation
    let extrasPrice = 0;
    if (selectedMealPlanId > 0) {
      const selectedMeal = mealPlans.find(m => m.id === selectedMealPlanId);
      if (selectedMeal) {
        extrasPrice = selectedMeal.pricePerPerson * seatCount;
      }
    }
    
    const securityDeposit = type === 'package' ? 0 : (entity as Vehicle)?.category?.securityDeposit || 0;
    const taxAmount = (basePrice + extrasPrice) * 0.18; // 18% GST on both base and meals
    const totalAmount = basePrice + extrasPrice + taxAmount + securityDeposit;

    return { basePrice, extrasPrice, securityDeposit, taxAmount, totalAmount, seatCount, unitPrice };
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
    
    if (isBus && !selectedBoardingPoint) {
      toast.warn('Please select a boarding point');
      return;
    }

    if (!isBus && type !== 'package') {
      if (!fromLocation || !toLocation) {
        toast.warn('Please specify pickup and destination');
        return;
      }
      if (!simulatedDistance) {
        toast.warn('Please calculate estimated fare first');
        return;
      }
    }

    const { basePrice, extrasPrice, securityDeposit, taxAmount, totalAmount } = calculateFinancials();

    const bookingPayload: Booking = {
      id: 0,
      userId: user?.id || user?.email || "guest_user", 
      entityType: type === 'package' ? 'Package' : 'Vehicle',
      entityId: Number(id),
      basePrice: Number(basePrice),
      extrasPrice: Number(extrasPrice),
      securityDeposit: Number(securityDeposit),
      taxAmount: Number(taxAmount),
      totalAmount: Number(totalAmount),
      paidAmount: 0,
      status: 'Pending',
      travelDate: new Date(travelDate).toISOString(),
      seatNumbersJson: JSON.stringify(selectedSeats),
      razorpayOrderId: "", 
      mealPlanId: selectedMealPlanId > 0 ? selectedMealPlanId : undefined,
      fromLocation: fromLocation,
      toLocation: toLocation,
      boardingPoint: selectedBoardingPoint,
      distance: simulatedDistance || 0
    };

    try {
      setProcessing(true);
      const res = await createBooking(bookingPayload);
      if (res.success) {
        toast.success('Booking Successful!');
        navigate(`/booking-detail/${res.data.id}`);
      }
    } catch (err) {
      toast.error('Server rejected the booking changes.');
    } finally {
      setProcessing(false);
    }
  };

  const { basePrice, extrasPrice, securityDeposit, taxAmount, totalAmount, seatCount, unitPrice } = calculateFinancials();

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
      {/* Header - Responsive */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-40">
        <div className="container mx-auto px-4 md:px-6 py-4 md:py-8 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 font-bold text-xs md:text-sm hover:text-slate-900 transition-colors">
            <ArrowLeft size={18} /> <span className="hidden sm:inline">Back to selection</span><span className="sm:hidden">Back</span>
          </button>
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-1.5 text-[8px] md:text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-50 px-2 md:px-3 py-1 rounded-full border border-emerald-100">
                <ShieldCheck size={12} /> <span className="hidden sm:inline">Secure Protocol</span><span className="sm:hidden">Secure</span>
             </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-start">
          
          {/* Left: Configuration Side - Reordered for Mobile */}
          <div className="lg:col-span-7 space-y-6 md:space-y-8 order-2 lg:order-1">
            <div className="bg-white rounded-[2rem] md:rounded-[3rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-6 md:p-10">
              <h2 className="text-2xl md:text-3xl font-black tracking-tight mb-8 md:mb-10 flex items-center gap-3">
                {isBus ? <Armchair size={28} className="text-blue-600 shrink-0" /> : <Car size={28} className="text-blue-600 shrink-0" />}
                {isBus ? 'Reserve Your Spot' : 'Vehicle Rental'}
              </h2>
              
              <div className="space-y-10 md:space-y-12">
                {/* Route Input for Cars */}
                {!isBus && type !== 'package' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Pickup Point</label>
                        <div className="relative">
                          <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-blue-600" size={18} />
                          <input 
                            type="text"
                            value={fromLocation}
                            onChange={(e) => {
                              setFromLocation(e.target.value);
                              setSimulatedDistance(null);
                            }}
                            placeholder="e.g. Airport T3"
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 md:pl-16 pr-6 py-4 md:py-5 text-sm font-black outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all"
                          />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Drop-off Destination</label>
                        <div className="relative">
                          <Map className="absolute left-5 top-1/2 -translate-y-1/2 text-blue-600" size={18} />
                          <input 
                            type="text"
                            value={toLocation}
                            onChange={(e) => {
                              setToLocation(e.target.value);
                              setSimulatedDistance(null);
                            }}
                            placeholder="e.g. Hotel Marriott"
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 md:pl-16 pr-6 py-4 md:py-5 text-sm font-black outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={triggerDistanceCalculation}
                      disabled={calculatingDistance || !fromLocation || !toLocation}
                      className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 transition-all hover:bg-blue-600 disabled:bg-slate-100 disabled:text-slate-300"
                    >
                      {calculatingDistance ? (
                        <div className="flex items-center gap-3"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Syncing Matrix...</div>
                      ) : (
                        <><Map size={18} /> Calculate Fare</>
                      )}
                    </button>

                    {simulatedDistance && (
                      <div className="bg-emerald-50 border border-emerald-100 p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 duration-500">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-xl md:rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm"><MapPin size={24} /></div>
                           <div>
                              <p className="text-[9px] font-black text-emerald-600/60 uppercase tracking-widest leading-none mb-1">Route Analyzed</p>
                              <p className="text-base md:text-xl font-black text-emerald-900 tracking-tight">{simulatedDistance} KM detected</p>
                           </div>
                        </div>
                        <div className="text-left sm:text-right border-t sm:border-t-0 sm:border-l border-emerald-100 pt-4 sm:pt-0 sm:pl-6">
                           <p className="text-[9px] font-black text-emerald-600/60 uppercase tracking-widest leading-none mb-1">
                             {dynamicHourlyRate > 0 ? 'Admin Fleet Rate' : 'Category Rate'}
                           </p>
                           <p className="text-base md:text-xl font-black text-emerald-900 tracking-tight">
                             ₹{dynamicHourlyRate > 0 ? dynamicHourlyRate : ((entity as Vehicle)?.category?.baseRatePerKm || 12)}/KM
                           </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Travel Date */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Departure Schedule</label>
                  <input 
                    type="date" 
                    value={travelDate}
                    onChange={(e) => setTravelDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 md:px-8 py-4 md:py-5 font-black outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 transition-all cursor-pointer text-sm md:text-base"
                  />
                </div>

                {/* Boarding Point for Buses */}
                {isBus && (
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Boarding / Pickup Point</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {boardingPoints.map((point) => (
                        <button
                          key={point}
                          onClick={() => setSelectedBoardingPoint(point)}
                          className={`flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all ${selectedBoardingPoint === point ? 'bg-blue-600 border-blue-700 text-white shadow-lg' : 'bg-slate-50 border-slate-100 text-slate-600 hover:border-blue-200 hover:bg-white'}`}
                        >
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${selectedBoardingPoint === point ? 'bg-white/20' : 'bg-blue-50 text-blue-600'}`}>
                            <MapPin size={16} />
                          </div>
                          <span className="text-[10px] md:text-[11px] font-black uppercase tracking-tight line-clamp-1">{point}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Meal Plan Selection */}
                {mealPlans.length > 0 && (
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Enhance Your Journey (Meals)</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        onClick={() => setSelectedMealPlanId(0)}
                        className={`flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all ${selectedMealPlanId === 0 ? 'bg-slate-900 border-slate-900 text-white shadow-lg' : 'bg-slate-50 border-slate-100 text-slate-600 hover:border-blue-200 hover:bg-white'}`}
                      >
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${selectedMealPlanId === 0 ? 'bg-white/20' : 'bg-slate-200 text-slate-400'}`}>
                          <Utensils size={16} />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] md:text-[11px] font-black uppercase tracking-tight">No Meal Plan</span>
                          <span className="text-[8px] font-bold opacity-60 uppercase">Standard travel only</span>
                        </div>
                      </button>
                      
                      {mealPlans.map((plan) => (
                        <button
                          key={plan.id}
                          onClick={() => setSelectedMealPlanId(plan.id)}
                          className={`flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all ${selectedMealPlanId === plan.id ? 'bg-blue-600 border-blue-700 text-white shadow-lg' : 'bg-slate-50 border-slate-100 text-slate-600 hover:border-blue-200 hover:bg-white'}`}
                        >
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${selectedMealPlanId === plan.id ? 'bg-white/20' : 'bg-blue-50 text-blue-600'}`}>
                            <Utensils size={16} />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[10px] md:text-[11px] font-black uppercase tracking-tight">{plan.name}</span>
                            <span className="text-[8px] font-black uppercase text-emerald-500 bg-emerald-50 w-fit px-1.5 rounded mt-0.5">₹{plan.pricePerPerson}/head</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Seat Map - Optimized for overflow on small screens */}
                {isBus && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex gap-2 w-full sm:w-auto">
                         <button 
                          onClick={() => setActiveDeck('lower')}
                          className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${activeDeck === 'lower' ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}
                         >
                           Lower Deck
                         </button>
                         <button 
                          onClick={() => setActiveDeck('upper')}
                          className={`flex-1 sm:flex-none px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${activeDeck === 'upper' ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}
                         >
                           Upper Deck
                         </button>
                      </div>
                      <div className="flex gap-4 self-center sm:self-auto">
                         <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-white border border-slate-200 rounded-sm" /> <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Available</span></div>
                         <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-blue-600 rounded-sm" /> <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Selected</span></div>
                      </div>
                    </div>

                    <div className="bg-slate-100 rounded-[2rem] p-3 md:p-4 border border-slate-200 overflow-x-auto no-scrollbar">
                      {/* Bus Frame */}
                      <div className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] border-2 md:border-4 border-slate-200 relative min-w-[450px] sm:min-w-0 pb-6 md:pb-8">
                         {/* Driver Section */}
                         <div className="h-16 md:h-24 border-b-2 md:border-b-4 border-slate-200 flex items-center justify-between px-6 md:px-10 bg-slate-50">
                            <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-200 rounded-full flex items-center justify-center">
                               <Car size={24} className="text-slate-400" />
                            </div>
                            <div className="text-[8px] md:text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">Front / Entrance</div>
                            <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-900 rounded-lg md:rounded-xl flex items-center justify-center text-white font-black text-[10px] md:text-xs">
                               DRV
                            </div>
                         </div>

                         {/* Seats Layout */}
                         <div className="p-4 md:p-8 flex gap-4 md:gap-8">
                            {/* Left Column */}
                            <div className="flex-1 space-y-3 md:space-y-4">
                               {busLayout[activeDeck].left.map((row, idx) => (
                                 <div key={idx} className="flex gap-2 md:gap-3">
                                    {row.map(seatId => (
                                      <button
                                        key={seatId}
                                        onClick={() => toggleSeat(seatId)}
                                        className={`flex-1 h-16 md:h-20 rounded-xl border-2 font-black text-xs md:text-sm transition-all flex flex-col items-center justify-center gap-1 ${selectedSeats.includes(seatId) ? 'bg-blue-600 border-blue-700 text-white shadow-lg shadow-blue-600/30' : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-blue-300 hover:bg-white'}`}
                                      >
                                         <span className="opacity-40 text-[7px] md:text-[8px]">{activeDeck.toUpperCase()}</span>
                                         {seatId}
                                         <span className={`text-[8px] md:text-[9px] font-black ${selectedSeats.includes(seatId) ? 'text-blue-100' : 'text-emerald-600'}`}>₹{unitPrice}</span>
                                      </button>
                                    ))}
                                 </div>
                               ))}
                            </div>

                            {/* Aisle */}
                            <div className="w-8 md:w-12 flex flex-col items-center justify-center">
                               <div className="h-full w-px bg-slate-100 border-l border-dashed border-slate-200" />
                               <span className="absolute text-[7px] md:text-[8px] font-black text-slate-300 uppercase tracking-[0.5em] rotate-90 whitespace-nowrap">Aisle Way</span>
                            </div>

                            {/* Right Column */}
                            <div className="w-1/3 space-y-3 md:space-y-4">
                               {busLayout[activeDeck].right.map((row, idx) => (
                                 <div key={idx} className="flex">
                                    {row.map(seatId => (
                                      <button
                                        key={seatId}
                                        onClick={() => toggleSeat(seatId)}
                                        className={`flex-1 h-16 md:h-20 rounded-xl border-2 font-black text-xs md:text-sm transition-all flex flex-col items-center justify-center gap-1 ${selectedSeats.includes(seatId) ? 'bg-blue-600 border-blue-700 text-white shadow-lg shadow-blue-600/30' : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-blue-300 hover:bg-white'}`}
                                      >
                                         <span className="opacity-40 text-[7px] md:text-[8px]">{activeDeck.toUpperCase()}</span>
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

          {/* Right: Commercial Side - Reordered for Mobile */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 order-1 lg:order-2">
            <div className="bg-white rounded-[2rem] md:rounded-[3rem] shadow-2xl shadow-blue-900/10 border border-slate-100 overflow-hidden">
              <div className="p-6 md:p-10 border-b border-slate-50 bg-slate-900 text-white">
                <p className="text-blue-400 font-black text-[9px] md:text-[10px] uppercase tracking-[0.3em] mb-4">Invoice Summary</p>
                <h3 className="text-2xl md:text-3xl font-black tracking-tight leading-tight">
                  {type === 'package' ? (entity as TravelPackage)?.title : (entity as Vehicle)?.modelName}
                </h3>
                <div className="mt-6 flex flex-wrap gap-2">
                   {isBus ? (
                     <div className="flex flex-col gap-3 w-full">
                        <div className="flex flex-wrap gap-2">
                          {selectedSeats.map(s => (
                            <span key={s} className="px-3 py-1 bg-white/10 rounded-lg text-[9px] md:text-[10px] font-black tracking-widest border border-white/10 uppercase">{s}</span>
                          ))}
                          {selectedSeats.length === 0 && <span className="text-[10px] md:text-xs font-bold text-slate-500 italic">No seats selected</span>}
                        </div>
                        {selectedBoardingPoint && (
                          <div className="flex items-center gap-2 text-blue-400 font-bold text-[9px] md:text-[10px] uppercase tracking-widest">
                            <MapPin size={12} />
                            Pickup: {selectedBoardingPoint}
                          </div>
                        )}
                     </div>
                   ) : (
                     <div className="flex flex-col gap-2 w-full">
                        <span className="px-3 py-1 bg-white/10 rounded-lg text-[9px] md:text-[10px] font-black tracking-widest border border-white/10 uppercase w-fit">Full Vehicle Rental</span>
                        {(fromLocation || toLocation) && (
                          <div className="flex items-center gap-2 text-blue-400 font-bold text-[9px] md:text-[10px] uppercase tracking-widest mt-1">
                            <MapPin size={12} />
                            {fromLocation || '...'} 
                            <ChevronRight size={10} /> 
                            {toLocation || '...'}
                          </div>
                        )}
                        {simulatedDistance && (
                          <div className="flex items-center gap-2 text-emerald-400 font-bold text-[9px] md:text-[10px] uppercase tracking-widest mt-1">
                            <Map size={12} />
                            Distance: {simulatedDistance} KM
                          </div>
                        )}
                     </div>
                   )}
                </div>
              </div>

              <div className="p-6 md:p-10 space-y-5 md:space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-xs md:text-sm font-bold text-slate-500">
                    {type === 'package' ? 'Unit Fare' : (simulatedDistance ? 'Distance Rate' : ((fromLocation && toLocation) ? 'Route Fare' : 'Daily Base'))} × {seatCount}
                  </span>
                  <span className="font-black text-slate-900 tracking-tight text-base md:text-lg">₹{basePrice.toLocaleString()}</span>
                </div>
                {extrasPrice > 0 && (
                  <div className="flex justify-between items-center text-emerald-600">
                    <span className="text-xs md:text-sm font-bold">Meal Plan ({mealPlans.find(m => m.id === selectedMealPlanId)?.name})</span>
                    <span className="font-black tracking-tight text-base md:text-lg">+₹{extrasPrice.toLocaleString()}</span>
                  </div>
                )}
                {securityDeposit > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-xs md:text-sm font-bold text-slate-500">Collateral</span>
                    <span className="font-black text-slate-900 tracking-tight text-base md:text-lg">₹{securityDeposit.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-xs md:text-sm font-bold text-slate-500">Tax (18%)</span>
                  <span className="font-black text-slate-900 tracking-tight text-base md:text-lg">₹{taxAmount.toLocaleString()}</span>
                </div>
                
                <div className="pt-6 md:pt-8 border-t-2 border-dashed border-slate-100 flex justify-between items-end">
                  <div className="flex flex-col">
                    <span className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Total Outstanding</span>
                    <span className="text-3xl md:text-4xl font-black text-blue-600 tracking-tighter leading-none">₹{totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                     <span className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2 block">Inc. GST</span>
                  </div>
                </div>

                <button 
                  onClick={handleBooking}
                  disabled={processing || (isBus && selectedSeats.length === 0)}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-black py-5 md:py-6 rounded-2xl md:rounded-[2rem] shadow-2xl shadow-blue-600/30 transition-all flex items-center justify-center gap-3 text-lg md:text-xl mt-6 md:mt-8 active:scale-95 group"
                >
                  {processing ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Confirm Reservation <ChevronRight size={24} className="group-hover:translate-x-1 transition-transform" /></>
                  )}
                </button>

                <div className="pt-6 md:pt-8 flex items-center justify-center gap-3">
                   <Lock size={14} className="text-slate-300" />
                   <p className="text-[8px] md:text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Tier-1 End-to-End Encryption</p>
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
