import { supabaseRest } from './supabaseClient';
export interface RentalPlan { id: number; name: string; vehicleCategoryId: number; kind: string; pricingBasis: string; baseFare: number; rate: number; includedKilometersPerDay: number; extraKilometerRate: number; driverAllowancePerDay: number; requiresDriver: boolean; tolls: string; fixedTolls: number; parking: string; fixedParking: number; customerTerms: string; active: boolean; revision: string }
export interface RentalTerms { name: string; kind: string; pricingBasis: string; startsAt: string; endsAt: string; chargeableDays: number; configuredKilometers: number | null; requiresDriver: boolean; tolls: string; parking: string; customerTerms: string; baseFare: number; rate: number; includedKilometersPerDay: number; extraKilometerRate: number; driverAllowancePerDay: number }
export const getRentalPlans = async (categoryId: number): Promise<RentalPlan[]> => {
  const rows = await supabaseRest<Array<{ id: number; name: string; vehicle_category_id: number; pricing_basis: string; rate_per_day: number; included_km_per_day: number; extra_km_rate: number; tolls: string; parking: string; customer_terms: string; active: boolean }>>(
    `rental_plans?vehicle_category_id=eq.${categoryId}&active=eq.true&select=*&order=id.asc`
  ).catch(() => []);
  return rows.map(r => ({
    id: r.id,
    name: r.name,
    vehicleCategoryId: r.vehicle_category_id,
    kind: 'Standard',
    pricingBasis: r.pricing_basis,
    baseFare: Number(r.rate_per_day || 0),
    rate: Number(r.rate_per_day || 0),
    includedKilometersPerDay: Number(r.included_km_per_day || 0),
    extraKilometerRate: Number(r.extra_km_rate || 0),
    driverAllowancePerDay: 0,
    requiresDriver: false,
    tolls: r.tolls,
    fixedTolls: 0,
    parking: r.parking,
    fixedParking: 0,
    customerTerms: r.customer_terms,
    active: r.active,
    revision: '',
  }));
};
