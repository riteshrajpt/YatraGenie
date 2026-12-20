import { apiError, jsonResponse } from '../_shared/cors.ts';
import { getServiceClient, hmacSha256Hex, timingSafeEqualHex } from '../_shared/supabase.ts';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return apiError('Method not allowed', 405);

  const webhookSecret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET');
  if (!webhookSecret) return apiError('Webhook secret not configured.', 503);

  const signature = req.headers.get('x-razorpay-signature');
  if (!signature) return apiError('Missing signature header.', 400);

  const rawBody = await req.text();
  const expected = await hmacSha256Hex(webhookSecret, rawBody);
  if (!timingSafeEqualHex(expected.toLowerCase(), signature.toLowerCase())) {
    return apiError('Invalid webhook signature.', 401);
  }

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            amount?: number;
          };
        };
      };
    };

    const payment = event.payload?.payment?.entity;
    if (!payment?.order_id || !payment.id) {
      return jsonResponse({ received: true, ignored: true });
    }

    const admin = getServiceClient();

    if (event.event === 'payment.captured') {
      const { data: order } = await admin
        .from('payment_orders')
        .select('id, booking_id, amount_paise, status')
        .eq('razorpay_order_id', payment.order_id)
        .maybeSingle();

      if (order && order.status !== 'Captured') {
        await admin
          .from('payment_orders')
          .update({
            status: 'Captured',
            razorpay_payment_id: payment.id,
            verified_at: new Date().toISOString(),
          })
          .eq('id', order.id);

        const { data: booking } = await admin
          .from('bookings')
          .select('id, total_amount, paid_amount')
          .eq('id', order.booking_id)
          .single();

        if (booking) {
          const newPaid = Math.round((Number(booking.paid_amount) + Number(order.amount_paise) / 100) * 100) / 100;
          const isFull = newPaid + 0.01 >= Number(booking.total_amount);
          await admin
            .from('bookings')
            .update({
              paid_amount: newPaid,
              status: isFull ? 'Confirmed' : 'Partial',
              reservation_status: 'Confirmed',
              payment_status: isFull ? 'Paid' : 'Partial',
            })
            .eq('id', booking.id);
        }
      }
    } else if (event.event === 'payment.failed') {
      await admin
        .from('payment_orders')
        .update({ status: 'Failed' })
        .eq('razorpay_order_id', payment.order_id)
        .eq('status', 'Created');
    }

    return jsonResponse({ received: true });
  } catch (err) {
    return apiError(err instanceof Error ? err.message : 'Webhook processing failed.', 500);
  }
});
