import { apiError, corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { getServiceClient, requireAuthenticatedUser } from '../_shared/supabase.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return apiError('Method not allowed', 405);

  try {
    const user = await requireAuthenticatedUser(req);
    if (!user) return apiError('Please sign in to pay for your booking.', 401);

    const keyId = Deno.env.get('RAZORPAY_KEY_ID');
    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    if (!keyId || !keySecret) {
      return apiError('Razorpay secrets are not configured on this project.', 503);
    }

    const { bookingId } = (await req.json()) as { bookingId?: string };
    if (!bookingId) return apiError('bookingId is required.', 400);

    const admin = getServiceClient();
    const { data: booking, error } = await admin
      .from('bookings')
      .select('id, user_id, total_amount, paid_amount, status, hold_expires_at')
      .eq('id', bookingId)
      .maybeSingle();

    if (error || !booking) return apiError('Booking not found.', 404);
    if (booking.user_id !== user.id) return apiError('Forbidden.', 403);

    if (booking.hold_expires_at && ['Pending', 'PaymentPending'].includes(booking.status)) {
      if (new Date(booking.hold_expires_at).getTime() < Date.now()) {
        return apiError('This reservation hold has expired. Please create a new booking.', 410);
      }
    }

    const balanceDue = Math.round((Number(booking.total_amount) - Number(booking.paid_amount)) * 100) / 100;
    if (balanceDue <= 0) return apiError('This booking is already paid in full.', 400);

    const amountPaise = Math.round(balanceDue * 100);
    const basicAuth = btoa(`${keyId}:${keySecret}`);

    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: booking.id.slice(0, 40),
        notes: { booking_id: booking.id, user_id: user.id },
      }),
    });

    if (!rzpResponse.ok) {
      const detail = await rzpResponse.text();
      return apiError(`Could not create Razorpay order: ${detail}`, 502);
    }

    const order = (await rzpResponse.json()) as { id: string; amount: number; currency: string };

    const { error: orderErr } = await admin.from('payment_orders').insert({
      booking_id: booking.id,
      user_id: user.id,
      razorpay_order_id: order.id,
      amount_paise: order.amount,
      currency: order.currency,
      status: 'Created',
    });
    if (orderErr) return apiError(orderErr.message, 500);

    await admin
      .from('bookings')
      .update({ razorpay_order_id: order.id, status: 'PaymentPending' })
      .eq('id', booking.id);

    return jsonResponse({
      success: true,
      message: 'Payment order created.',
      statusCode: 200,
      data: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        key: keyId,
        bookingId: booking.id,
      },
    });
  } catch (err) {
    return apiError(err instanceof Error ? err.message : 'Unexpected server error.', 500);
  }
});
