import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { config } from '../config';

// Custom storage adapter for React Native using SecureStore
const ExpoSecureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error('SecureStore getItem error:', error);
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error('SecureStore setItem error:', error);
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error('SecureStore removeItem error:', error);
    }
  },
};

// Create Supabase client
export const supabase = createClient(
  config.supabase.url,
  config.supabase.anonKey,
  {
    auth: {
      storage: ExpoSecureStoreAdapter,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

// Auth helper functions
export const auth = {
  // Sign up with email
  signUp: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    return { data, error };
  },

  // Sign in with email
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  },

  // Sign in with phone OTP
  signInWithPhone: async (phone: string) => {
    const { data, error } = await supabase.auth.signInWithOtp({
      phone,
    });
    return { data, error };
  },

  // Verify phone OTP
  verifyOtp: async (phone: string, token: string) => {
    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: 'sms',
    });
    return { data, error };
  },

  // Sign in with Email OTP (primary auth method for web)
  signInWithEmailOtp: async (email: string) => {
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
      },
    });
    return { data, error };
  },

  // Verify Email OTP
  verifyEmailOtp: async (email: string, token: string) => {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    return { data, error };
  },

  // Sign in with Google (with proper deep linking for native apps)
  signInWithGoogle: async () => {
    try {
      // Dynamic import to avoid issues if not installed
      const WebBrowser = await import('expo-web-browser');
      const { makeRedirectUri } = await import('expo-auth-session');

      const redirectUrl = makeRedirectUri({ scheme: 'raftup' });

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: redirectUrl },
      });

      if (error) {
        return { data: null, error };
      }

      if (data?.url) {
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
        if (result.type === 'success' && result.url) {
          // Extract tokens from the callback URL and set session
          const params = new URLSearchParams(result.url.split('#')[1]);
          const accessToken = params.get('access_token');
          const refreshToken = params.get('refresh_token');

          if (accessToken) {
            await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken || '',
            });
          }
        }
      }

      return { data, error: null };
    } catch (err: any) {
      console.error('Google sign-in error:', err);
      return { data: null, error: { message: err.message } };
    }
  },

  // Sign out
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Get current session
  getSession: async () => {
    const { data, error } = await supabase.auth.getSession();
    return { session: data.session, error };
  },

  // Get current user
  getUser: async () => {
    const { data, error } = await supabase.auth.getUser();
    return { user: data.user, error };
  },

  // Reset password
  resetPassword: async (email: string) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email);
    return { data, error };
  },

  // Update password
  updatePassword: async (newPassword: string) => {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    return { data, error };
  },

  // Listen to auth state changes
  onAuthStateChange: (callback: (event: string, session: any) => void) => {
    return supabase.auth.onAuthStateChange(callback);
  },
};

// Database helper functions
export const db = {
  // Profiles
  profiles: {
    get: async (userId: string) => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      return { data, error };
    },
    update: async (userId: string, updates: any) => {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single();
      return { data, error };
    },
  },

  // Events
  events: {
    list: async (filters?: { status?: string; limit?: number; offset?: number }) => {
      let query = supabase
        .from('events')
        .select('*, organizer:profiles(*)');

      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      if (filters?.limit) {
        query = query.limit(filters.limit);
      }
      if (filters?.offset) {
        query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
      }

      const { data, error } = await query.order('start_date', { ascending: true });
      return { data, error };
    },
    get: async (eventId: string) => {
      const { data, error } = await supabase
        .from('events')
        .select('*, organizer:profiles(*)')
        .eq('id', eventId)
        .single();
      return { data, error };
    },
    create: async (event: any) => {
      const { data, error } = await supabase
        .from('events')
        .insert(event)
        .select()
        .single();
      return { data, error };
    },
    update: async (eventId: string, updates: any) => {
      const { data, error } = await supabase
        .from('events')
        .update(updates)
        .eq('id', eventId)
        .select()
        .single();
      return { data, error };
    },
  },

  // Bookings
  bookings: {
    list: async (userId: string) => {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, event:events(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      return { data, error };
    },
    create: async (booking: any) => {
      const { data, error } = await supabase
        .from('bookings')
        .insert(booking)
        .select()
        .single();
      return { data, error };
    },
  },

  // Payment Pools
  pools: {
    get: async (poolId: string) => {
      const { data, error } = await supabase
        .from('payment_pools')
        .select('*, contributions:pool_contributions(*, user:profiles(*)), event:events(*)')
        .eq('id', poolId)
        .single();
      return { data, error };
    },
    create: async (pool: any) => {
      const { data, error } = await supabase
        .from('payment_pools')
        .insert(pool)
        .select()
        .single();
      return { data, error };
    },
  },

  // Hazards
  hazards: {
    list: async (riverName?: string) => {
      let query = supabase
        .from('river_hazards')
        .select('*, reporter:profiles(display_name, avatar_url)')
        .eq('status', 'active');

      if (riverName) {
        query = query.eq('river_name', riverName);
      }

      const { data, error } = await query.order('reported_at', { ascending: false });
      return { data, error };
    },
    create: async (hazard: any) => {
      const { data, error } = await supabase
        .from('river_hazards')
        .insert(hazard)
        .select()
        .single();
      return { data, error };
    },
  },
};

export default supabase;
