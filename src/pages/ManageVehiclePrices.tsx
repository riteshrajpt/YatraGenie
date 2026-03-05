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
  Search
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

        <div className="grid grid-cols-1 gap-10 items-start">
          {/* Minimal List */}
          <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-xl shadow-slate-200/50">
            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
               <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">Active Price Matrix</h3>
               <div className="relative">
                 <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                 <input type="text" placeholder="Filter Routes..." className="bg-slate-50 rounded-lg pl-9 pr-3 py-1.5 text-xs outline-none focus:bg-slate-100 transition-all border-none font-bold" />
               </div>
            </div>

            {loading ? (
              <div className="p-20 flex justify-center"><div className="w-8 h-8 border-2 border-slate-100 border-t-slate-900 rounded-full animate-spin" /></div>
            ) : routePrices.length === 0 ? (
              <div className="py-32 text-center text-slate-300 font-bold uppercase tracking-widest text-xs italic">No price data deployed.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {routePrices.map(price => (
                  <div key={price.id} className="group bg-white border border-slate-100 hover:border-slate-900 p-6 rounded-3xl flex items-center justify-between transition-all hover:shadow-xl hover:shadow-slate-200/50">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center font-black text-blue-600 text-lg shadow-inner">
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
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Deployment Rate</span>
                        <span className="text-2xl font-black text-slate-900 tracking-tighter">₹{price.price.toLocaleString()}</span>
                      </div>
                      <button 
                        onClick={() => handleDelete(price.id)}
                        className="p-3 bg-red-50 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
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
