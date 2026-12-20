import { apiError, corsHeaders, jsonResponse } from '../_shared/cors.ts';
import {
  getServiceClient,
  hmacSha256Hex,
  requireAuthenticatedUser,
  timingSafeEqualHex,
} from '../_shared/supabase.ts';

interface VerifyInput {
  bookingId: string;
  orderId: string;
  paymentId: string;
  signature: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return apiError('Method not allowed', 405);

  try {
    const user = await requireAuthenticatedUser(req);
    if (!user) return apiError('Please sign in to verify payment.', 401);

    const keySecret = Deno.env.get('RAZORPAY_KEY_SECRET');
    if (!keySecret) return apiError('Razorpay secret is not configured.', 503);

    const body = (await req.json()) as VerifyInput;
    if (!body.bookingId || !body.orderId || !body.paymentId || !body.signature) {
      return apiError('Missing payment verification fields.', 400);
    }

    const expected = await hmacSha256Hex(keySecret, `${body.orderId}|${body.paymentId}`);
    if (!timingSafeEqualHex(expected.toLowerCase(), body.signature.toLowerCase())) {
      return apiError('Invalid Razorpay payment signature.', 400);
    }

    const admin = getServiceClient();
    const { data: order, error: orderError } = await admin
      .from('payment_orders')
      .select('id, booking_id, user_id, amount_paise, status')
      .eq('razorpay_order_id', body.orderId)
      .eq('booking_id', body.bookingId)
      .maybeSingle();

    if (orderError || !order) return apiError('Payment order not found.', 404);
    if (order.user_id !== user.id) return apiError('Forbidden.', 403);

    const capturedInr = Number(order.amount_paise) / 100;

    if (order.status !== 'Captured') {
      await admin
        .from('payment_orders')
        .update({
          status: 'Captured',
          razorpay_payment_id: body.paymentId,
          verified_at: new Date().toISOString(),
        })
        .eq('id', order.id);
    }

    const { data: booking } = await admin
      .from('bookings')
      .select('*')
      .eq('id', body.bookingId)
      .single();

    if (!booking) return apiError('Booking not found.', 404);

    const newPaid = order.status === 'Captured'
      ? Number(booking.paid_amount)
      : Math.round((Number(booking.paid_amount) + capturedInr) * 100) / 100;
    const isFull = newPaid + 0.01 >= Number(booking.total_amount);
    const nextStatus = isFull ? 'Confirmed' : 'Partial';

    const { data: updated, error: updateError } = await admin
      .from('bookings')
      .update({
        paid_amount: newPaid,
        status: nextStatus,
        reservation_status: 'Confirmed',
        payment_status: isFull ? 'Paid' : 'Partial',
      })
      .eq('id', booking.id)
      .select('*')
      .single();

    if (updateError || !updated) return apiError(updateError?.message || 'Could not update booking.', 500);

    return jsonResponse({
      success: true,
      message: isFull ? 'Payment verified. Booking confirmed.' : 'Advance payment verified.',
      statusCode: 200,
      data: {
        id: updated.id,
        userId: updated.user_id,
        entityType: updated.entity_type,
        entityId: updated.entity_id,
        basePrice: Number(updated.base_price),
        extrasPrice: Number(updated.extras_price),
        securityDeposit: Number(updated.security_deposit),
        taxAmount: Number(updated.tax_amount),
        totalAmount: Number(updated.total_amount),
        paidAmount: Number(updated.paid_amount),
        balanceDue: Math.max(0, Number(updated.total_amount) - Number(updated.paid_amount)),
        status: updated.status,
        travelDate: updated.travel_date,
        seatNumbersJson: JSON.stringify(updated.seat_numbers || []),
        razorpayOrderId: updated.razorpay_order_id,
      },
    });
  } catch (err) {
    return apiError(err instanceof Error ? err.message : 'Unexpected server error.', 500);
  }
});
