import React, { useState, useEffect } from 'react';
import { getVehicles, getPackages } from '../api/inventory';
import type { Vehicle, TravelPackage } from '../types';
import { 
  Car, 
  MapPin, 
  Search, 
  ArrowRight,
  Star,
  Compass,
  Briefcase,
  Users,
  Fuel,
  ShieldCheck,
  Calendar,
  Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vRes, pRes] = await Promise.all([getVehicles(), getPackages()]);
        if (vRes.success) setVehicles(vRes.data);
        if (pRes.success) setPackages(pRes.data);
      } catch (err) {
        console.error('Connection issues detected.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-20">
      {/* Immersive Hero Section - Responsive Adjustments */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80" 
            alt="Travel Hero" 
            className="w-full h-full object-cover scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-transparent" />
        </div>

        <div className="container mx-auto px-6 relative z-10 text-center text-white">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/30 mb-8">
            <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" /> 
            <span className="text-[10px] md:text-xs font-black uppercase tracking-widest">Global Travel Partner</span>
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-black mb-6 tracking-tight leading-tight md:leading-tight">
            Explore the World <br />
            <span className="text-blue-400">With YatraGenie.</span>
          </h1>
          <p className="text-base sm:text-xl md:text-2xl text-white/90 font-medium max-w-2xl mx-auto mb-12">
            Premium vehicle rentals and curated travel packages for your next unforgettable journey.
          </p>

          {/* Floating Search Bar - Responsive Stacking */}
          <div className="max-w-4xl mx-auto bg-white p-2 md:p-3 rounded-[2rem] md:rounded-[2.5rem] shadow-2xl shadow-blue-900/20 border border-slate-100">
            <div className="flex flex-col md:grid md:grid-cols-3 gap-2">
              <div className="flex items-center gap-3 px-6 py-4 border-b md:border-b-0 md:border-r border-slate-100">
                <MapPin className="text-blue-600 shrink-0" size={24} />
                <div className="text-left w-full">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Destination</p>
                  <input type="text" placeholder="Where to?" className="text-sm font-bold text-slate-900 outline-none w-full bg-transparent" />
                </div>
              </div>
              <div className="flex items-center gap-3 px-6 py-4 border-b md:border-b-0 md:border-r border-slate-100">
                <Calendar className="text-blue-600 shrink-0" size={24} />
                <div className="text-left w-full">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Date Range</p>
                  <input type="text" placeholder="Select dates" className="text-sm font-bold text-slate-900 outline-none w-full bg-transparent" />
                </div>
              </div>
              <button className="bg-blue-600 hover:bg-blue-700 text-white rounded-[1.5rem] md:rounded-[2rem] font-black py-4 px-8 shadow-xl shadow-blue-600/30 transition-all flex items-center justify-center gap-3">
                <Search size={20} />
                Search Genie
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories - Grid Responsive */}
      <section className="container mx-auto px-6 -mt-8 md:-mt-12 relative z-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
           {[
             { label: 'Hotels', icon: <Compass size={24} /> },
             { label: 'Rentals', icon: <Car size={24} /> },
             { label: 'Packages', icon: <Briefcase size={24} /> },
             { label: 'Experience', icon: <Star size={24} /> },
           ].map((item, i) => (
             <button key={i} className="bg-white hover:bg-blue-600 hover:text-white p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center gap-2 md:gap-3 transition-all group">
                <div className="p-2 md:p-3 bg-blue-50 group-hover:bg-white/20 rounded-2xl text-blue-600 group-hover:text-white transition-colors">{item.icon}</div>
                <span className="font-black uppercase tracking-widest text-[9px] md:text-[10px]">{item.label}</span>
             </button>
           ))}
        </div>
      </section>

      {/* Immersive Grid: Travel Packages */}
      <section className="container mx-auto px-6 py-20 md:py-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-16 gap-6">
          <div>
            <span className="text-blue-600 font-black text-xs uppercase tracking-[0.3em] mb-4 block">Recommended for you</span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-none">Global Packages.</h2>
          </div>
          <Link to="/packages" className="text-blue-600 font-bold flex items-center gap-2 hover:gap-4 transition-all text-sm md:text-base">
            See all packages <ArrowRight size={20} />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" /></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {packages.slice(0, 3).map((pkg) => (
              <div key={pkg.id} className="group bg-white rounded-[2.5rem] md:rounded-[3rem] overflow-hidden shadow-2xl shadow-slate-200/50 border border-slate-100 hover:shadow-blue-900/10 transition-all duration-500 md:hover:-translate-y-2 flex flex-col">
                <div className="aspect-[16/10] overflow-hidden relative">
                  <img src={pkg.destination?.primaryImage?.storageUrl || "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80"} alt={pkg.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-transform duration-1000" />
                  <div className="absolute top-4 md:top-6 left-4 md:left-6 px-3 md:px-4 py-1.5 md:py-2 bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 shadow-lg">
                    <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-white flex items-center gap-2 drop-shadow-md">
                       <Star size={12} className="text-orange-400 fill-orange-400 animate-pulse" /> 4.9 (2k+)
                    </span>
                  </div>
                  <div className="absolute bottom-4 md:bottom-6 right-4 md:right-6 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500">
                     <div className="bg-blue-600 text-white p-2.5 md:p-3 rounded-xl shadow-2xl shadow-blue-600/50">
                        <Zap size={18} className="fill-white" />
                     </div>
                  </div>
                </div>
                <div className="p-6 md:p-10 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-6">
                    <div className="max-w-[70%]">
                      <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tighter leading-snug group-hover:text-blue-600 transition-colors">{pkg.title}</h3>
                      <p className="text-[9px] md:text-[10px] font-black text-slate-400 mt-2 flex items-center gap-1.5 uppercase tracking-widest">
                        <MapPin size={12} className="text-blue-600" /> {pkg.destination?.name || 'Global Destination'}
                      </p>
                    </div>
                    <div className="text-right">
                       <span className="text-xl md:text-2xl font-black text-blue-600 tracking-tighter block leading-none">₹{pkg.basePrice.toLocaleString()}</span>
                       <span className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">From Rate</span>
                    </div>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-6 md:pt-8 border-t border-slate-50">
                    <div className="flex items-center gap-3 md:gap-4">
                       <span className="flex items-center gap-1.5 md:gap-2 text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest">
                          <Users size={14} className="text-blue-600" /> {pkg.maxCapacity} Max
                       </span>
                       <span className="flex items-center gap-1.5 md:gap-2 text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest">
                          <Calendar size={14} className="text-blue-600" /> {pkg.durationDays} Days
                       </span>
                    </div>
                    <Link to={`/package/${pkg.id}`} className="w-10 h-10 md:w-12 md:h-12 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition-all shadow-inner flex items-center justify-center">
                      <ArrowRight size={20} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Fleet Section: Dynamic Rental Cards */}
      <section className="bg-blue-950 py-20 md:py-32 text-white relative overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600 rounded-full blur-[160px] opacity-30" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-20 gap-8 text-center md:text-left">
            <div>
              <span className="text-blue-400 font-black text-[10px] md:text-xs uppercase tracking-[0.4em] mb-4 block">Fleet Inventory</span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-none">Premium Rentals.</h2>
              <p className="text-blue-200/60 mt-6 max-w-xl text-base md:text-lg">Meticulously maintained, professional-grade transportation for every terrain.</p>
            </div>
            <Link to="/" className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-[1.5rem] md:rounded-[2.5rem] font-black shadow-2xl transition-all uppercase tracking-widest text-[10px] md:text-xs text-center">
              View All Vehicles
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {vehicles.slice(0, 4).map((vehicle) => (
              <div key={vehicle.id} className="group bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] md:rounded-[3rem] p-6 md:p-8 hover:bg-white/10 transition-all relative overflow-hidden flex flex-col md:hover:-translate-y-2 duration-500">
                <div className="aspect-[16/10] bg-white/5 rounded-[1.5rem] md:rounded-[2rem] mb-6 md:mb-8 overflow-hidden">
                   <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80" alt={vehicle.modelName} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-1000" />
                </div>
                <h4 className="text-xl md:text-2xl font-black tracking-tighter mb-2 group-hover:text-blue-400 transition-colors">{vehicle.modelName}</h4>
                <div className="flex items-center gap-4 mb-6 md:mb-8 text-blue-200/50">
                   <span className="flex items-center gap-2 text-[9px] md:text-[10px] font-black uppercase tracking-widest"><Fuel size={14} className="text-blue-400" /> {vehicle.category?.name || 'Asset'}</span>
                   <span className="flex items-center gap-2 text-[9px] md:text-[10px] font-black uppercase tracking-widest"><Users size={14} className="text-blue-400" /> 5 Seater</span>
                </div>
                <div className="mt-auto flex items-center justify-between pt-6 md:pt-8 border-t border-white/10">
                   <div className="text-left">
                     <span className="text-xl md:text-2xl font-black text-white tracking-tighter block leading-none">₹{vehicle.category?.baseRatePerDay || 0}</span>
                     <span className="text-[8px] md:text-[9px] font-black text-blue-200/40 uppercase tracking-widest mt-1">Per Day</span>
                   </div>
                   <Link to={`/book/vehicle/${vehicle.id}`} className="bg-blue-600 w-10 h-10 md:w-12 md:h-12 rounded-2xl shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition-all flex items-center justify-center">
                     <ArrowRight size={20} />
                   </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Support Section - Responsive Padding */}
      <section className="container mx-auto px-6 py-20 md:py-32 text-center">
         <div className="bg-blue-50 rounded-[3rem] md:rounded-[4rem] p-10 md:p-24 relative overflow-hidden border border-blue-100">
            <div className="absolute top-0 right-0 p-12 text-blue-100 opacity-20 md:opacity-100"><ShieldCheck size={200} /></div>
            <div className="relative z-10 max-w-3xl mx-auto">
               <h3 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-6 md:mb-8">Ready to Start Your <br />Next Journey?</h3>
               <p className="text-sm md:text-lg text-slate-500 font-medium mb-10 md:mb-12">Join over 100,000+ happy travelers who trust YatraGenie for their annual holidays and daily commutes.</p>
               <div className="flex flex-col sm:flex-row justify-center gap-4 md:gap-6">
                  <Link to="/packages" className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 md:py-5 rounded-[1.5rem] md:rounded-[2.5rem] font-black text-base md:text-lg shadow-2xl shadow-blue-600/30 transition-all active:scale-95 flex items-center justify-center">Book Now</Link>
                  <button className="bg-white hover:bg-slate-100 text-slate-900 px-10 py-4 md:py-5 rounded-[1.5rem] md:rounded-[2.5rem] font-black text-base md:text-lg shadow-xl shadow-slate-200 transition-all">Contact Expert</button>
               </div>
            </div>
         </div>
      </section>
    </div>
  );
};

export default Home;
