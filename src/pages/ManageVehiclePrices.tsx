import React, { useState, useEffect } from 'react';
import { getRoutePrices, addRoutePrice, deleteRoutePrice, getVehicleCategories } from '../api/inventory';
import type { RoutePrice, VehicleCategory } from '../types';
import { toast } from 'react-toastify';
import { 
  MapPin, 
  IndianRupee, 
  Trash2, 
  Plus, 
  ArrowRight, 
  LayoutDashboard, 
  Route, 
  Car,
  Search,
  MoreVertical
} from 'lucide-react';

const ManageVehiclePrices: React.FC = () => {
  const [routePrices, setRoutePrices] = useState<RoutePrice[]>([]);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    vehicleCategoryId: 0,
    fromLocation: '',
    toLocation: '',
    price: 0
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pricesRes, categoriesRes] = await Promise.all([
        getRoutePrices(),
        getVehicleCategories()
      ]);
      
      if (pricesRes.success) setRoutePrices(pricesRes.data);
      if (categoriesRes.success) setCategories(categoriesRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'vehicleCategoryId' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fromLocation || !formData.toLocation || formData.price <= 0 || formData.vehicleCategoryId === 0) {
      toast.warn('Fill all fields');
      return;
    }

    try {
      const response = await addRoutePrice(formData);
      if (response.success) {
        toast.success('Added');
        setFormData({ vehicleCategoryId: 0, fromLocation: '', toLocation: '', price: 0 });
        fetchData();
      }
    } catch (error) {
      toast.error('Failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete?')) return;
    try {
      const response = await deleteRoutePrice(id);
      if (response.success) {
        toast.success('Deleted');
        fetchData();
      }
    } catch (error) {
      toast.error('Failed');
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <div className="container mx-auto px-6 py-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-[0.2em] mb-3">
              <LayoutDashboard size={14} /> ERP Infrastructure
            </div>
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Route Pricing</h1>
            <p className="text-slate-500 mt-2 font-medium">Control fleet distribution and pricing matrix.</p>
          </div>
          
          <div className="flex gap-4">
             <div className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-600 text-sm font-bold flex items-center gap-2">
                <Route size={16} /> {routePrices.length} Active Routes
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Minimal Form */}
          <div className="lg:col-span-4 bg-slate-50/50 border border-slate-100 rounded-2xl p-8 sticky top-24">
            <h2 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-2">
              <Plus size={18} className="text-slate-900" /> New Price Point
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Asset Class</label>
                <select 
                  name="vehicleCategoryId" 
                  value={formData.vehicleCategoryId} 
                  onChange={handleInputChange}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-slate-900 outline-none transition-all cursor-pointer font-bold text-slate-700"
                >
                  <option value={0}>Choose Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Origin</label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input 
                      type="text" 
                      name="fromLocation" 
                      value={formData.fromLocation} 
                      onChange={handleInputChange}
                      placeholder="e.g. Delhi"
                      className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm focus:border-slate-900 outline-none transition-all font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Destination</label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                    <input 
                      type="text" 
                      name="toLocation" 
                      value={formData.toLocation} 
                      onChange={handleInputChange}
                      placeholder="e.g. Agra"
                      className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm focus:border-slate-900 outline-none transition-all font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Fixed Rate</label>
                <div className="relative">
                  <IndianRupee size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                  <input 
                    type="number" 
                    name="price" 
                    value={formData.price} 
                    onChange={handleInputChange}
                    placeholder="0.00"
                    className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm focus:border-slate-900 outline-none transition-all font-bold"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-4 shadow-lg shadow-slate-200"
              >
                Create Entry
              </button>
            </form>
          </div>

          {/* Minimal List */}
          <div className="lg:col-span-8">
            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
               <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">Active Matrix</h3>
               <div className="relative">
                 <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                 <input type="text" placeholder="Filter..." className="bg-slate-50 rounded-lg pl-9 pr-3 py-1.5 text-xs outline-none focus:bg-slate-100 transition-all border-none" />
               </div>
            </div>

            {loading ? (
              <div className="p-20 flex justify-center"><div className="w-8 h-8 border-2 border-slate-100 border-t-slate-900 rounded-full animate-spin" /></div>
            ) : routePrices.length === 0 ? (
              <div className="py-32 text-center text-slate-300 font-bold uppercase tracking-widest text-xs italic">System Empty</div>
            ) : (
              <div className="space-y-3">
                {routePrices.map(price => (
                  <div key={price.id} className="group bg-white border border-slate-100 hover:border-slate-900 p-5 rounded-2xl flex items-center justify-between transition-all">
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center font-black text-slate-400 text-sm">
                        {price.vehicleCategory?.name?.charAt(0) || 'V'}
                      </div>
                      <div>
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-1">{price.vehicleCategory?.name || 'Class Unknown'}</span>
                        <div className="flex items-center gap-3 font-bold text-slate-900">
                           {price.fromLocation} <ArrowRight size={14} className="text-slate-300" /> {price.toLocation}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-10">
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Unit Rate</span>
                        <span className="text-lg font-black text-slate-900 tracking-tighter">₹{price.price.toLocaleString()}</span>
                      </div>
                      <button 
                        onClick={() => handleDelete(price.id)}
                        className="p-2 text-slate-200 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageVehiclePrices;
