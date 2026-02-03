import { Alert } from 'react-native';
import Constants from 'expo-constants';
import { config } from '../config';
import { supabase } from './supabase';
import type { RazorpayOrder, RazorpayPayment, PoolContribution } from '@raftup/shared';

// Lazy-load Razorpay to prevent crashes in Expo Go
// The native module is only available in development builds or production
let RazorpayCheckout: any = null;

const getRazorpayCheckout = () => {
  if (RazorpayCheckout) return RazorpayCheckout;

  // Only try to load in non-Expo Go environments
  const isExpoGo = Constants.appOwnership === 'expo';
  if (!isExpoGo) {
    try {
      // Dynamic require to prevent bundler from loading this in Expo Go
      RazorpayCheckout = require('react-native-razorpay').default;
    } catch (e) {
      console.warn('Razorpay native module not available:', e);
    }
  }

  return RazorpayCheckout;
};

// ===========================================
// RAZORPAY SERVICE
// ===========================================

export interface PaymentOptions {
  amount: number; // In INR (will be converted to paise)
  currency?: string;
  orderId: string;
  description: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
}

export interface PaymentResult {
  success: boolean;
  data?: RazorpayPayment;
  error?: string;
}

class RazorpayService {
  private keyId: string;

  constructor() {
    this.keyId = config.razorpay.keyId;
  }

  // ===========================================
  // CREATE ORDER (via Edge Function)
  // ===========================================

  async createOrder(params: {
    amount: number;
    poolId?: string;
    contributionId?: string;
    eventId?: string;
    userId: string;
  }): Promise<{ order: RazorpayOrder | null; error: string | null }> {
    try {
      const { data, error } = await supabase.functions.invoke('razorpay-create-order', {
        body: {
          amount: params.amount,
          currency: 'INR',
          receipt: `order_${Date.now()}`,
          notes: {
            pool_id: params.poolId || '',
            contribution_id: params.contributionId || '',
            event_id: params.eventId || '',
            user_id: params.userId,
            type: params.poolId ? 'pool_contribution' : 'direct_booking',
          },
        },
      });

      if (error) {
        console.error('Create order error:', error);
        return { order: null, error: error.message };
      }

      return { order: data.order, error: null };
    } catch (err: any) {
      console.error('Create order exception:', err);
      return { order: null, error: err.message || 'Failed to create order' };
    }
  }

  // ===========================================
  // OPEN PAYMENT SHEET
  // ===========================================

  async openPaymentSheet(options: PaymentOptions): Promise<PaymentResult> {
    try {
      const razorpayOptions = {
        description: options.description,
        image: 'https://raftup.app/logo.png', // Your app logo
        currency: options.currency || 'INR',
        key: this.keyId,
        amount: options.amount * 100, // Convert to paise
        name: 'RaftUp',
        order_id: options.orderId,
        prefill: {
          email: options.prefill?.email || '',
          contact: options.prefill?.contact || '',
          name: options.prefill?.name || '',
        },
        theme: { color: '#0077B6' },
        // Configure payment methods
        config: {
          display: {
            blocks: {
              upi: {
                name: 'Pay using UPI',
                instruments: [
                  { method: 'upi', flows: ['qr', 'collect', 'intent'] },
                ],
              },
              cards: {
                name: 'Pay using Card',
                instruments: [{ method: 'card' }],
              },
              other: {
                name: 'Other methods',
                instruments: [
                  { method: 'netbanking' },
                  { method: 'wallet' },
                ],
              },
            },
            sequence: ['block.upi', 'block.cards', 'block.other'],
            preferences: { show_default_blocks: false },
          },
        },
      };

      let paymentResponse;

      // Check if we are running in Expo Go
      const isExpoGo = Constants.appOwnership === 'expo';

      if (isExpoGo) {
        console.log('Running in Expo Go - Mocking Razorpay');

        const confirmPayment = await new Promise((resolve) => {
          Alert.alert(
            'Mock Payment (Expo Go)',
            `This would open Razorpay for ₹${options.amount}.\n\nOrder ID: ${options.orderId}\n\nProceed with mock success?`,
            [
              { text: 'Cancel', onPress: () => resolve(false), style: 'cancel' },
              { text: 'Pay (Success)', onPress: () => resolve(true) },
            ]
          );
        });

        if (!confirmPayment) {
          return { success: false, error: 'Payment was cancelled' };
        }

        // Return mock successful response
        paymentResponse = {
          razorpay_order_id: options.orderId,
          razorpay_payment_id: `pay_mock_${Math.random().toString(36).substring(7)}`,
          razorpay_signature: 'mock_signature',
        };
      } else {
        // Run real Razorpay
        const Checkout = getRazorpayCheckout();
        if (!Checkout) {
          return { success: false, error: 'Razorpay module not available. Use a development build for payments.' };
        }
        paymentResponse = await Checkout.open(razorpayOptions);
      }

      // Payment successful, verify on backend
      const verified = await this.verifyPayment({
        razorpay_order_id: paymentResponse.razorpay_order_id,
        razorpay_payment_id: paymentResponse.razorpay_payment_id,
        razorpay_signature: paymentResponse.razorpay_signature,
      });

      if (!verified.success) {
        return {
          success: false,
          error: 'Payment verification failed',
        };
      }

      return {
        success: true,
        data: {
          razorpay_order_id: paymentResponse.razorpay_order_id,
          razorpay_payment_id: paymentResponse.razorpay_payment_id,
          razorpay_signature: paymentResponse.razorpay_signature,
        },
      };
    } catch (err: any) {
      console.error('Payment error:', err);

      // Handle specific error codes
      if (err.code === 'PAYMENT_CANCELLED') {
        return { success: false, error: 'Payment was cancelled' };
      }

      return {
        success: false,
        error: err.description || err.message || 'Payment failed',
      };
    }
  }

  // ===========================================
  // VERIFY PAYMENT (via Edge Function)
  // ===========================================

  async verifyPayment(payment: RazorpayPayment): Promise<{ success: boolean; error?: string }> {
    try {
      const { data, error } = await supabase.functions.invoke('razorpay-verify-payment', {
        body: payment,
      });

      if (error) {
        console.error('Verify payment error:', error);
        return { success: false, error: error.message };
      }

      return { success: data.verified, error: data.error };
    } catch (err: any) {
      console.error('Verify payment exception:', err);
      return { success: false, error: err.message || 'Verification failed' };
    }
  }

  // ===========================================
  // POOL CONTRIBUTION PAYMENT
  // ===========================================

  async payPoolContribution(params: {
    contribution: PoolContribution;
    poolName: string;
    user: {
      id: string;
      name: string;
      email: string;
      phone: string;
    };
  }): Promise<PaymentResult> {
    // 1. Create order
    const { order, error: orderError } = await this.createOrder({
      amount: params.contribution.amountAssigned,
      poolId: params.contribution.poolId,
      contributionId: params.contribution.id,
      userId: params.user.id,
    });

    if (orderError || !order) {
      return { success: false, error: orderError || 'Failed to create order' };
    }

    // 2. Open payment sheet
    const result = await this.openPaymentSheet({
      amount: params.contribution.amountAssigned,
      orderId: order.id,
      description: `Pool Contribution - ${params.poolName}`,
      prefill: {
        name: params.user.name,
        email: params.user.email,
        contact: params.user.phone,
      },
      notes: {
        pool_id: params.contribution.poolId,
        contribution_id: params.contribution.id,
      },
    });

    return result;
  }
}

// Export singleton instance
export const razorpay = new RazorpayService();

export default razorpay;
