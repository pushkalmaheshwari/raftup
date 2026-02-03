/**
 * Unit tests for authStore
 */

import { renderHook, act } from '@testing-library/react-native';

// Mock zustand persist
jest.mock('zustand/middleware', () => ({
    persist: (fn: any) => fn,
}));

// Mock supabase service
jest.mock('@/services/supabase', () => ({
    supabase: {
        auth: {
            onAuthStateChange: jest.fn(() => ({
                data: { subscription: { unsubscribe: jest.fn() } },
            })),
            getSession: jest.fn(() => Promise.resolve({ data: { session: null }, error: null })),
            getUser: jest.fn(() => Promise.resolve({ data: { user: null }, error: null })),
        },
    },
    auth: {
        signOut: jest.fn(() => Promise.resolve({ error: null })),
    }
}));

// Mock expo-secure-store
jest.mock('expo-secure-store', () => ({
    getItemAsync: jest.fn(),
    setItemAsync: jest.fn(),
    deleteItemAsync: jest.fn(),
}));

import { useAuthStore } from '@/stores/authStore';

describe('authStore', () => {
    beforeEach(() => {
        act(() => {
            useAuthStore.setState({
                user: null,
                profile: null,
                isAuthenticated: false,
                isLoading: false,
                error: null
            });
        });
    });

    describe('initial state', () => {
        it('should start with unauthenticated state', async () => {
            const { result } = renderHook(() => useAuthStore());

            expect(result.current.isAuthenticated).toBe(false);
            expect(result.current.user).toBeNull();
            expect(result.current.profile).toBeNull();
        });
    });

    describe('setUser', () => {
        it('should update user and authentication state', async () => {
            const { result } = renderHook(() => useAuthStore());

            const mockUser = {
                id: 'test-user-id',
                email: 'test@example.com',
            };

            act(() => {
                useAuthStore.setState({ user: mockUser as any, isAuthenticated: true });
            });

            expect(result.current.user).toEqual(mockUser);
            expect(result.current.isAuthenticated).toBe(true);
        });

        it('should clear user when set to null', async () => {
            const { result } = renderHook(() => useAuthStore());

            act(() => {
                useAuthStore.setState({ user: null, isAuthenticated: false });
            });

            expect(result.current.user).toBeNull();
            expect(result.current.isAuthenticated).toBe(false);
        });
    });

    describe('logout', () => {
        it('should clear all auth state on logout', async () => {
            const { useAuthStore } = require('@/stores/authStore');
            const { result } = renderHook(() => useAuthStore());

            // Set up authenticated state first
            act(() => {
                useAuthStore.setState({
                    user: { id: 'test', email: 'test@example.com' } as any,
                    profile: { id: 'test', display_name: 'Test User' } as any,
                    isAuthenticated: true
                });
            });

            // Logout
            await act(async () => {
                await result.current.signOut();
            });

            expect(result.current.user).toBeNull();
            expect(result.current.profile).toBeNull();
            expect(result.current.isAuthenticated).toBe(false);
        });
    });
});
