import React, { useState, useEffect } from 'react';
import { getMealPlans, createMealPlan } from '../api/masterData';
import type { MealPlan } from '../types';
import { toast } from 'react-toastify';
import { 
  Utensils, 
  Plus, 
  Search, 
  LayoutDashboard, 
  Save,
  Check,
  X
} from 'lucide-react';

const ManageMealPlans: React.FC = () => {
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [name, setName] = useState('');
  const [pricePerPerson, setPricePerPerson] = useState<number>(0);
  const [vegOnly, setVegOnly] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchMealPlans();
  }, []);

  const fetchMealPlans = async () => {
    try {
      setLoading(true);
      const res = await getMealPlans();
      if (res.success) {
        setMealPlans(res.data);
      }
    } catch (err) {
      toast.error('Failed to load meal plans');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || pricePerPerson <= 0) {
      toast.warn('Please provide valid name and price');
      return;
    }

    try {
      setSaving(true);
      const payload: MealPlan = {
        id: 0,
        name: name.trim(),
        pricePerPerson,
        vegOnly
      };

      const res = await createMealPlan(payload);
      if (res.success) {
        toast.success('Meal Plan Integrated Successfully');
        setName('');
        setPricePerPerson(0);
        setVegOnly(false);
        fetchMealPlans();
      }
    } catch (err) {
      toast.error('Failed to save meal plan');
    } finally {
      setSaving(false);
    }
  };

  const filteredPlans = mealPlans.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <div className="container mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-[0.2em] mb-3">
              <LayoutDashboard size={14} /> Hospitality Master Data
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Meal Plans</h1>
            <p className="text-slate-500 mt-2 font-medium text-lg">Manage journey catering and dietary manifests.</p>
          </div>
          
          <div className="flex gap-4">
             <div className="px-6 py-3 bg-white border border-slate-100 rounded-2xl shadow-sm text-slate-600 text-sm font-black flex items-center gap-3">
                <Utensils size={18} className="text-blue-600" /> {mealPlans.length} Active Plans
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Section: Create New Plan */}
          <div className="lg:col-span-4">
            <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl shadow-slate-900/20 text-white">
              <h3 className="text-sm font-black text-blue-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                <Plus size={18} /> New Culinary Option
              </h3>
              
              <form onSubmit={handleAdd} className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Plan Identity</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Deluxe Veg Thali"
                    className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-6 py-4 text-sm font-black text-white focus:ring-4 focus:ring-blue-500/20 outline-none transition-all"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Fare Per Person</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400 font-black text-sm">₹</span>
                    <input 
                      type="number" 
                      value={pricePerPerson}
                      onChange={(e) => setPricePerPerson(Number(e.target.value))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-2xl pl-10 pr-4 py-4 text-sm font-black text-white focus:ring-4 focus:ring-blue-500/20 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                  <button
                    type="button"
                    onClick={() => setVegOnly(!vegOnly)}
                    className={`w-12 h-6 rounded-full transition-all relative ${vegOnly ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${vegOnly ? 'left-7' : 'left-1'}`} />
                  </button>
                  <span className="text-[10px] font-black uppercase tracking-widest">Strictly Vegetarian</span>
                </div>

                <button 
                  type="submit" 
                  disabled={saving}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-600/30 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:bg-slate-700"
                >
                  {saving ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <><Save size={18} /> Deploy Plan</>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Plan Matrix List */}
          <div className="lg:col-span-8">
            <div className="bg-white border border-slate-100 rounded-[3rem] p-10 shadow-xl shadow-slate-200/50">
              <div className="flex items-center justify-between mb-10 border-b border-slate-100 pb-6">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">Catering Network</h3>
                <div className="relative w-64">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input 
                    type="text" 
                    placeholder="Filter plans..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-50 rounded-xl pl-11 pr-4 py-2.5 text-xs font-bold border-none outline-none focus:bg-slate-100 transition-all" 
                  />
                </div>
              </div>

              {loading ? (
                <div className="py-24 flex justify-center">
                  <div className="w-8 h-8 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                </div>
              ) : filteredPlans.length === 0 ? (
                <div className="py-24 text-center text-slate-300 font-black uppercase tracking-widest text-xs italic bg-slate-50/50 rounded-[2rem] border-2 border-dashed border-slate-100">
                  No meal plans detected.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredPlans.map((plan) => (
                    <div key={plan.id} className="group flex flex-col p-6 bg-slate-50 hover:bg-white border border-transparent hover:border-blue-600 rounded-[2rem] transition-all duration-300">
                      <div className="flex items-start justify-between mb-6">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <Utensils size={20} />
                        </div>
                        {plan.vegOnly ? (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
                             <Check size={10} /> <span className="text-[8px] font-black uppercase tracking-widest">Veg Only</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-orange-50 text-orange-600 rounded-full border border-orange-100">
                             <X size={10} /> <span className="text-[8px] font-black uppercase tracking-widest">Multi-Cuisine</span>
                          </div>
                        )}
                      </div>
                      
                      <h4 className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors mb-1">{plan.name}</h4>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-6">Manifest ID: #{plan.id}</p>
                      
                      <div className="mt-auto flex items-center justify-between border-t border-slate-200 pt-4">
                        <div className="flex flex-col">
                           <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Fare / Person</span>
                           <span className="text-xl font-black text-slate-900 tracking-tight leading-none">₹{plan.pricePerPerson}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-emerald-500">
                           <span className="text-[8px] font-black uppercase tracking-widest">Operational</span>
                           <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageMealPlans;
