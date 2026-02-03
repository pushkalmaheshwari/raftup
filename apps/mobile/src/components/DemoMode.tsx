import React, { createContext, useContext, ReactNode } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity,
    Animated, Modal, Pressable
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDemoMode, UseDemoModeReturn } from '../hooks/useDemoMode';
import { COLORS, SPACING, FONT_SIZES } from '@raftup/shared';

// Context for demo mode
const DemoModeContext = createContext<UseDemoModeReturn | null>(null);

export function useDemoModeContext(): UseDemoModeReturn {
    const context = useContext(DemoModeContext);
    if (!context) {
        throw new Error('useDemoModeContext must be used within DemoModeProvider');
    }
    return context;
}

// Provider component
export function DemoModeProvider({ children }: { children: ReactNode }) {
    const demoMode = useDemoMode();

    return (
        <DemoModeContext.Provider value={demoMode}>
            {children}
            <DemoOverlay {...demoMode} />
            <DemoCompleteModal {...demoMode} />
        </DemoModeContext.Provider>
    );
}

// Demo overlay showing current step
function DemoOverlay({
    isDemoActive,
    currentStep,
    currentStepIndex,
    totalSteps,
    progress,
    stopDemo,
    nextStep
}: UseDemoModeReturn) {
    const slideAnim = React.useRef(new Animated.Value(-100)).current;

    React.useEffect(() => {
        if (isDemoActive && currentStepIndex < totalSteps - 1) {
            Animated.spring(slideAnim, {
                toValue: 0,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(slideAnim, {
                toValue: -100,
                duration: 200,
                useNativeDriver: true,
            }).start();
        }
    }, [isDemoActive, currentStepIndex, totalSteps]);

    if (!isDemoActive || !currentStep || currentStepIndex >= totalSteps - 1) {
        return null;
    }

    return (
        <Animated.View
            style={[
                styles.overlay,
                { transform: [{ translateY: slideAnim }] }
            ]}
        >
            {/* Progress bar */}
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>

            <View style={styles.overlayContent}>
                {/* Demo indicator */}
                <View style={styles.demoBadge}>
                    <View style={styles.demoDot} />
                    <Text style={styles.demoText}>DEMO</Text>
                </View>

                {/* Current step info */}
                <View style={styles.stepInfo}>
                    <Text style={styles.stepTitle}>{currentStep.title}</Text>
                    <Text style={styles.stepDescription}>{currentStep.description}</Text>
                </View>

                {/* Controls */}
                <View style={styles.controls}>
                    <TouchableOpacity onPress={nextStep} style={styles.nextButton}>
                        <Ionicons name="play-forward" size={18} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={stopDemo} style={styles.stopButton}>
                        <Ionicons name="close" size={18} color={COLORS.textSecondary} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Step counter */}
            <Text style={styles.stepCounter}>
                Step {currentStepIndex + 1} of {totalSteps - 1}
            </Text>
        </Animated.View>
    );
}

// Demo complete modal
function DemoCompleteModal({
    isDemoActive,
    currentStep,
    currentStepIndex,
    totalSteps,
    stopDemo
}: UseDemoModeReturn) {
    const isComplete = isDemoActive && currentStepIndex >= totalSteps - 1;

    return (
        <Modal visible={isComplete} transparent animationType="fade">
            <Pressable style={styles.modalOverlay} onPress={stopDemo}>
                <View style={styles.modalContent}>
                    <Text style={styles.completeEmoji}>🎉</Text>
                    <Text style={styles.completeTitle}>Demo Complete!</Text>
                    <Text style={styles.completeDescription}>
                        You've seen the key features of RaftUp.{'\n'}
                        Ready to start your adventure?
                    </Text>

                    <TouchableOpacity style={styles.getStartedButton} onPress={stopDemo}>
                        <Text style={styles.getStartedText}>Get Started</Text>
                    </TouchableOpacity>
                </View>
            </Pressable>
        </Modal>
    );
}

// Demo trigger button (for testing - can also use gesture)
export function DemoTriggerButton() {
    const { startDemo, isDemoActive } = useDemoModeContext();

    if (isDemoActive) return null;

    return (
        <TouchableOpacity
            style={styles.triggerButton}
            onPress={startDemo}
            activeOpacity={0.8}
        >
            <Ionicons name="play-circle" size={24} color="#fff" />
            <Text style={styles.triggerText}>Demo</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    // Overlay styles
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: COLORS.primary,
        paddingTop: 50, // Safe area
        paddingBottom: SPACING.sm,
        paddingHorizontal: SPACING.md,
        zIndex: 1000,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    progressBar: {
        height: 3,
        backgroundColor: 'rgba(255,255,255,0.3)',
        borderRadius: 2,
        marginBottom: SPACING.sm,
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#fff',
        borderRadius: 2,
    },
    overlayContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    demoBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: SPACING.sm,
        paddingVertical: 4,
        borderRadius: 12,
        marginRight: SPACING.md,
    },
    demoDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF5252',
        marginRight: 4,
    },
    demoText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    stepInfo: {
        flex: 1,
    },
    stepTitle: {
        color: '#fff',
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
    },
    stepDescription: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: FONT_SIZES.sm,
    },
    controls: {
        flexDirection: 'row',
        gap: SPACING.xs,
    },
    nextButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stopButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepCounter: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: FONT_SIZES.xs,
        textAlign: 'center',
        marginTop: SPACING.xs,
    },

    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: COLORS.surface,
        borderRadius: 20,
        padding: SPACING.xl,
        alignItems: 'center',
        marginHorizontal: SPACING.lg,
        width: '85%',
        maxWidth: 320,
    },
    completeEmoji: {
        fontSize: 64,
        marginBottom: SPACING.md,
    },
    completeTitle: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SPACING.sm,
    },
    completeDescription: {
        fontSize: FONT_SIZES.md,
        color: COLORS.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: SPACING.lg,
    },
    getStartedButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.xl,
        borderRadius: 8,
        width: '100%',
    },
    getStartedText: {
        color: '#fff',
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
        textAlign: 'center',
    },

    // Trigger button styles
    triggerButton: {
        position: 'absolute',
        bottom: 100,
        right: SPACING.md,
        backgroundColor: COLORS.secondary,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.md,
        borderRadius: 20,
        gap: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
        zIndex: 100,
    },
    triggerText: {
        color: '#fff',
        fontSize: FONT_SIZES.sm,
        fontWeight: '600',
    },
});
