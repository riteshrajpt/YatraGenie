import React, { useState, useEffect } from 'react';
import { getPackages } from '../api/inventory';
import type { TravelPackage } from '../types';
import { 
  Package, 
  Clock, 
  Users, 
  ChevronRight, 
  Star,
  ShieldCheck,
  CheckCircle2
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
    <div className="bg-white min-h-screen">
      {/* Refined Header */}
      <section className="pt-20 pb-16 border-b border-slate-50 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-100 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-6">
               <span className="w-2 h-2 bg-emerald-500 rounded-full" /> Curated Experiences
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-slate-900 leading-tight tracking-tighter mb-6">
              Prime <br />
              <span className="text-slate-400">Destinations.</span>
            </h1>
            <p className="text-lg text-slate-500 font-medium leading-relaxed">
              Discover hand-picked travel packages designed for absolute comfort and unforgettable memories.
            </p>
          </div>
        </div>
      </section>

      {/* Package Matrix */}
      <section className="container mx-auto px-6 py-20">
        {loading ? (
          <div className="py-20 flex justify-center"><div className="w-8 h-8 border-2 border-slate-100 border-t-slate-900 rounded-full animate-spin" /></div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-500 font-bold">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {packages.map((pkg) => (
              <div key={pkg.id} className="group transition-all">
                {/* Visual Asset */}
                <div className="aspect-[4/5] bg-slate-100 rounded-2xl overflow-hidden mb-8 relative">
                   <img 
                    src={`https://images.unsplash.com/photo-1506929113670-b429f1fbd9bf?auto=format&fit=crop&w=800&q=80`} 
                    alt={pkg.title}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                  />
                  <div className="absolute top-6 left-6 flex items-center gap-1.5 px-3 py-1.5 bg-white/90 backdrop-blur-md rounded-lg shadow-sm">
                    <Star size={12} className="fill-slate-900 text-slate-900" />
                    <span className="text-[10px] font-black text-slate-900">4.9</span>
                  </div>
                  {!pkg.isAvailable && (
                    <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center">
                       <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Fully Booked</span>
                    </div>
                  )}
                </div>

                {/* Content Matrix */}
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="max-w-[70%]">
                      <h3 className="text-xl font-bold text-slate-900 tracking-tight leading-snug group-hover:text-slate-600 transition-colors">{pkg.title}</h3>
                      <div className="flex items-center gap-4 mt-2">
                        <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest"><Clock size={12} /> {pkg.durationDays} Days</span>
                        <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest"><Users size={12} /> {pkg.maxCapacity} Seats</span>
                      </div>
                    </div>
                    <div className="text-right">
                       <span className="block text-2xl font-bold text-slate-900 tracking-tighter">₹{pkg.basePrice.toLocaleString()}</span>
                       <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Starting Rate</span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-500 font-medium leading-relaxed line-clamp-2 pb-4">
                    {pkg.description}
                  </p>

                  <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                    <div className="flex items-center gap-2 text-blue-600">
                       <ShieldCheck size={16} />
                       <span className="text-[10px] font-black uppercase tracking-widest">Insured Travel</span>
                    </div>
                    <div className="flex gap-4">
                      <Link to={`/package/${pkg.id}`} className="text-xs font-bold text-slate-400 hover:text-slate-900 transition-colors">Details</Link>
                      <Link to={`/book/package/${pkg.id}`} 
                        className={`inline-flex items-center gap-2 text-sm font-black transition-all ${pkg.isAvailable ? 'text-blue-600 hover:gap-3' : 'text-slate-300 pointer-events-none'}`}
                      >
                        Book Now <ChevronRight size={16} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Why Choose Section */}
      <section className="py-32 bg-slate-50 border-y border-slate-100">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-1">
             <h4 className="text-2xl font-bold text-slate-900 tracking-tight leading-tight">Elite Travel Standards.</h4>
          </div>
          {[
            { title: 'Zero Hidden Costs', desc: 'Transparent billing with every tax and fee calculated upfront.' },
            { title: 'Luxury Fleet', desc: 'Access premium vehicles from the YatraGenie master inventory.' },
            { title: 'Smart Routes', desc: 'Optimized travel paths for maximum efficiency and views.' },
          ].map((item, i) => (
            <div key={i} className="space-y-4">
               <div className="text-slate-900"><CheckCircle2 size={24} /></div>
               <h5 className="font-bold text-slate-900">{item.title}</h5>
               <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Packages;
