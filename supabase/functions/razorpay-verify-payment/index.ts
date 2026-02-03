// Razorpay Verify Payment Edge Function
// Verifies payment signature and updates database

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';
import { createHmac } from 'https://deno.land/std@0.168.0/node/crypto.ts';

const RAZORPAY_KEY_SECRET = Deno.env.get('RAZORPAY_KEY_SECRET')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    
    // Parse request body
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature 
    } = await req.json();

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return new Response(
        JSON.stringify({ verified: false, error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    const isValid = expectedSignature === razorpay_signature;

    if (!isValid) {
      console.error('Invalid signature');
      return new Response(
        JSON.stringify({ verified: false, error: 'Invalid signature' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Find the contribution by order ID
    const { data: contribution, error: findError } = await supabase
      .from('pool_contributions')
      .select('*, pool:payment_pools(*)')
      .eq('razorpay_order_id', razorpay_order_id)
      .single();

    if (findError || !contribution) {
      // Not a pool contribution, might be direct payment
      // Just return success
      return new Response(
        JSON.stringify({ verified: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Update contribution status
    const { error: updateError } = await supabase
      .from('pool_contributions')
      .update({
        status: 'paid',
        razorpay_payment_id,
        amount_paid: contribution.amount_assigned,
        paid_at: new Date().toISOString(),
      })
      .eq('id', contribution.id);

    if (updateError) {
      console.error('Update error:', updateError);
      return new Response(
        JSON.stringify({ verified: true, error: 'Failed to update contribution' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Update pool collected amount
    const { data: allContributions } = await supabase
      .from('pool_contributions')
      .select('amount_paid')
      .eq('pool_id', contribution.pool_id)
      .eq('status', 'paid');

    const totalCollected = (allContributions || [])
      .reduce((sum, c) => sum + (c.amount_paid || 0), 0);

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

    return new Response(
      JSON.stringify({ verified: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ verified: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
