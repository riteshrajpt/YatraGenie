import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
  MapPin, 
  Plus, 
  Trash2, 
  Search, 
  LayoutDashboard, 
  Map,
  Clock,
  Save
} from 'lucide-react';

const ManageBoardingPoints: React.FC = () => {
  const [points, setPoints] = useState<string[]>([]);
  const [newPoint, setNewPoint] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [hourlyRate, setHourlyRate] = useState<number>(250);
  const [loadingRate, setLoadingRate] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const savedPoints = localStorage.getItem('yatra_boarding_points');
    if (savedPoints) {
      setPoints(JSON.parse(savedPoints));
    } else {
      const defaults = [
        "Noida Sector 62 (Electronic City Metro)",
        "Noida Sector 18 (Atta Market)",
        "Noida City Center Metro",
        "Advant Navis (Sector 142)",
        "Botanical Garden Metro",
        "Pari Chowk (Greater Noida)"
      ];
      setPoints(defaults);
      localStorage.setItem('yatra_boarding_points', JSON.stringify(defaults));
    }

    const savedRate = localStorage.getItem('yatra_car_hourly_rate');
    if (savedRate) {
      setHourlyRate(Number(savedRate));
    }
  }, []);

  const savePoints = (updated: string[]) => {
    setPoints(updated);
    localStorage.setItem('yatra_boarding_points', JSON.stringify(updated));
  };

  const saveHourlyRate = () => {
    setLoadingRate(true);
    setTimeout(() => {
      localStorage.setItem('yatra_car_hourly_rate', hourlyRate.toString());
      setLoadingRate(false);
      toast.success('Hourly Rate Updated Globally');
    }, 800);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPoint.trim()) return;
    if (points.includes(newPoint.trim())) {
      toast.warn('Node already exists in manifest');
      return;
    }
    const updated = [newPoint.trim(), ...points];
    savePoints(updated);
    setNewPoint('');
    toast.success('Geographic Node Added');
  };

  const handleDelete = (point: string) => {
    if (!window.confirm(`Decommission node: ${point}?`)) return;
    const updated = points.filter(p => p !== point);
    savePoints(updated);
    toast.info('Node Decommissioned');
  };

  const filteredPoints = points.filter(p => 
    p.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <div className="container mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-[0.2em] mb-3">
              <LayoutDashboard size={14} /> Global Logistics
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Boarding Points</h1>
            <p className="text-slate-500 mt-2 font-medium text-lg">Manage pickup nodes and boarding manifests.</p>
          </div>
          
          <div className="flex gap-4">
             <div className="px-6 py-3 bg-white border border-slate-100 rounded-2xl shadow-sm text-slate-600 text-sm font-black flex items-center gap-3">
                <Map size={18} className="text-blue-600" /> {points.length} Active Nodes
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Section: Hourly Rates & Node Creation */}
          <div className="lg:col-span-4 space-y-8">
            {/* NEW: Hourly Rate Management */}
            <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 shadow-2xl shadow-slate-900/20 text-white">
              <h3 className="text-sm font-black text-blue-400 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                <Clock size={18} /> Operational Hourly Rates
              </h3>
              
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Per Hour Asset Fare</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400 font-black text-sm">₹</span>
                    <input 
                      type="number" 
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(Number(e.target.value))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-2xl pl-10 pr-4 py-4 text-sm font-black text-white focus:ring-4 focus:ring-blue-500/20 outline-none transition-all"
                    />
                  </div>
                </div>

                <button 
                  onClick={saveHourlyRate}
                  disabled={loadingRate}
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-600/30 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:bg-slate-700"
                >
                  {loadingRate ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <><Save size={18} /> Synchronize Rate</>
                  )}
                </button>
              </div>
            </div>

            {/* Node Creation Form */}
            <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                <Plus size={18} className="text-blue-600" /> New Node Deployment
              </h3>
              
              <form onSubmit={handleAdd} className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Location Label</label>
                  <div className="relative">
                    <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" />
                    <input 
                      type="text" 
                      value={newPoint}
                      onChange={(e) => setNewPoint(e.target.value)}
                      placeholder="e.g. Sector 15 Metro"
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-black focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 outline-none transition-all"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-slate-900 hover:bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  Deploy Node
                </button>
              </form>
            </div>

            <div className="bg-blue-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-blue-600/30">
               <p className="text-[10px] font-black uppercase tracking-[0.3em] mb-4 opacity-60">Operations Intelligence</p>
               <h4 className="text-xl font-black leading-tight mb-4">Route optimization is active for these points.</h4>
               <p className="text-sm font-medium opacity-80 leading-relaxed">Adding a node here will instantly update the global booking manifest for all bus services.</p>
            </div>
          </div>

          {/* Node Matrix List */}
          <div className="lg:col-span-8">
            <div className="bg-white border border-slate-100 rounded-[3rem] p-10 shadow-xl shadow-slate-200/50">
              <div className="flex items-center justify-between mb-10 border-b border-slate-100 pb-6">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">Active Logistics Network</h3>
                <div className="relative w-64">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input 
                    type="text" 
                    placeholder="Filter nodes..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-50 rounded-xl pl-11 pr-4 py-2.5 text-xs font-bold border-none outline-none focus:bg-slate-100 transition-all" 
                  />
                </div>
              </div>

              {filteredPoints.length === 0 ? (
                <div className="py-24 text-center text-slate-300 font-black uppercase tracking-widest text-xs italic bg-slate-50/50 rounded-[2rem] border-2 border-dashed border-slate-100">
                  No nodes detected in current view.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {filteredPoints.map((point, idx) => (
                    <div key={idx} className="group flex items-center justify-between p-6 bg-slate-50 hover:bg-white border border-transparent hover:border-slate-900 rounded-[2rem] transition-all duration-300">
                      <div className="flex items-center gap-6">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <MapPin size={20} />
                        </div>
                        <div>
                          <p className="text-lg font-black text-slate-900 group-hover:text-blue-600 transition-colors">{point}</p>
                          <div className="flex items-center gap-2 mt-1">
                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Zone A Deployment</span>
                             <div className="w-1 h-1 bg-slate-300 rounded-full" />
                             <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Operational</span>
                          </div>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => handleDelete(point)}
                        className="p-4 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"
                      >
                        <Trash2 size={20} />
                      </button>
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

export default ManageBoardingPoints;
