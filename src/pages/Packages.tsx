import React, { useState, useEffect } from 'react';
import { getPackages } from '../api/inventory';
import type { TravelPackage } from '../types';
import { 
  Clock, 
  Users, 
  ChevronRight, 
  Star,
  ShieldCheck,
  CheckCircle2,
  Zap,
  Globe
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Packages: React.FC = () => {
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const response = await getPackages();
        if (response.success) {
          setPackages(response.data);
        } else {
          setError(response.message || 'Inventory sync failed.');
        }
      } catch (err) {
        setError('Unable to connect to travel servers.');
      } finally {
        setLoading(false);
      }
    };
    fetchPackages();
  }, []);

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Refined Header - Responsive Adjustments */}
      <section className="pt-24 md:pt-32 pb-12 md:pb-16 border-b border-slate-50 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-100 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-6">
               <span className="w-2 h-2 bg-emerald-500 rounded-full" /> Curated Experiences
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold text-slate-900 leading-tight tracking-tighter mb-6">
              Prime <br />
              <span className="text-slate-400">Destinations.</span>
            </h1>
            <p className="text-base md:text-lg text-slate-500 font-medium leading-relaxed">
              Discover hand-picked travel packages designed for absolute comfort and unforgettable memories.
            </p>
          </div>
        </div>
      </section>

      {/* Package Matrix - Grid Responsive */}
      <section className="container mx-auto px-6 py-12 md:py-20">
        {loading ? (
          <div className="py-20 flex justify-center"><div className="w-12 h-12 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin" /></div>
        ) : error ? (
          <div className="text-center py-20 bg-red-50 rounded-[2rem] border border-red-100 p-12">
            <p className="text-red-600 font-black uppercase tracking-widest text-[10px]">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12 lg:gap-16">
            {packages.map((pkg) => (
              <div key={pkg.id} className="group relative flex flex-col">
                {/* Visual Asset with Hover Effects */}
                <div className="aspect-video bg-slate-100 rounded-[2rem] md:rounded-[2.5rem] overflow-hidden mb-8 md:mb-10 relative shadow-2xl shadow-slate-200/50 group-hover:shadow-blue-900/10 transition-all duration-700 md:group-hover:-translate-y-2">
                   <img 
                    src={pkg.destination?.primaryImage?.storageUrl || `https://images.unsplash.com/photo-1506929113670-b429f1fbd9bf?auto=format&fit=crop&w=800&q=80`} 
                    alt={pkg.title}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-1000 ease-out"
                  />
                  
                  <div className="absolute top-4 md:top-6 left-4 md:left-6 flex items-center gap-1.5 px-3 md:px-4 py-1.5 md:py-2 bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl">
                    <Star size={14} className="fill-orange-400 text-orange-400 animate-pulse" />
                    <span className="text-[10px] md:text-[11px] font-black text-white drop-shadow-md">4.9</span>
                  </div>

                  {pkg.destination?.name && (
                    <div className="absolute top-4 md:top-6 right-4 md:right-6 px-3 md:px-4 py-1.5 md:py-2 bg-blue-600/80 backdrop-blur-md rounded-2xl border border-blue-400/30 shadow-xl">
                      <span className="text-[9px] md:text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                        <Globe size={12} /> {pkg.destination.name}
                      </span>
                    </div>
                  )}

                  {!pkg.isAvailable && (
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center">
                       <span className="px-6 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-[10px] font-black uppercase tracking-[0.4em] text-white">Fully Booked</span>
                    </div>
                  )}

                  <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-500 hidden md:block">
                     <div className="bg-blue-600 text-white p-4 rounded-2xl shadow-2xl shadow-blue-600/50">
                        <Zap size={20} className="fill-white" />
                     </div>
                  </div>
                </div>

                {/* Content Matrix */}
                <div className="px-2 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-6">
                    <div className="max-w-[75%] space-y-2">
                      <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter leading-[1.1] group-hover:text-blue-600 transition-colors duration-300">{pkg.title}</h3>
                      <div className="flex flex-wrap items-center gap-4 md:gap-6">
                        <span className="flex items-center gap-2 text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-600 transition-colors">
                          <Clock size={14} className="text-blue-500 group-hover:rotate-12 transition-transform" /> {pkg.durationDays} Days
                        </span>
                        <span className="flex items-center gap-2 text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-600 transition-colors">
                          <Users size={14} className="text-blue-500 group-hover:-translate-y-0.5 transition-transform" /> {pkg.maxCapacity} Max
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                       <span className="block text-2xl md:text-3xl font-black text-slate-900 tracking-tighter leading-none mb-1">₹{pkg.basePrice.toLocaleString()}</span>
                       <span className="block text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Base Price</span>
                    </div>
                  </div>

                  <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed line-clamp-2 mb-8 pr-4">
                    {pkg.description}
                  </p>

                  <div className="mt-auto pt-6 md:pt-8 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                          <ShieldCheck size={16} />
                       </div>
                       <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-900 transition-colors">Insured</span>
                    </div>
                    
                    <div className="flex items-center gap-4 md:gap-6">
                      <Link to={`/package/${pkg.id}`} className="text-[9px] md:text-[10px] font-black text-slate-400 hover:text-blue-600 transition-all uppercase tracking-widest">Details</Link>
                      <Link to={`/book/package/${pkg.id}`} 
                        className={`inline-flex items-center gap-2 text-sm font-black transition-all ${pkg.isAvailable ? 'text-blue-600 hover:gap-5' : 'text-slate-200 pointer-events-none'}`}
                      >
                        {pkg.isAvailable ? 'Book Now' : 'Fully Booked'} <ChevronRight size={18} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Why Choose Section - Responsive Grid */}
      <section className="py-20 md:py-32 bg-slate-50 border-y border-slate-100">
        <div className="container mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12">
          <div className="sm:col-span-2 md:col-span-1">
             <h4 className="text-3xl font-bold text-slate-900 tracking-tight leading-tight md:leading-[0.9]">Elite Travel <br className="hidden md:block" />Standards.</h4>
          </div>
          {[
            { title: 'Zero Hidden Costs', desc: 'Transparent billing with every tax and fee calculated upfront.' },
            { title: 'Luxury Fleet', desc: 'Access premium vehicles from the YatraGenie master inventory.' },
            { title: 'Smart Routes', desc: 'Optimized travel paths for maximum efficiency and views.' },
          ].map((item, i) => (
            <div key={i} className="space-y-4">
               <div className="text-blue-600"><CheckCircle2 size={24} /></div>
               <h5 className="font-bold text-slate-900 text-sm md:text-base uppercase tracking-widest md:tracking-normal">{item.title}</h5>
               <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Packages;
