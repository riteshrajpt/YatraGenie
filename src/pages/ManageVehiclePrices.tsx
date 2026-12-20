import React, { useState, useEffect } from 'react';
import {
  getRoutePrices,
  addRoutePrice,
  deleteRoutePrice,
  getVehicleCategories,
  updateVehicleCategory,
} from '../api/inventory';
import { errorMessage } from '../api/errors';
import type { RoutePrice, VehicleCategory } from '../types';
import { toast } from 'react-toastify';
import { Trash2, ArrowRight, Route, Search, Settings2, Save, Plus } from 'lucide-react';

const ManageVehiclePrices: React.FC = () => {
  const [routePrices, setRoutePrices] = useState<RoutePrice[]>([]);
  const [categories, setCategories] = useState<VehicleCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [newRoute, setNewRoute] = useState({
    vehicleCategoryId: 0,
    fromLocation: '',
    toLocation: '',
    price: 0,
  });
  const [savingRoute, setSavingRoute] = useState(false);
  const [filterText, setFilterText] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pricesRes, catsRes] = await Promise.all([
        getRoutePrices(),
        getVehicleCategories(),
      ]);

      if (pricesRes.success) setRoutePrices(pricesRes.data);
      if (catsRes.success) setCategories(catsRes.data);
    } catch {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([getRoutePrices(), getVehicleCategories()])
      .then(([prices, cats]) => {
        setRoutePrices(prices.data);
        setCategories(cats.data);
      })
      .catch((error) => toast.error(errorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  async function saveRoute(event: React.FormEvent) {
    event.preventDefault();
    setSavingRoute(true);
    try {
      await addRoutePrice(newRoute);
      setNewRoute({ vehicleCategoryId: 0, fromLocation: '', toLocation: '', price: 0 });
      await fetchData();
      toast.success('Route saved.');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSavingRoute(false);
    }
  }

  const handleRateChange = (catId: number, field: keyof VehicleCategory, value: string) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === catId ? { ...cat, [field]: Number(value) } : cat))
    );
  };

  const saveCategoryRates = async (category: VehicleCategory) => {
    try {
      setUpdatingId(category.id);
      const res = await updateVehicleCategory(category.id, category);
      if (res.success) {
        toast.success(`${category.name} rates updated`);
      }
    } catch {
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
    } catch {
      toast.error('Deletion failed');
    }
  };

  const filteredRoutes = routePrices.filter((p) => {
    const query = filterText.trim().toLowerCase();
    if (!query) return true;
    return `${p.vehicleCategory?.name || ''} ${p.fromLocation} ${p.toLocation}`
      .toLowerCase()
      .includes(query);
  });

  return (
    <div className="erp-workspace">
      <div className="erp-heading">
        <div>
          <p className="erp-eyebrow">Fleet Pricing</p>
          <h1>Vehicle pricing</h1>
          <p>Manage base category rates and fixed route fares.</p>
        </div>
      </div>

      {/* Add Route Form */}
      <form onSubmit={saveRoute} className="erp-card">
        <h2 className="flex items-center gap-2">
          <Plus size={18} className="text-blue-600" />
          Add fixed route
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <label className="erp-field">
            Category
            <select
              aria-label="Vehicle category"
              required
              value={newRoute.vehicleCategoryId || ''}
              onChange={(e) =>
                setNewRoute((p) => ({ ...p, vehicleCategoryId: Number(e.target.value) }))
              }
            >
              <option value="">Choose category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="erp-field">
            Pickup
            <input
              aria-label="Pickup"
              required
              maxLength={200}
              placeholder="Pickup city"
              value={newRoute.fromLocation}
              onChange={(e) => setNewRoute((p) => ({ ...p, fromLocation: e.target.value }))}
            />
          </label>
          <label className="erp-field">
            Destination
            <input
              aria-label="Destination"
              required
              maxLength={200}
              placeholder="Destination city"
              value={newRoute.toLocation}
              onChange={(e) => setNewRoute((p) => ({ ...p, toLocation: e.target.value }))}
            />
          </label>
          <label className="erp-field">
            Fare (INR)
            <input
              aria-label="Route fare INR"
              required
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0"
              value={newRoute.price}
              onChange={(e) => setNewRoute((p) => ({ ...p, price: Number(e.target.value) }))}
            />
          </label>
          <button disabled={savingRoute} className="erp-button h-[42px]">
            {savingRoute ? 'Saving…' : 'Add route'}
          </button>
        </div>
      </form>

      {/* Base Rates */}
      <section className="mb-8">
        <div className="flex items-center gap-2.5 mb-4">
          <Settings2 size={18} className="text-blue-600" />
          <h2 className="text-lg font-bold text-[#13243b]">Category base rates</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="erp-card !mb-0 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 border border-blue-100 rounded-xl flex items-center justify-center font-bold text-sm">
                    {cat.name.charAt(0)}
                  </div>
                  <h3 className="text-base font-bold text-[#13243b] !m-0">{cat.name}</h3>
                </div>
                <span className="erp-state Active">Live</span>
              </div>

              <div className="space-y-3">
                <label className="erp-field">
                  Daily base rate (INR)
                  <input
                    type="number"
                    value={cat.baseRatePerDay}
                    onChange={(e) => handleRateChange(cat.id, 'baseRatePerDay', e.target.value)}
                  />
                </label>

                <label className="erp-field">
                  Per km fare (INR)
                  <input
                    type="number"
                    value={cat.baseRatePerKm}
                    onChange={(e) => handleRateChange(cat.id, 'baseRatePerKm', e.target.value)}
                  />
                </label>
              </div>

              <button
                onClick={() => saveCategoryRates(cat)}
                disabled={updatingId === cat.id}
                className="erp-button w-full mt-auto"
              >
                {updatingId === cat.id ? (
                  'Saving…'
                ) : (
                  <>
                    <Save size={15} /> Save rates
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Fixed Route Matrix */}
      <section className="erp-card">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <h2 className="!m-0 flex items-center gap-2">
            <Route size={18} className="text-blue-600" />
            Fixed route fares
          </h2>
          <div className="relative w-full sm:w-64">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              placeholder="Filter routes…"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className="erp-search !pl-9 !py-2 !text-sm"
            />
          </div>
        </div>

        {loading ? (
          <div className="yg-page-loader !min-h-[160px]" role="status">
            <span className="yg-spinner" aria-hidden="true" />
            Loading routes…
          </div>
        ) : filteredRoutes.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
            {filterText ? 'No routes match your filter.' : 'No fixed routes added yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredRoutes.map((price) => (
              <div
                key={price.id}
                className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:bg-white hover:border-slate-300 transition-all"
              >
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-blue-600 block mb-0.5">
                    {price.vehicleCategory?.name || 'Vehicle'}
                  </span>
                  <div className="flex items-center gap-2 font-semibold text-sm text-[#13243b] flex-wrap">
                    <span>{price.fromLocation}</span>
                    <ArrowRight size={14} className="text-slate-400 shrink-0" />
                    <span>{price.toLocation}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-base font-bold text-[#13243b]">
                    ₹{price.price.toLocaleString('en-IN')}
                  </span>
                  <button
                    onClick={() => handleDelete(price.id)}
                    aria-label={`Delete route ${price.fromLocation} to ${price.toLocation}`}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default ManageVehiclePrices;
