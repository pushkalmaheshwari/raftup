import { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { audioService } from '../services/audio';

// Demo script steps with timing, actions, and voice-over
export interface DemoStep {
    id: string;
    title: string;
    description: string;
    voiceOver: string; // TTS narration
    route?: string;
    duration: number; // milliseconds
    action?: 'scroll' | 'tap' | 'type' | 'wait';
}

const DEMO_SCRIPT: DemoStep[] = [
    {
        id: 'home-intro',
        title: 'Welcome to RaftUp! 🌊',
        description: 'Your adventure starts here',
        voiceOver: 'Welcome to RaftUp! Your gateway to exciting river rafting adventures across India.',
        route: '/(tabs)',
        duration: 12000,
        action: 'wait',
    },
    {
        id: 'home-events',
        title: 'Upcoming Events',
        description: 'Browse rafting events near you',
        voiceOver: 'Here you can browse upcoming rafting events and find your next adventure.',
        duration: 10000,
        action: 'scroll',
    },
    {
        id: 'explore-nav',
        title: 'Explore Tab',
        description: 'Discover events by river or difficulty',
        voiceOver: 'The Explore tab lets you search and filter events by river, difficulty level, and location.',
        route: '/(tabs)/explore',
        duration: 12000,
        action: 'wait',
    },
    {
        id: 'explore-search',
        title: 'Search & Filter',
        description: 'Find the perfect adventure',
        voiceOver: 'Use the search bar to find specific rivers, or apply filters to narrow down your options.',
        duration: 12000,
        action: 'type',
    },
    {
        id: 'community-nav',
        title: 'Community Feed',
        description: 'Connect with fellow rafters',
        voiceOver: 'Connect with the rafting community! Share your adventures and see what others are up to.',
        route: '/(tabs)/community',
        duration: 12000,
        action: 'scroll',
    },
    {
        id: 'profile-nav',
        title: 'Your Profile',
        description: 'Manage your trips and settings',
        voiceOver: 'Your profile page lets you manage bookings, track payment pools, and customize settings.',
        route: '/(tabs)/profile',
        duration: 12000,
        action: 'wait',
    },
    {
        id: 'complete',
        title: 'Demo Complete! 🎉',
        description: 'Start your real adventure now',
        voiceOver: 'That concludes our tour! Tap Get Started to begin your rafting journey.',
        duration: 0,
        action: 'wait',
    },
];

export interface UseDemoModeReturn {
    isDemoActive: boolean;
    currentStep: DemoStep | null;
    currentStepIndex: number;
    totalSteps: number;
    progress: number;
    startDemo: () => void;
    stopDemo: () => void;
    nextStep: () => void;
    skipToEnd: () => void;
}

export function useDemoMode(): UseDemoModeReturn {
    const router = useRouter();
    const [isDemoActive, setIsDemoActive] = useState(false);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const currentStep = isDemoActive ? DEMO_SCRIPT[currentStepIndex] : null;
    const totalSteps = DEMO_SCRIPT.length;
    const progress = isDemoActive ? (currentStepIndex + 1) / totalSteps : 0;

    const clearTimer = useCallback(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const stopDemo = useCallback(async () => {
        clearTimer();
        audioService.stopSpeaking();
        await audioService.stopBackgroundMusic();
        setIsDemoActive(false);
        setCurrentStepIndex(0);
        // Navigate back to home
        router.replace('/(tabs)');
    }, [clearTimer, router]);

    const nextStep = useCallback(() => {
        if (currentStepIndex >= DEMO_SCRIPT.length - 1) {
            // Demo complete - speak final message
            const finalStep = DEMO_SCRIPT[DEMO_SCRIPT.length - 1];
            audioService.speak(finalStep.voiceOver);
            return;
        }

        const nextIndex = currentStepIndex + 1;
        const nextStepData = DEMO_SCRIPT[nextIndex];

        setCurrentStepIndex(nextIndex);

        // Speak the voice-over for this step
        audioService.speak(nextStepData.voiceOver);

        // Navigate if route specified
        if (nextStepData.route) {
            try {
                router.push(nextStepData.route as any);
            } catch (e) {
                console.warn('Demo navigation error:', e);
            }
        }
    }, [currentStepIndex, router]);

    const skipToEnd = useCallback(() => {
        clearTimer();
        audioService.stopSpeaking();
        setCurrentStepIndex(DEMO_SCRIPT.length - 1);
    }, [clearTimer]);

    const startDemo = useCallback(async () => {
        setIsDemoActive(true);
        setCurrentStepIndex(0);

        // Start background music
        await audioService.startBackgroundMusic();

        // Speak first step
        audioService.speak(DEMO_SCRIPT[0].voiceOver);

        // Navigate to home to start
        router.replace('/(tabs)');
    }, [router]);

    // Auto-advance timer
    useEffect(() => {
        if (!isDemoActive || !currentStep) return;

        // Don't auto-advance on the last step
        if (currentStepIndex >= DEMO_SCRIPT.length - 1) return;

        clearTimer();
        timerRef.current = setTimeout(() => {
            nextStep();
        }, currentStep.duration);

        return () => clearTimer();
    }, [isDemoActive, currentStep, currentStepIndex, nextStep, clearTimer]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            clearTimer();
            audioService.stopSpeaking();
        };
    }, [clearTimer]);

    return {
        isDemoActive,
        currentStep,
        currentStepIndex,
        totalSteps,
        progress,
        startDemo,
        stopDemo,
        nextStep,
        skipToEnd,
    };
}

export { DEMO_SCRIPT };
