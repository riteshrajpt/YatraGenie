import { sbCreateRazorpayOrder, sbVerifyRazorpayPayment } from './supabaseCore';
import type { Booking } from '../types';

interface PaymentResult {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface CheckoutOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { email?: string };
  handler: (response: PaymentResult) => void;
  modal: { ondismiss: () => void };
}

interface RazorpayCheckout {
  open(): void;
  on(event: 'payment.failed', handler: (response: { error: { description: string } }) => void): void;
}

declare global {
  interface Window {
    Razorpay?: new (options: CheckoutOptions) => RazorpayCheckout;
  }
}

let loadingScript: Promise<void> | undefined;

async function loadCheckout() {
  if (window.Razorpay) return;
  if (!loadingScript) {
    loadingScript = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve();
      script.onerror = () => {
        script.remove();
        loadingScript = undefined;
        reject(new Error('Could not load Razorpay checkout. Please retry.'));
      };
      document.body.appendChild(script);
    });
  }
  await loadingScript;
}

export async function payForBooking(bookingId: string, email?: string): Promise<Booking> {
  await loadCheckout();
  const response = await sbCreateRazorpayOrder(bookingId);
  if (!response.success) throw new Error(response.message);
  const order = response.data;
  return new Promise<Booking>((resolve, reject) => {
    if (!window.Razorpay) return reject(new Error('Payment checkout unavailable.'));
    let submitted = false;
    const checkout = new window.Razorpay({
      key: order.key,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      name: 'YatraGenie',
      description: 'Travel reservation',
      prefill: { email },
      handler: (result) => {
        submitted = true;
        sbVerifyRazorpayPayment({
          bookingId,
          orderId: result.razorpay_order_id,
          paymentId: result.razorpay_payment_id,
          signature: result.razorpay_signature,
        })
          .then((data) => (data.success ? resolve(data.data) : reject(new Error(data.message))))
          .catch(reject);
      },
      modal: {
        ondismiss: () => {
          if (!submitted) {
            reject(
              new Error(
                'Checkout closed. Your reservation is saved in My bookings; you can retry payment there.'
              )
            );
          }
        },
      },
    });
    checkout.on('payment.failed', () => {
      /* dismissal or a later successful handler settles this checkout */
    });
    checkout.open();
  });
}
