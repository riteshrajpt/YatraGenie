import React, { useState, useEffect } from 'react';
import { getRoutePrices, deleteRoutePrice, getVehicleCategories, updateVehicleCategory } from '../api/inventory';
import type { RoutePrice, VehicleCategory } from '../types';
import { toast } from 'react-toastify';
import { 
  Trash2, 
  ArrowRight, 
  LayoutDashboard, 
  Route, 
  Search,
  Settings2,
  Save
} from 'lucide-react';

const ManageVehiclePrices: React.FC = () => {
  const [routePrices, setRoutePrices] = useState<RoutePrice[]>([]);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pricesRes, catsRes] = await Promise.all([
        getRoutePrices(),
        getVehicleCategories()
      ]);
      
      if (pricesRes.success) setRoutePrices(pricesRes.data);
      if (catsRes.success) setCategories(catsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleRateChange = (catId: number, field: keyof VehicleCategory, value: string) => {
    setCategories(prev => prev.map(cat => 
      cat.id === catId ? { ...cat, [field]: Number(value) } : cat
    ));
  };

  const saveCategoryRates = async (category: VehicleCategory) => {
    try {
      setUpdatingId(category.id);
      const res = await updateVehicleCategory(category.id, category);
      if (res.success) {
        toast.success(`${category.name} rates updated`);
      }
    } catch (err) {
      toast.error('Sync failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this price point?')) return;
    try {
      const response = await deleteRoutePrice(id);
      if (response.success) {
        toast.success('Price point removed');
        fetchData();
      }
    } catch (error) {
      toast.error('Deletion failed');
    }
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-20">
      <div className="container mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-[0.2em] mb-3">
              <LayoutDashboard size={14} /> ERP Infrastructure
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Fleet Economics</h1>
            <p className="text-slate-500 mt-2 font-medium text-lg">Control global base rates and route pricing matrix.</p>
          </div>
        </div>

        <div className="space-y-12">
          {/* Section 1: Global Base Rates */}
          <section className="space-y-8">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                  <Settings2 size={20} />
               </div>
               <h2 className="text-2xl font-black text-slate-900 tracking-tight">Global Base Rates</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {categories.map(cat => (
                 <div key={cat.id} className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 hover:border-blue-600 transition-all group">
                    <div className="flex items-center justify-between mb-8">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-blue-600 font-black text-xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                             {cat.name.charAt(0)}
                          </div>
                          <h3 className="text-lg font-black text-slate-900">{cat.name}</h3>
                       </div>
                       <div className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-100">Live</div>
                    </div>

                    <div className="space-y-6">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Daily Base Rate</label>
                          <div className="relative">
                             <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-black text-sm">₹</span>
                             <input 
                                type="number" 
                                value={cat.baseRatePerDay}
                                onChange={(e) => handleRateChange(cat.id, 'baseRatePerDay', e.target.value)}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-10 pr-4 py-3 font-black text-slate-900 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all" 
                             />
                          </div>
                       </div>

                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Per Kilometer Fare</label>
                          <div className="relative">
                             <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-black text-sm">₹</span>
                             <input 
                                type="number" 
                                value={cat.baseRatePerKm}
                                onChange={(e) => handleRateChange(cat.id, 'baseRatePerKm', e.target.value)}
                                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-10 pr-4 py-3 font-black text-slate-900 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all" 
                             />
                          </div>
                       </div>

                       <button 
                        onClick={() => saveCategoryRates(cat)}
                        disabled={updatingId === cat.id}
                        className="w-full bg-slate-900 hover:bg-blue-600 text-white font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 active:scale-95 disabled:bg-slate-100"
                       >
                          {updatingId === cat.id ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : (
                            <><Save size={18} /> Commit Changes</>
                          )}
                       </button>
                    </div>
                 </div>
               ))}
            </div>
          </section>

          {/* Section 2: Fixed Route Prices */}
          <section className="space-y-8">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                  <Route size={20} />
               </div>
               <h2 className="text-2xl font-black text-slate-900 tracking-tight">Active Price Matrix (Fixed Routes)</h2>
            </div>

            <div className="bg-white border border-slate-100 rounded-[3rem] p-10 shadow-xl shadow-slate-200/50">
              <div className="mb-10 flex items-center justify-between border-b border-slate-100 pb-6">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">Logistics Records</h3>
                <div className="relative w-64">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input type="text" placeholder="Filter records..." className="w-full bg-slate-50 rounded-xl pl-11 pr-4 py-2.5 text-xs font-bold border-none outline-none focus:bg-slate-100 transition-all" />
                </div>
              </div>

              {loading ? (
                <div className="p-20 flex justify-center"><div className="w-8 h-8 border-2 border-slate-100 border-t-slate-900 rounded-full animate-spin" /></div>
              ) : routePrices.length === 0 ? (
                <div className="py-32 text-center text-slate-300 font-bold uppercase tracking-widest text-xs italic bg-slate-50/50 rounded-[2rem] border-2 border-dashed border-slate-100">No price data deployed.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {routePrices.map(price => (
                    <div key={price.id} className="group bg-slate-50 hover:bg-white border border-transparent hover:border-slate-900 p-6 rounded-[2rem] flex items-center justify-between transition-all duration-300">
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-white border border-slate-100 rounded-2xl flex items-center justify-center font-black text-blue-600 text-lg shadow-inner group-hover:bg-blue-600 group-hover:text-white transition-all">
                          {price.vehicleCategory?.name?.charAt(0) || 'V'}
                        </div>
                        <div>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">{price.vehicleCategory?.name || 'Class Unknown'}</span>
                          <div className="flex items-center gap-3 font-black text-slate-900 text-lg">
                             {price.fromLocation} <ArrowRight size={16} className="text-blue-600" /> {price.toLocation}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-10">
                        <div className="text-right">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block leading-none mb-1">Fixed Rate</span>
                          <span className="text-2xl font-black text-slate-900 tracking-tighter leading-none">₹{price.price.toLocaleString()}</span>
                        </div>
                        <button 
                          onClick={() => handleDelete(price.id)}
                          className="p-4 bg-white text-slate-300 hover:text-red-600 rounded-2xl transition-all shadow-sm border border-slate-100 hover:border-red-100"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ManageVehiclePrices;
