import { supabaseRest, supabaseRestWithCount } from './supabaseClient';
import type { Page } from './enterprise';
export interface PartnerProfile { id: string; revision: string; kind: 'Agent' | 'Supplier'; state: string; businessName: string; contactName: string; email: string; phone: string; address: string; gstin?: string | null }
export interface PartnerInput { kind: 'Agent' | 'Supplier'; businessName: string; contactName: string; email: string; phone: string; address: string; gstin?: string; portalUserId?: string }
export interface PartnerContract { id: string; revision: string; version: number; product: 'Package' | 'Vehicle'; entityId: number; state: string; name: string; terms: string; baseFare: number; commissionPercent: number; effectiveFrom: string; effectiveTo: string }
export interface PartnerDetail { profile: PartnerProfile; contracts: PartnerContract[]; ledger: { id: string; bookingId: string; kind: string; amount: number; reason: string; createdAt: string }[]; settlements: { id: string; revision: string; state: string; amount: number; reason: string; paymentReference?: string | null; createdAt: string }[]; allocations: { id: string; revision: string; bookingId: string; service: string; quantity: number; unitRate: number; completed: boolean; cancelled: boolean }[]; bookings: { id: string; entityType: string; entityId: number; travelDate: string; status: string; tripStatus: string }[]; reporting: { totalAccrued: number; totalPaid: number; outstanding: number }; page: number; pageSize: number; ledgerCount: number; bookingCount: number; allocationCount: number }
const mapPartner = (r: Record<string, unknown>): PartnerProfile => {
  const details = (r.details || {}) as Record<string, string>;
  return {
    id: String(r.id),
    revision: String(r.revision || ''),
    kind: (r.kind as 'Agent' | 'Supplier') || 'Agent',
    state: String(r.state || 'Pending'),
    businessName: String(r.business_name || ''),
    contactName: details.contactName || '',
    email: String(r.contact_email || ''),
    phone: String(r.contact_phone || ''),
    address: details.address || '',
    gstin: details.gstin || null,
  };
};
export const partnerList = async (staff = false, page = 1): Promise<Page<PartnerProfile>> => {
  void staff;
  const pageSize = 25;
  const offset = (Math.max(1, page) - 1) * pageSize;
  const { items, totalCount } = await supabaseRestWithCount<Record<string, unknown>>(
    `partners?select=*&order=created_at.desc&limit=${pageSize}&offset=${offset}`
  );
  return { page, pageSize, totalCount, items: items.map(mapPartner) };
};
export const partnerDetails = async (id: string, page = 1): Promise<PartnerDetail> => {
  const [rows, contracts] = await Promise.all([
    supabaseRest<Array<Record<string, unknown>>>(`partners?id=eq.${encodeURIComponent(id)}&select=*&limit=1`),
    supabaseRest<Array<Record<string, unknown>>>(`partner_contracts?partner_id=eq.${encodeURIComponent(id)}&select=*&order=version.desc`).catch(() => []),
  ]);
  if (!rows[0]) throw new Error('Partner not found.');
  return {
    profile: mapPartner(rows[0]),
    contracts: contracts.map(c => ({
      id: String(c.id),
      revision: String(c.revision || ''),
      version: Number(c.version || 1),
      product: 'Package',
      entityId: 0,
      state: String(c.state || 'Draft'),
      name: `Contract v${c.version || 1}`,
      terms: String(c.terms || ''),
      baseFare: 0,
      commissionPercent: Number(c.commission_percent || 0),
      effectiveFrom: String(c.effective_from || ''),
      effectiveTo: String(c.effective_to || ''),
    })),
    ledger: [],
    settlements: [],
    allocations: [],
    bookings: [],
    reporting: { totalAccrued: 0, totalPaid: 0, outstanding: 0 },
    page,
    pageSize: 25,
    ledgerCount: 0,
    bookingCount: 0,
    allocationCount: 0,
  };
};
