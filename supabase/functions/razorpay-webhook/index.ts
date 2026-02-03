// Razorpay Webhook Handler Edge Function
// Handles all Razorpay webhook events

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';
import { createHmac } from 'https://deno.land/std@0.168.0/node/crypto.ts';

const RAZORPAY_WEBHOOK_SECRET = Deno.env.get('RAZORPAY_WEBHOOK_SECRET')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

serve(async (req) => {
  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    
    // Get raw body for signature verification
    const body = await req.text();
    const signature = req.headers.get('x-razorpay-signature');

    if (!signature) {
      console.error('Missing webhook signature');
      return new Response('Missing signature', { status: 400 });
    }

    // Verify webhook signature
    const expectedSignature = createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== signature) {
      console.error('Invalid webhook signature');
      return new Response('Invalid signature', { status: 400 });
    }

    const event = JSON.parse(body);
    const { event: eventType, payload } = event;

    console.log('Webhook received:', eventType);

    switch (eventType) {
      case 'payment.captured': {
        const payment = payload.payment.entity;
        await handlePaymentCaptured(supabase, payment);
        break;
      }

      case 'payment.failed': {
        const payment = payload.payment.entity;
        await handlePaymentFailed(supabase, payment);
        break;
      }

      case 'refund.created': {
        const refund = payload.refund.entity;
        await handleRefundCreated(supabase, refund);
        break;
      }

      case 'order.paid': {
        const order = payload.order.entity;
        console.log('Order paid:', order.id);
        break;
      }

      default:
        console.log('Unhandled event type:', eventType);
    }

    return new Response('OK', { status: 200 });

  } catch (error) {
    console.error('Webhook error:', error);
    return new Response('Internal error', { status: 500 });
  }
});

async function handlePaymentCaptured(supabase: any, payment: any) {
  const { order_id, id: payment_id, amount, notes } = payment;

  console.log('Payment captured:', payment_id, 'for order:', order_id);

  // Find contribution by order ID
  const { data: contribution } = await supabase
    .from('pool_contributions')
    .select('*, pool:payment_pools(*)')
    .eq('razorpay_order_id', order_id)
    .single();

  if (!contribution) {
    console.log('No contribution found for order:', order_id);
    return;
  }

  // Update contribution
  await supabase
    .from('pool_contributions')
    .update({
      status: 'paid',
      razorpay_payment_id: payment_id,
      amount_paid: amount / 100, // Convert from paise
      paid_at: new Date().toISOString(),
    })
    .eq('id', contribution.id);

  // Recalculate pool total
  const { data: allContributions } = await supabase
    .from('pool_contributions')
    .select('amount_paid')
    .eq('pool_id', contribution.pool_id)
    .eq('status', 'paid');

  const totalCollected = (allContributions || [])
    .reduce((sum: number, c: any) => sum + (c.amount_paid || 0), 0);

  const newStatus = totalCollected >= contribution.pool.total_target 
    ? 'funded' 
    : 'collecting';

  await supabase
    .from('payment_pools')
    .update({
      collected_amount: totalCollected,
      status: newStatus,
    })
    .eq('id', contribution.pool_id);

  // TODO: Send notification to user
  console.log('Contribution updated:', contribution.id);
}

async function handlePaymentFailed(supabase: any, payment: any) {
  const { order_id, id: payment_id, error_description } = payment;

  console.log('Payment failed:', payment_id, error_description);

  // Find and update contribution
  const { data: contribution } = await supabase
    .from('pool_contributions')
    .select('id, user_id')
    .eq('razorpay_order_id', order_id)
    .single();

  if (contribution) {
    // Keep as pending, user can retry
    console.log('Payment failed for contribution:', contribution.id);
    // TODO: Send notification to user
  }
}

async function handleRefundCreated(supabase: any, refund: any) {
  const { payment_id, id: refund_id, amount } = refund;

  console.log('Refund created:', refund_id, 'for payment:', payment_id);

  // Find contribution by payment ID
  const { data: contribution } = await supabase
    .from('pool_contributions')
    .select('id, pool_id, amount_paid')
    .eq('razorpay_payment_id', payment_id)
    .single();

  if (!contribution) {
    console.log('No contribution found for payment:', payment_id);
    return;
  }

  // Update contribution
  await supabase
    .from('pool_contributions')
    .update({
      status: 'refunded',
      refund_id,
      refunded_at: new Date().toISOString(),
    })
    .eq('id', contribution.id);

  // Update pool collected amount
  const { data: pool } = await supabase
    .from('payment_pools')
    .select('collected_amount')
    .eq('id', contribution.pool_id)
    .single();

  if (pool) {
    const newCollected = Math.max(0, pool.collected_amount - (amount / 100));
    await supabase
      .from('payment_pools')
      .update({ collected_amount: newCollected })
      .eq('id', contribution.pool_id);
  }

  // TODO: Send notification to user
  console.log('Refund processed for contribution:', contribution.id);
}
