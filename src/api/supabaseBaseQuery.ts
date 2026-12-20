import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import {
  supabaseRest,
  supabaseRestWithCount,
} from './supabaseClient';
import {
  sbGetBoardingPoints,
  sbGetDestinations,
  sbGetPackages,
  sbGetPublicSite,
} from './supabaseCore';

function parseArgs(args: string | FetchArgs): {
  url: string;
  method: string;
  params: Record<string, string>;
  body?: unknown;
} {
  if (typeof args === 'string') {
    const [path, qs] = args.split('?');
    const params: Record<string, string> = {};
    if (qs) new URLSearchParams(qs).forEach((v, k) => (params[k] = v));
    return { url: path, method: 'GET', params };
  }
  const [path, qs] = args.url.split('?');
  const params: Record<string, string> = {};
  if (qs) new URLSearchParams(qs).forEach((v, k) => (params[k] = v));
  if (args.params) {
    Object.entries(args.params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) params[k] = String(v);
    });
  }
  return { url: path, method: (args.method || 'GET').toUpperCase(), params, body: args.body };
}

function toError(err: unknown, status = 400): { error: FetchBaseQueryError } {
  const message = err instanceof Error ? err.message : 'Supabase request failed.';
  return { error: { status, data: { message } } };
}

export const supabaseBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  rawArgs
) => {
  const { url, method, params, body } = parseArgs(rawArgs);
  const path = url.replace(/^\/+/, '');
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.max(1, Math.min(100, Number(params.pageSize) || 25));
  const offset = (page - 1) * pageSize;

  try {
    // Public site CMS
    if (path === 'site' && method === 'GET') {
      return { data: await sbGetPublicSite() };
    }
    if (path === 'site/versions' && method === 'GET') {
      const rows = await supabaseRest<Array<Record<string, unknown>>>(
        'site_versions?select=id,version,state,effective_from,effective_to,revision,published_at&order=version.desc'
      );
      return {
        data: rows.map((r) => ({
          id: r.id,
          version: r.version,
          state: r.state,
          effectiveFrom: r.effective_from,
          effectiveTo: r.effective_to,
          revision: r.revision,
          publishedAt: r.published_at,
        })),
      };
    }

    // Platform permissions
    if (path === 'platform/permissions' && method === 'GET') {
      if (!window.yatraToken) return { data: { permissions: [], requiresMfaSetup: false } };
      const res = await supabaseRest<{ permissions: string[]; requiresMfaSetup?: boolean }>(
        'rpc/get_my_permissions',
        { method: 'POST', body: '{}' }
      );
      return { data: res };
    }

    // Audit history
    if (path === 'platform/audit' && method === 'GET') {
      const filter = params.entityId ? `&entity_id=eq.${encodeURIComponent(params.entityId)}` : '';
      const { items, totalCount } = await supabaseRestWithCount<Array<Record<string, unknown>>[number]>(
        `audit_events?select=*${filter}&order=created_at.desc&limit=${pageSize}&offset=${offset}`
      );
      return {
        data: {
          page,
          pageSize,
          totalCount,
          items: items.map((e) => ({
            id: e.id,
            createdAt: e.created_at,
            actorId: e.actor_id,
            action: e.action,
            entityType: e.entity_type,
            entityId: e.entity_id,
            reason: e.reason,
            evidenceJson: JSON.stringify(e.evidence_json || {}),
            correlationId: e.correlation_id,
          })),
        },
      };
    }

    // Discovery packages & filters
    if (path === 'discovery/filters' && method === 'GET') {
      const [destinationsRes, categories] = await Promise.all([
        sbGetDestinations(),
        supabaseRest<Array<Record<string, unknown>>>(
          'catalog_categories?active=eq.true&select=*&order=display_order.asc'
        ).catch(() => []),
      ]);
      return {
        data: {
          destinations: destinationsRes.data.map((d) => ({ id: d.id, name: d.name, region: d.region })),
          categories: categories.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            isTheme: Boolean(c.is_theme),
            active: Boolean(c.active),
            displayOrder: Number(c.display_order || 0),
          })),
          tourTypes: ['Group', 'Private', 'Family', 'Honeymoon', 'Weekend', 'Adventure', 'Pilgrimage'],
        },
      };
    }

    if (path === 'discovery/packages' && method === 'GET') {
      const filters: string[] = ['is_available=eq.true'];
      if (params.q) filters.push(`title=ilike.*${encodeURIComponent(params.q)}*`);
      if (params.destinationId) filters.push(`destination_id=eq.${encodeURIComponent(params.destinationId)}`);
      if (params.minPrice) filters.push(`base_price=gte.${encodeURIComponent(params.minPrice)}`);
      if (params.maxPrice) filters.push(`base_price=lte.${encodeURIComponent(params.maxPrice)}`);
      if (params.minimumDays) filters.push(`duration_days=gte.${encodeURIComponent(params.minimumDays)}`);
      if (params.maximumDays) filters.push(`duration_days=lte.${encodeURIComponent(params.maximumDays)}`);

      const orderMap: Record<string, string> = {
        'price-low': 'base_price.asc',
        'price-high': 'base_price.desc',
        duration: 'duration_days.asc',
        title: 'title.asc',
      };
      const order = orderMap[params.sort || 'title'] || 'title.asc';
      const query = `packages?${filters.join('&')}&select=*,destination:destinations(id,name,region,primary_image:media_assets(storage_url))&order=${order}&limit=${pageSize}&offset=${offset}`;
      const { items, totalCount } = await supabaseRestWithCount<Record<string, unknown>>(query);

      return {
        data: {
          page,
          pageSize,
          totalCount,
          items: items.map((p) => {
            const dest = p.destination as {
              id?: number;
              name?: string;
              region?: string;
              primary_image?: { storage_url?: string } | null;
            } | null;
            const days = Number(p.duration_days || 1);
            return {
              id: Number(p.id),
              title: String(p.title),
              description: String(p.description || ''),
              slug: (p.slug as string | null) ?? null,
              destinationId: dest?.id ?? null,
              destination: dest?.name ?? null,
              region: dest?.region ?? null,
              imageUrl: dest?.primary_image?.storage_url ?? null,
              days,
              nights: Math.max(0, days - 1),
              startingPrice: Number(p.base_price || 0),
              capacity: Number(p.max_capacity || 1),
              tourType: (p.category as string | null) || null,
              categoryId: null,
              nextDepartureAt: null,
            };
          }),
        },
      };
    }

    // Account profile
    if (path === 'account/profile' && method === 'GET') {
      const rows = await supabaseRest<Array<Record<string, unknown>>>('profiles?select=*&limit=1');
      const p = rows[0] || {};
      const fullName = String(p.user_name || '').split(' ');
      return {
        data: {
          email: String(p.email || ''),
          profile: {
            userId: String(p.id || ''),
            revision: String(p.revision || ''),
            firstName: fullName[0] || '',
            lastName: fullName.slice(1).join(' '),
            contactPhone: String(p.contact_phone || ''),
            address: String(p.address || ''),
            city: String(p.city || ''),
            state: String(p.state || ''),
            postalCode: String(p.postal_code || ''),
            travelPreferences: String(p.travel_preferences || ''),
            marketingConsent: Boolean(p.marketing_consent),
            emailNotifications: Boolean(p.email_notifications ?? true),
          },
        },
      };
    }

    if (path === 'account/profile' && method === 'PUT') {
      const b = body as Record<string, unknown>;
      const rows = await supabaseRest<Array<Record<string, unknown>>>(
        `profiles?id=eq.${encodeURIComponent(String(b.userId))}`,
        {
          method: 'PATCH',
          prefer: 'return=representation',
          body: JSON.stringify({
            user_name: `${b.firstName || ''} ${b.lastName || ''}`.trim(),
            contact_phone: b.contactPhone || '',
            address: b.address || '',
            city: b.city || '',
            state: b.state || '',
            postal_code: b.postalCode || '',
            travel_preferences: b.travelPreferences || '',
            marketing_consent: Boolean(b.marketingConsent),
            email_notifications: Boolean(b.emailNotifications),
          }),
        }
      );
      return { data: { ...b, revision: rows[0]?.revision || b.revision } };
    }

    // Saved travelers
    if (path === 'account/travelers' && method === 'GET') {
      const rows = await supabaseRest<Array<Record<string, unknown>>>(
        'saved_travelers?select=*&order=created_at.asc'
      );
      return {
        data: rows.map((t) => ({
          id: t.id,
          userId: t.user_id,
          revision: t.revision,
          fullName: t.full_name,
          age: t.age,
          gender: t.gender,
        })),
      };
    }

    if (path.startsWith('account/travelers/') && method === 'DELETE') {
      const id = path.split('/').pop()!;
      await supabaseRest(`saved_travelers?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
      return { data: undefined };
    }

    // Wishlist
    if (path === 'account/wishlist' && method === 'GET') {
      const { items, totalCount } = await supabaseRestWithCount<Record<string, unknown>>(
        `wishlists?select=package_id,saved_at,package:packages(id,title,is_available)&order=saved_at.desc&limit=${pageSize}&offset=${offset}`
      );
      return {
        data: {
          page,
          pageSize,
          totalCount,
          items: items.map((w) => {
            const p = w.package as { id: number; title: string; is_available: boolean };
            return {
              id: p.id,
              title: p.title,
              isAvailable: p.is_available,
              savedAt: String(w.saved_at),
            };
          }),
        },
      };
    }

    if (path.startsWith('account/wishlist/') && method === 'DELETE') {
      const id = path.split('/').pop()!;
      await supabaseRest(`wishlists?package_id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
      return { data: undefined };
    }

    // Customer notifications
    if (path === 'notifications' && method === 'GET') {
      const { items, totalCount } = await supabaseRestWithCount<Record<string, unknown>>(
        `customer_notifications?select=*&order=created_at.desc&limit=${pageSize}&offset=${offset}`
      );
      const unread = items.filter((n) => !n.read_at).length;
      return {
        data: {
          page,
          pageSize,
          totalCount,
          unread,
          items: items.map((n) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            link: n.link,
            createdAt: n.created_at,
            readAt: n.read_at,
          })),
        },
      };
    }

    if (path.startsWith('notifications/') && path.endsWith('/read') && method === 'POST') {
      const id = path.split('/')[1];
      await supabaseRest(`customer_notifications?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ read_at: new Date().toISOString() }),
      });
      return { data: undefined };
    }

    // Catalog helper passthroughs (for CatalogStudio/ProposalBuilder)
    if (path.endsWith('/api/Destinations')) {
      return { data: (await sbGetDestinations()).data };
    }
    if (path.endsWith('/api/MasterData/boarding-points')) {
      return { data: (await sbGetBoardingPoints()).data };
    }
    if (path.endsWith('/api/Inventory/packages')) {
      return { data: (await sbGetPackages()).data };
    }
    if (path === 'catalog/categories' && method === 'GET') {
      const rows = await supabaseRest<Array<Record<string, unknown>>>(
        'catalog_categories?select=*&order=display_order.asc'
      ).catch(() => []);
      return { data: rows };
    }

    // Support tickets list
    if (path === 'support' && method === 'GET') {
      const stateFilter = params.state ? `&state=eq.${encodeURIComponent(params.state)}` : '';
      const { items, totalCount } = await supabaseRestWithCount<Record<string, unknown>>(
        `support_tickets?select=*${stateFilter}&order=updated_at.desc&limit=${pageSize}&offset=${offset}`
      );
      return {
        data: {
          page,
          pageSize,
          totalCount,
          items: items.map((t) => ({
            id: t.id,
            subject: t.subject,
            state: t.state,
            bookingId: t.booking_id,
            assignedTo: t.assigned_to,
            createdAt: t.created_at,
            updatedAt: t.updated_at,
            revision: t.revision,
          })),
        },
      };
    }

    // Travel inquiries list
    if (path === 'crm/inquiries' && method === 'GET') {
      const { items, totalCount } = await supabaseRestWithCount<Record<string, unknown>>(
        `travel_inquiries?select=*&order=created_at.desc&limit=${pageSize}&offset=${offset}`
      );
      return {
        data: {
          page,
          pageSize,
          totalCount,
          items: items.map((i) => ({
            id: i.id,
            userId: i.user_id,
            origin: i.origin,
            preferredDestinations: i.preferred_destinations,
            travelDate: i.travel_date,
            returnDate: i.return_date,
            budget: Number(i.budget || 0),
            accommodationPreference: i.accommodation_preference,
            transportPreference: i.transport_preference,
            requirements: i.requirements,
            contactPhone: i.contact_phone,
            state: i.state,
            assignedTo: i.assigned_to,
            createdAt: i.created_at,
            updatedAt: i.updated_at,
            revision: i.revision,
            convertedBookingId: i.converted_booking_id,
            travelers: Array.isArray(i.travelers) ? i.travelers.length : 0,
          })),
        },
      };
    }

    // Policies list
    if (path === 'policies' && method === 'GET') {
      const kindFilter = params.kind ? `&kind=eq.${encodeURIComponent(params.kind)}` : '';
      const { items, totalCount } = await supabaseRestWithCount<Record<string, unknown>>(
        `policy_definitions?select=*,policy_versions(version,state)${kindFilter}&order=created_at.desc&limit=${pageSize}&offset=${offset}`
      );
      return {
        data: {
          page,
          pageSize,
          totalCount,
          items: items.map((d) => {
            const versions = (d.policy_versions as Array<{ version: number; state: string }>) || [];
            const latest = versions.sort((a, b) => b.version - a.version)[0];
            return {
              id: d.id,
              name: d.name,
              kind: d.kind,
              scope: d.scope,
              product: d.product,
              packageId: d.package_id,
              vehicleCategoryId: d.vehicle_category_id,
              vehicleId: d.vehicle_id,
              isArchived: Boolean(d.is_archived),
              latestVersion: latest?.version ?? 0,
              latestState: latest?.state ?? 'Draft',
            };
          }),
        },
      };
    }

    return toError(new Error(`Supabase adapter endpoint not implemented yet: ${method} /${path}`), 501);
  } catch (err) {
    return toError(err, 500);
  }
};
