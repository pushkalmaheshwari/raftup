import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useAuthStore } from '@/stores/authStore';
import { COLORS } from '@raftup/shared';
import { DemoModeProvider, DemoTriggerButton } from '@/components/DemoMode';
import { audioService } from '@/services/audio';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { initialize, isLoading } = useAuthStore();

  useEffect(() => {
    // Initialize auth state and audio on app load
    const init = async () => {
      // Initialize audio system
      await audioService.init();

      await initialize();

      // Hide splash screen after auth is initialized
      await SplashScreen.hideAsync();

      // Play splash sound after screen is visible
      await audioService.playSplashSound();
    };
    init();
  }, []);

  if (isLoading) {
    // Still loading, keep showing splash
    return null;
  }

  return (
    <DemoModeProvider>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.primary,
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {/* Auth screens */}
        <Stack.Screen
          name="(auth)"
          options={{ headerShown: false }}
        />

        {/* Main app screens */}
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false }}
        />

        {/* Modal screens */}
        <Stack.Screen
          name="event/[id]"
          options={{
            title: 'Event Details',
            presentation: 'card',
          }}
        />
        <Stack.Screen
          name="pool/[id]"
          options={{
            title: 'Payment Pool',
            presentation: 'card',
          }}
        />
      </Stack>
      {/* Demo mode trigger button */}
      <DemoTriggerButton />
    </DemoModeProvider>
  );
}
