import React, { useState, useEffect } from 'react';
import { getPackages, addPackage, deletePackage } from '../api/inventory';
import type { TravelPackage } from '../types';
import { toast } from 'react-toastify';
import { 
  Package, 
  Trash2, 
  IndianRupee, 
  Clock, 
  Users, 
  XCircle,
  Search,
  Sparkles,
  Zap,
  Globe,
  Settings2,
  ImagePlus,
  Loader2
} from 'lucide-react';

const ManagePackages: React.FC = () => {
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState<TravelPackage>({
    id: 0,
    title: '',
    description: '',
    category: '',
    basePrice: 0,
    durationDays: 0,
    maxCapacity: 0,
    isAvailable: true,
    destinationId: 0,
    destination: {
      id: 0,
      name: '',
      description: '',
      region: '',
      primaryImageId: 0,
      primaryImage: {
        id: 0,
        fileName: '',
        storageUrl: '',
        entityType: 'Destination',
        entityId: '0',
        isPrimary: true
      }
    },
    highlightsJson: '',
    highlights: []
  });

  const dummyCategories = [
    "Adventure",
    "Honeymoon",
    "Luxury",
    "Spiritual",
    "Family",
    "Solo Trip",
    "Corporate",
    "Nature & Wildlife"
  ];

  const [newHighlight, setNewHighlight] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await getPackages();
      if (response.success) setPackages(response.data);
    } catch (error) {
      toast.error('Sync failed');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const handleDestinationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      destination: {
        ...prev.destination!,
        [name]: value
      }
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      // Simulate API Upload Delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const localUrl = URL.createObjectURL(file);
      setImagePreview(localUrl);
      
      setFormData(prev => ({
        ...prev,
        destination: {
          ...prev.destination!,
          primaryImage: {
            ...prev.destination!.primaryImage!,
            storageUrl: localUrl,
            fileName: file.name
          }
        }
      }));
      toast.success('Asset synced to cluster');
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const toggleAvailability = () => {
    setFormData(prev => ({ ...prev, isAvailable: !prev.isAvailable }));
  };

  const addHighlight = () => {
    if (!newHighlight.trim()) return;
    setFormData(prev => ({
      ...prev,
      highlights: [...(prev.highlights || []), newHighlight.trim()]
    }));
    setNewHighlight('');
  };

  const removeHighlight = (index: number) => {
    setFormData(prev => ({
      ...prev,
      highlights: prev.highlights?.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || formData.basePrice <= 0) {
      toast.warn('Basic specifications required');
      return;
    }

    try {
      // Sync highlightsJson with the highlights array as per curl req
      const payload = {
        ...formData,
        highlightsJson: JSON.stringify(formData.highlights || [])
      };

      const response = await addPackage(payload);
      if (response.success) {
        toast.success('Package Live on YatraGenie!');
        
        // Cleanup local blob URL if exists
        if (imagePreview) URL.revokeObjectURL(imagePreview);
        setImagePreview(null);
        setUploading(false);

        setFormData({
          id: 0,
          title: '',
          description: '',
          category: '',
          basePrice: 0,
          durationDays: 0,
          maxCapacity: 0,
          isAvailable: true,
          destinationId: 0,
          destination: {
            id: 0,
            name: '',
            description: '',
            region: '',
            primaryImageId: 0,
            primaryImage: {
              id: 0,
              fileName: '',
              storageUrl: '',
              entityType: 'Destination',
              entityId: '0',
              isPrimary: true
            }
          },
          highlightsJson: '',
          highlights: []
        });
        fetchData();
      }
    } catch (error) {
      toast.error('Package creation failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Confirm Deletion?')) return;
    try {
      const response = await deletePackage(id);
      if (response.success) {
        toast.success('Package Removed');
        fetchData();
      }
    } catch (error) {
      toast.error('Sync Error');
    }
  };

  return (
    <div className="bg-[#fcfcfd] min-h-screen">
      <div className="container mx-auto px-6 py-12">
        
        {/* Modern Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-16">
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-blue-600 font-black text-[10px] uppercase tracking-[0.3em]">
              <Globe size={14} className="animate-spin-slow" /> Global Inventory Command
            </div>
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Product Control.</h1>
            <p className="text-slate-500 font-medium max-w-md">Design and deploy high-conversion travel experiences to the YatraGenie global marketplace.</p>
          </div>
          
          <div className="flex gap-4">
             <div className="bg-white px-6 py-4 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600"><Package size={24} /></div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Units</p>
                  <p className="text-xl font-black text-slate-900 leading-none">{packages.length}</p>
                </div>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
          
          {/* Create Package Console */}
          <div className="xl:col-span-5">
            <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/10 border border-slate-100 p-10 sticky top-24">
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                  <Sparkles className="text-blue-600 fill-blue-600" size={24} /> Create Package
                </h2>
                <button 
                  onClick={toggleAvailability}
                  className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${formData.isAvailable ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}
                >
                  {formData.isAvailable ? 'Status: Active' : 'Status: Offline'}
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* ID & Title */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="space-y-2 md:col-span-1 text-sm font-bold">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Asset ID</label>
                    <input 
                      type="number" 
                      name="id" 
                      value={formData.id} 
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-mono"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-3 text-sm font-bold">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Marketing Title</label>
                    <input 
                      type="text" 
                      name="title" 
                      value={formData.title} 
                      onChange={handleInputChange}
                      placeholder="e.g. Swiss Alps Expedition"
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2 text-sm font-bold">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Product Category</label>
                  <select 
                    name="category" 
                    value={formData.category} 
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all cursor-pointer"
                  >
                    <option value="">Select Category...</option>
                    {dummyCategories.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Destination Sub-Matrix */}
                <div className="bg-slate-50/50 p-8 rounded-[2rem] border border-slate-100 space-y-6">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Geographic Deployment</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 text-sm font-bold">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Target Locale</label>
                      <input 
                        type="text" 
                        name="name" 
                        value={formData.destination?.name} 
                        onChange={handleDestinationChange}
                        placeholder="e.g. Santorini"
                        className="w-full bg-white border border-slate-100 rounded-xl px-4 py-3 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all" 
                      />
                    </div>
                    <div className="space-y-2 text-sm font-bold">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Operational Region</label>
                      <input 
                        type="text" 
                        name="region" 
                        value={formData.destination?.region} 
                        onChange={handleDestinationChange}
                        placeholder="e.g. Europe"
                        className="w-full bg-white border border-slate-100 rounded-xl px-4 py-3 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all" 
                      />
                    </div>
                  </div>

                  <div className="space-y-2 text-sm font-bold">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Destination Hero Image</label>
                    <div className="relative group">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden" 
                        id="hero-upload"
                      />
                      <label 
                        htmlFor="hero-upload"
                        className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-3xl cursor-pointer transition-all overflow-hidden relative ${uploading ? 'bg-slate-50 border-blue-200' : 'bg-white border-slate-100 hover:border-blue-400 hover:bg-blue-50'}`}
                      >
                        {uploading ? (
                          <div className="flex flex-col items-center gap-3">
                            <Loader2 size={32} className="text-blue-600 animate-spin" />
                            <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Uploading to Cluster...</span>
                          </div>
                        ) : imagePreview ? (
                          <>
                            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-sm">
                               <div className="flex flex-col items-center gap-2">
                                  <ImagePlus size={24} className="text-white" />
                                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Replace Asset</span>
                               </div>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-col items-center gap-4 text-slate-400">
                            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                               <ImagePlus size={24} />
                            </div>
                            <div className="text-center px-4">
                               <p className="text-xs font-black uppercase tracking-widest mb-1">Upload Visual Asset</p>
                               <p className="text-[9px] font-medium opacity-60">High-resolution JPG, PNG or WebP</p>
                            </div>
                          </div>
                        )}
                      </label>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm font-bold">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Value Proposition (Description)</label>
                  <textarea 
                    name="description" 
                    value={formData.description} 
                    onChange={handleInputChange}
                    placeholder="Enter persuasive package details..."
                    rows={3}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-slate-600 font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2 text-sm font-bold">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1"><IndianRupee size={10}/> Base Price</label>
                    <input 
                      type="number" 
                      name="basePrice" 
                      value={formData.basePrice} 
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-black text-blue-600"
                    />
                  </div>
                  <div className="space-y-2 text-sm font-bold">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1"><Clock size={10}/> Days</label>
                    <input 
                      type="number" 
                      name="durationDays" 
                      value={formData.durationDays} 
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2 text-sm font-bold">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1"><Users size={10}/> Max Pax</label>
                    <input 
                      type="number" 
                      name="maxCapacity" 
                      value={formData.maxCapacity} 
                      onChange={handleInputChange}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Dynamic Highlights */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Trip Highlights Matrix</label>
                  <div className="flex gap-3">
                    <input 
                      type="text" 
                      value={newHighlight}
                      onChange={(e) => setNewHighlight(e.target.value)}
                      placeholder="Add attraction..."
                      className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3 text-xs font-bold outline-none focus:border-blue-600 transition-all"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHighlight())}
                    />
                    <button type="button" onClick={addHighlight} className="bg-slate-900 text-white px-6 rounded-2xl font-black text-xs uppercase tracking-widest transition-transform active:scale-95">Add</button>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 pt-2">
                     {formData.highlights?.map((h, i) => (
                       <div key={i} className="bg-blue-50 text-blue-600 border border-blue-100 px-4 py-2 rounded-xl flex items-center gap-2 group animate-in zoom-in duration-300 shadow-sm">
                          <span className="font-black text-[10px] uppercase tracking-wider">{h}</span>
                          <button type="button" onClick={() => removeHighlight(i)} className="text-blue-300 hover:text-red-500 transition-colors"><XCircle size={14} /></button>
                       </div>
                     ))}
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-[2rem] transition-all shadow-2xl shadow-blue-600/20 mt-6 flex items-center justify-center gap-3 active:scale-95 text-lg"
                >
                  <Zap size={20} className="fill-white" /> Publish Package
                </button>
              </form>
            </div>
          </div>

          {/* Master Inventory List */}
          <div className="xl:col-span-7 space-y-10">
            <div className="flex items-center justify-between border-b border-slate-100 pb-6">
               <div className="flex items-center gap-3">
                 <h3 className="text-xl font-black text-slate-900 tracking-tight">Active Matrix</h3>
                 <span className="px-2 py-0.5 bg-slate-100 rounded-md text-[9px] font-black text-slate-400 uppercase tracking-widest">Realtime Sync</span>
               </div>
               <div className="relative">
                 <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                 <input type="text" placeholder="Search Inventory..." className="bg-white border border-slate-100 rounded-[1.5rem] pl-11 pr-4 py-3 text-xs font-bold outline-none focus:ring-4 focus:ring-blue-500/5 transition-all w-64" />
               </div>
            </div>

            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-4">
                <div className="w-10 h-10 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Querying Cluster...</p>
              </div>
            ) : packages.length === 0 ? (
              <div className="py-40 text-center">
                 <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6"><Package size={32} className="text-slate-200" /></div>
                 <p className="text-slate-300 font-black uppercase tracking-[0.3em] text-xs">No Data Available</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {packages.map(pkg => (
                  <div key={pkg.id} className="bg-white border border-slate-100 rounded-[2.5rem] p-8 hover:shadow-2xl hover:shadow-blue-900/5 transition-all group relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity"><Package size={120} /></div>
                    
                    <div className="flex flex-col md:flex-row justify-between gap-6 relative z-10">
                      <div className="space-y-4 flex-1">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${pkg.isAvailable ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]' : 'bg-red-500'}`} />
                          <h4 className="text-2xl font-black text-slate-900 tracking-tighter">{pkg.title}</h4>
                          <span className="text-[10px] font-black text-slate-300 bg-slate-50 px-2 py-0.5 rounded italic">ID: {pkg.id}</span>
                        </div>
                        
                        <div className="flex items-center gap-6">
                           <div className="flex flex-col">
                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Timeframe</span>
                             <span className="text-xs font-black text-slate-700 flex items-center gap-1.5"><Clock size={12} className="text-blue-600" /> {pkg.durationDays} Days</span>
                           </div>
                           <div className="flex flex-col">
                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Max Pax</span>
                             <span className="text-xs font-black text-slate-700 flex items-center gap-1.5"><Users size={12} className="text-blue-600" /> {pkg.maxCapacity} Seats</span>
                           </div>
                           <div className="flex flex-col">
                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Commercials</span>
                             <span className="text-xs font-black text-blue-600 flex items-center gap-1">₹{pkg.basePrice.toLocaleString()}</span>
                           </div>
                        </div>

                        <p className="text-sm text-slate-500 font-medium line-clamp-2 leading-relaxed pr-12">{pkg.description}</p>
                      </div>

                      <div className="flex md:flex-col items-center justify-center gap-3">
                         <button className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center hover:bg-blue-50 hover:text-blue-600 transition-all shadow-sm"><Settings2 size={20} /></button>
                         <button onClick={() => handleDelete(pkg.id)} className="w-12 h-12 bg-red-50 text-red-400 rounded-2xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"><Trash2 size={20} /></button>
                      </div>
                    </div>

                    {/* Highlights Matrix View */}
                    <div className="mt-8 flex flex-wrap gap-2">
                       {pkg.highlights?.map((h, i) => (
                         <span key={i} className="text-[9px] font-black text-slate-400 bg-slate-50 border border-slate-100 px-3 py-1 rounded-lg uppercase tracking-wider">{h}</span>
                       ))}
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

export default ManagePackages;
