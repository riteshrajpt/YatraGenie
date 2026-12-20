import { apiError, corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { getServiceClient, requireAuthenticatedUser } from '../_shared/supabase.ts';

interface PassengerInput {
  fullName: string;
  age: number;
  gender: string;
  identityNumber?: string;
}

interface CreateBookingInput {
  entityType: 'Package' | 'Vehicle';
  entityId: number;
  travelDate: string;
  seatNumbersJson?: string;
  passengers?: PassengerInput[];
  fromLocation?: string;
  toLocation?: string;
  boardingPoint?: string;
}

const DEFAULT_HOLD_MINUTES = 20;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return apiError('Method not allowed', 405);

  try {
    const user = await requireAuthenticatedUser(req);
    if (!user) return apiError('Please sign in to create a booking.', 401);

    const body = (await req.json()) as CreateBookingInput;
    if (!['Package', 'Vehicle'].includes(body.entityType) || !Number.isInteger(body.entityId)) {
      return apiError('Invalid booking entity.', 400);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.travelDate || '')) {
      return apiError('Please choose a valid travel date (YYYY-MM-DD).', 400);
    }

    const admin = getServiceClient();

    // Check current availability through the aggregate RPC
    const { data: availability, error: availError } = await admin.rpc('get_booking_availability', {
      p_entity_type: body.entityType,
      p_entity_id: body.entityId,
      p_travel_date: body.travelDate,
    });
    if (availError) return apiError(availError.message, 400);

    let seatNumbers: string[] = [];
    let basePrice = 0;
    let securityDeposit = 0;
    const taxRate = Number(Deno.env.get('DEFAULT_TAX_RATE') || '0.05');

    if (body.entityType === 'Package') {
      const { data: pkg, error: pkgError } = await admin
        .from('packages')
        .select('id, base_price, max_capacity, is_available')
        .eq('id', body.entityId)
        .maybeSingle();

      if (pkgError || !pkg || !pkg.is_available) {
        return apiError('This package is unavailable for booking.', 404);
      }

      try {
        const parsed = JSON.parse(body.seatNumbersJson || '[]');
        seatNumbers = Array.isArray(parsed)
          ? Array.from(new Set(parsed.map((s) => String(s).trim()).filter(Boolean)))
          : [];
      } catch {
        return apiError('Invalid seat selection format.', 400);
      }

      if (seatNumbers.length < 1) {
        return apiError('Select at least one traveler place.', 400);
      }

      const occupied = new Set<string>((availability?.occupiedSeats as string[]) || []);
      const conflict = seatNumbers.find((seat) => occupied.has(seat));
      if (conflict) {
        return apiError(`Place ${conflict} is no longer available on this date.`, 409);
      }

      if (seatNumbers.length > pkg.max_capacity) {
        return apiError('Selected places exceed package capacity.', 400);
      }

      basePrice = Number(pkg.base_price) * seatNumbers.length;
    } else {
      const { data: vehicle, error: vehError } = await admin
        .from('vehicles')
        .select('id, category_id, is_available, vehicle_categories(security_deposit)')
        .eq('id', body.entityId)
        .maybeSingle();

      if (vehError || !vehicle || !vehicle.is_available) {
        return apiError('This vehicle is unavailable for booking.', 404);
      }
      if (availability?.isReserved) {
        return apiError('This vehicle is already reserved on the selected date.', 409);
      }
      if (!body.fromLocation || !body.toLocation) {
        return apiError('Please select a pickup and destination route.', 400);
      }

      const { data: route, error: routeError } = await admin
        .from('route_prices')
        .select('price')
        .eq('vehicle_category_id', vehicle.category_id)
        .eq('from_location', body.fromLocation)
        .eq('to_location', body.toLocation)
        .maybeSingle();

      if (routeError || !route) {
        return apiError('No route fare is configured for this vehicle category.', 400);
      }

      basePrice = Number(route.price);
      const cat = vehicle.vehicle_categories as { security_deposit?: number } | null;
      securityDeposit = Number(cat?.security_deposit || 0);
    }

    const taxAmount = Math.round(basePrice * taxRate * 100) / 100;
    const totalAmount = Math.round((basePrice + securityDeposit + taxAmount) * 100) / 100;
    const holdExpiresAt = new Date(Date.now() + DEFAULT_HOLD_MINUTES * 60 * 1000).toISOString();

    const { data: booking, error: insertError } = await admin
      .from('bookings')
      .insert({
        user_id: user.id,
        entity_type: body.entityType,
        entity_id: body.entityId,
        base_price: basePrice,
        extras_price: 0,
        security_deposit: securityDeposit,
        tax_amount: taxAmount,
        total_amount: totalAmount,
        paid_amount: 0,
        status: 'Pending',
        reservation_status: 'Held',
        payment_status: 'Unpaid',
        travel_date: body.travelDate,
        seat_numbers: seatNumbers,
        from_location: body.fromLocation || null,
        to_location: body.toLocation || null,
        boarding_point: body.boardingPoint || null,
        hold_expires_at: holdExpiresAt,
      })
      .select('*')
      .single();

    if (insertError || !booking) {
      return apiError(insertError?.message || 'Failed to save booking.', 500);
    }

    if (Array.isArray(body.passengers) && body.passengers.length > 0) {
      const passengerRows = body.passengers.map((p) => ({
        booking_id: booking.id,
        full_name: String(p.fullName || '').trim().slice(0, 150),
        age: Math.min(120, Math.max(0, Number(p.age) || 0)),
        gender: String(p.gender || 'Other').slice(0, 30),
        identity_number: p.identityNumber ? String(p.identityNumber).slice(0, 80) : null,
      }));
      const { error: passError } = await admin.from('booking_passengers').insert(passengerRows);
      if (passError) return apiError(passError.message, 500);
    }

    return jsonResponse(
      {
        success: true,
        message: 'Reservation created.',
        statusCode: 201,
        data: {
          id: booking.id,
          userId: booking.user_id,
          entityType: booking.entity_type,
          entityId: booking.entity_id,
          basePrice: Number(booking.base_price),
          extrasPrice: Number(booking.extras_price),
          securityDeposit: Number(booking.security_deposit),
          taxAmount: Number(booking.tax_amount),
          totalAmount: Number(booking.total_amount),
          paidAmount: Number(booking.paid_amount),
          balanceDue: Number(booking.total_amount) - Number(booking.paid_amount),
          status: booking.status,
          travelDate: booking.travel_date,
          seatNumbersJson: JSON.stringify(booking.seat_numbers || []),
          fromLocation: booking.from_location,
          toLocation: booking.to_location,
          boardingPoint: booking.boarding_point,
          holdExpiresAt: booking.hold_expires_at,
        },
      },
      201
    );
  } catch (err) {
    return apiError(err instanceof Error ? err.message : 'Unexpected server error.', 500);
  }
});
