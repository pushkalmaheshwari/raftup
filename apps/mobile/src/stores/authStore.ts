import { create } from 'zustand';
import { auth, db } from '../services/supabase';
import type { User, Profile } from '@raftup/shared';

// ===========================================
// AUTH STORE TYPES
// ===========================================

interface AuthState {
  // State
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signInWithPhone: (phone: string) => Promise<{ success: boolean; error?: string }>;
  verifyOtp: (phone: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ success: boolean; error?: string }>;
  clearError: () => void;
}

// ===========================================
// AUTH STORE
// ===========================================

export const useAuthStore = create<AuthState>((set, get) => ({
  // Initial state
  user: null,
  profile: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,

  // Initialize auth state
  initialize: async () => {
    try {
      set({ isLoading: true, error: null });

      // getSession might fail if refresh token is invalid
      const { session, error: sessionError } = await auth.getSession().catch(err => {
        console.warn('getSession catch:', err);
        return { session: null, error: err };
      });

      if (sessionError) {
        // Silently handle refresh token issues as they just mean the user needs to log in
        if (sessionError.message?.includes('Refresh Token Not Found')) {
          console.log('Refresh token expired or not found, redirecting to login');
        } else {
          console.warn('Session initialization warning:', sessionError);
        }
        set({ isLoading: false, isAuthenticated: false, user: null, profile: null });
        return;
      }

      if (session?.user) {
        // Fetch user profile
        const { data: profile, error: profileError } = await db.profiles.get(session.user.id);

        if (profileError) {
          console.warn('Profile fetch warning:', profileError);
        }

        set({
          user: {
            id: session.user.id,
            email: session.user.email || '',
            phone: session.user.phone,
            role: profile?.role || 'member',
            createdAt: new Date(session.user.created_at),
            updatedAt: new Date(),
          },
          profile: profile as Profile | null,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({ isLoading: false, isAuthenticated: false, user: null, profile: null });
      }
    } catch (err) {
      console.warn('Initialize warning:', err);
      set({ isLoading: false, isAuthenticated: false, user: null, profile: null });
    }
  },

  // Sign in with email/password
  signIn: async (email: string, password: string) => {
    try {
      set({ isLoading: true, error: null });

      const { data, error } = await auth.signIn(email, password);

      if (error) {
        set({ isLoading: false, error: error.message });
        return { success: false, error: error.message };
      }

      if (data.user) {
        // Fetch profile
        const { data: profile } = await db.profiles.get(data.user.id);

        set({
          user: {
            id: data.user.id,
            email: data.user.email || '',
            phone: data.user.phone,
            role: profile?.role || 'member',
            createdAt: new Date(data.user.created_at),
            updatedAt: new Date(),
          },
          profile: profile as Profile | null,
          isAuthenticated: true,
          isLoading: false,
        });

        return { success: true };
      }

      set({ isLoading: false });
      return { success: false, error: 'Sign in failed' };
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
      return { success: false, error: err.message };
    }
  },

  // Sign in with phone (send OTP)
  signInWithPhone: async (phone: string) => {
    try {
      set({ isLoading: true, error: null });

      const { error } = await auth.signInWithPhone(phone);

      if (error) {
        set({ isLoading: false, error: error.message });
        return { success: false, error: error.message };
      }

      set({ isLoading: false });
      return { success: true };
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
      return { success: false, error: err.message };
    }
  },

  // Verify OTP
  verifyOtp: async (phone: string, otp: string) => {
    try {
      set({ isLoading: true, error: null });

      const { data, error } = await auth.verifyOtp(phone, otp);

      if (error) {
        set({ isLoading: false, error: error.message });
        return { success: false, error: error.message };
      }

      if (data.user) {
        // Fetch or create profile
        let { data: profile } = await db.profiles.get(data.user.id);

        if (!profile) {
          // Create profile for new user
          const { data: newProfile } = await db.profiles.update(data.user.id, {
            phone: data.user.phone,
            role: 'member',
          });
          profile = newProfile;
        }

        set({
          user: {
            id: data.user.id,
            email: data.user.email || '',
            phone: data.user.phone,
            role: profile?.role || 'member',
            createdAt: new Date(data.user.created_at),
            updatedAt: new Date(),
          },
          profile: profile as Profile | null,
          isAuthenticated: true,
          isLoading: false,
        });

        return { success: true };
      }

      set({ isLoading: false });
      return { success: false, error: 'Verification failed' };
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
      return { success: false, error: err.message };
    }
  },

  // Sign up
  signUp: async (email: string, password: string) => {
    try {
      set({ isLoading: true, error: null });

      const { data, error } = await auth.signUp(email, password);

      if (error) {
        set({ isLoading: false, error: error.message });
        return { success: false, error: error.message };
      }

      set({ isLoading: false });
      return { success: true };
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
      return { success: false, error: err.message };
    }
  },

  // Sign out
  signOut: async () => {
    try {
      set({ isLoading: true });
      await auth.signOut();
      set({
        user: null,
        profile: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    } catch (err: any) {
      console.error('Sign out error:', err);
      set({ isLoading: false });
    }
  },

  // Update profile
  updateProfile: async (updates: Partial<Profile>) => {
    try {
      const { user } = get();
      if (!user) {
        return { success: false, error: 'Not authenticated' };
      }

      set({ isLoading: true, error: null });

      const { data, error } = await db.profiles.update(user.id, updates);

      if (error) {
        set({ isLoading: false, error: error.message });
        return { success: false, error: error.message };
      }

      set({
        profile: data as Profile,
        isLoading: false,
      });

      return { success: true };
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
      return { success: false, error: err.message };
    }
  },

  // Clear error
  clearError: () => set({ error: null }),
}));

export default useAuthStore;
