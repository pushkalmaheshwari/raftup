import { createClient } from '@supabase/supabase-js';

// Environment variables with fallbacks for local development
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJFUzI1NiIsImtpZCI6ImI4MTI2OWYxLTIxZDgtNGYyZS1iNzE5LWMyMjQwYTg0MGQ5MCIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjIwODQwNzcwMDl9.cyDizPCacsPVDi9lU-55_ZKW6wScT_v21eRUZURwxK7aygN09hc2FbvlTT_p7kxVFga7FUpVPjy7Oz4E7C9Z3Q';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Auth helpers
export const auth = {
    // Sign in with Email OTP (Magic Link alternative)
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

    // Sign in with phone OTP
    signInWithPhone: async (phone: string) => {
        const { data, error } = await supabase.auth.signInWithOtp({
            phone,
        });
        return { data, error };
    },

    // Verify phone OTP
    verifyPhoneOtp: async (phone: string, token: string) => {
        const { data, error } = await supabase.auth.verifyOtp({
            phone,
            token,
            type: 'sms',
        });
        return { data, error };
    },

    // Get current session
    getSession: async () => {
        const { data, error } = await supabase.auth.getSession();
        return { session: data.session, error };
    },

    // Sign out
    signOut: async () => {
        const { error } = await supabase.auth.signOut();
        return { error };
    },

    // Listen to auth state changes
    onAuthStateChange: (callback: (event: string, session: unknown) => void) => {
        return supabase.auth.onAuthStateChange(callback);
    },
};

// Database helpers
export const db = {
    events: {
        list: async (status?: string) => {
            let query = supabase
                .from('events')
                .select('*, organizer:profiles(display_name, avatar_url)')
                .order('start_date', { ascending: true });

            if (status) {
                query = query.eq('status', status);
            }

            const { data, error } = await query;
            return { data, error };
        },

        get: async (id: string) => {
            const { data, error } = await supabase
                .from('events')
                .select('*, organizer:profiles(*)')
                .eq('id', id)
                .single();
            return { data, error };
        },
    },

    profiles: {
        get: async (userId: string) => {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();
            return { data, error };
        },
    },
};

export default supabase;
