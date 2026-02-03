import { useState, useRef } from 'react';
import {
    View, Text, StyleSheet, Modal, ScrollView,
    TouchableOpacity, Switch, Alert, Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES } from '@raftup/shared';
import { SignatureCanvas } from './SignatureCanvas';
import { db } from '@/services/supabase';
import { useAuthStore } from '@/stores/authStore';

interface WaiverModalProps {
    visible: boolean;
    onClose: () => void;
    onSigned: () => void;
    eventTitle: string;
    organizerName?: string;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function WaiverModal({
    visible,
    onClose,
    onSigned,
    eventTitle,
    organizerName = 'RaftUp',
}: WaiverModalProps) {
    const [hasSignature, setHasSignature] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { user } = useAuthStore();

    const handleSubmit = async () => {
        if (!hasSignature) {
            Alert.alert('Signature Required', 'Please sign the waiver to continue');
            return;
        }
        if (!agreedToTerms) {
            Alert.alert('Agreement Required', 'Please agree to the terms to continue');
            return;
        }

        setIsSubmitting(true);
        try {
            // In production, save to Supabase
            // For now, just simulate success
            await new Promise(resolve => setTimeout(resolve, 500));
            onSigned();
            onClose();
        } catch (error) {
            Alert.alert('Error', 'Failed to submit waiver. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetState = () => {
        setHasSignature(false);
        setAgreedToTerms(false);
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>📋 Liability Waiver</Text>
                    <View style={styles.closeButton} />
                </View>

                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    {/* Waiver Content */}
                    <View style={styles.waiverBox}>
                        <Text style={styles.waiverTitle}>Liability Waiver and Release Agreement</Text>

                        <WaiverSection
                            number="1"
                            title="Assumption of Risks"
                            content={`I understand that river rafting and related outdoor activities involve inherent risks, including but not limited to: drowning, hypothermia, injuries from rocks or equipment, wildlife encounters, and other hazards. I voluntarily assume all risks associated with participation in "${eventTitle}" organized by ${organizerName}.`}
                        />

                        <WaiverSection
                            number="2"
                            title="Release and Waiver"
                            content={`In consideration of being permitted to participate in this event, I hereby release, waive, discharge, and covenant not to sue ${organizerName}, its organizers, guides, employees, and agents from any and all liability, claims, demands, or causes of action arising from my participation.`}
                        />

                        <WaiverSection
                            number="3"
                            title="Medical Fitness"
                            content="I certify that I am in good health and physically capable of participating in this activity. I know how to swim and will follow all safety instructions provided by the guides."
                        />

                        <WaiverSection
                            number="4"
                            title="Equipment and Instructions"
                            content="I agree to wear all required safety equipment (life jacket, helmet) at all times during the activity and to follow all instructions given by the organizers and guides."
                        />

                        <View style={styles.legalNotice}>
                            <Ionicons name="warning" size={18} color="#fff" />
                            <Text style={styles.legalNoticeText}>
                                By signing below, you acknowledge that you have read, understood, and agree to all terms of this waiver.
                            </Text>
                        </View>
                    </View>

                    {/* Agreement Checkbox */}
                    <View style={styles.agreementRow}>
                        <Switch
                            value={agreedToTerms}
                            onValueChange={setAgreedToTerms}
                            trackColor={{ false: COLORS.border, true: COLORS.primary }}
                            thumbColor="#fff"
                        />
                        <Text style={styles.agreementText}>
                            I have read, understood, and agree to the terms of this liability waiver. I am at least 18 years old or have parental consent.
                        </Text>
                    </View>

                    {/* Signature Section */}
                    <View style={styles.signatureSection}>
                        <Text style={styles.signatureTitle}>Your Signature</Text>
                        <SignatureCanvas
                            width={SCREEN_WIDTH - SPACING.lg * 4}
                            height={120}
                            onSignatureChange={setHasSignature}
                        />
                    </View>

                    {/* Spacer */}
                    <View style={{ height: 100 }} />
                </ScrollView>

                {/* Footer */}
                <View style={styles.footer}>
                    <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[
                            styles.submitButton,
                            (!hasSignature || !agreedToTerms) && styles.submitButtonDisabled
                        ]}
                        onPress={handleSubmit}
                        disabled={!hasSignature || !agreedToTerms || isSubmitting}
                    >
                        <Text style={styles.submitButtonText}>
                            {isSubmitting ? 'Submitting...' : '✓ Sign & Accept'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

function WaiverSection({ number, title, content }: { number: string; title: string; content: string }) {
    return (
        <View style={styles.waiverSection}>
            <Text style={styles.waiverSectionTitle}>{number}. {title}</Text>
            <Text style={styles.waiverSectionContent}>{content}</Text>
        </View>
    );
}

// Waiver Status Badge Component
interface WaiverStatusProps {
    isSigned: boolean;
    signedAt?: string;
    onPress?: () => void;
}

export function WaiverStatus({ isSigned, signedAt, onPress }: WaiverStatusProps) {
    if (isSigned) {
        return (
            <View style={styles.statusSigned}>
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
                <View>
                    <Text style={styles.statusSignedText}>Waiver Signed</Text>
                    {signedAt && (
                        <Text style={styles.statusDate}>
                            {new Date(signedAt).toLocaleDateString()}
                        </Text>
                    )}
                </View>
            </View>
        );
    }

    return (
        <TouchableOpacity style={styles.statusUnsigned} onPress={onPress}>
            <Ionicons name="document-text" size={20} color="#fff" />
            <View>
                <Text style={styles.statusUnsignedText}>Sign Waiver</Text>
                <Text style={styles.statusHint}>Required before event</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#fff" />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    closeButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: FONT_SIZES.lg,
        fontWeight: '600',
        color: COLORS.text,
    },
    content: {
        flex: 1,
        padding: SPACING.md,
    },
    waiverBox: {
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: SPACING.md,
        marginBottom: SPACING.md,
    },
    waiverTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: SPACING.md,
    },
    waiverSection: {
        marginBottom: SPACING.md,
    },
    waiverSectionTitle: {
        fontSize: FONT_SIZES.sm,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 4,
    },
    waiverSectionContent: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.textSecondary,
        lineHeight: 20,
    },
    legalNotice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: SPACING.sm,
        backgroundColor: COLORS.secondary,
        padding: SPACING.md,
        borderRadius: 8,
        marginTop: SPACING.sm,
    },
    legalNoticeText: {
        flex: 1,
        fontSize: FONT_SIZES.sm,
        color: '#fff',
        fontWeight: '500',
        lineHeight: 20,
    },
    agreementRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
        padding: SPACING.md,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        marginBottom: SPACING.md,
    },
    agreementText: {
        flex: 1,
        fontSize: FONT_SIZES.sm,
        color: COLORS.text,
        lineHeight: 20,
    },
    signatureSection: {
        marginBottom: SPACING.md,
    },
    signatureTitle: {
        fontSize: FONT_SIZES.md,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: SPACING.sm,
    },
    footer: {
        flexDirection: 'row',
        padding: SPACING.md,
        paddingBottom: SPACING.lg,
        gap: SPACING.md,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        backgroundColor: COLORS.surface,
    },
    cancelButton: {
        flex: 1,
        paddingVertical: SPACING.md,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
    },
    cancelButtonText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.text,
    },
    submitButton: {
        flex: 2,
        paddingVertical: SPACING.md,
        borderRadius: 8,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
    },
    submitButtonDisabled: {
        backgroundColor: COLORS.textSecondary,
    },
    submitButtonText: {
        fontSize: FONT_SIZES.md,
        color: '#fff',
        fontWeight: '600',
    },
    statusSigned: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        backgroundColor: COLORS.success,
        padding: SPACING.md,
        borderRadius: 12,
    },
    statusSignedText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: '600',
        color: '#fff',
    },
    statusDate: {
        fontSize: FONT_SIZES.xs,
        color: 'rgba(255,255,255,0.8)',
    },
    statusUnsigned: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.sm,
        backgroundColor: COLORS.secondary,
        padding: SPACING.md,
        borderRadius: 12,
    },
    statusUnsignedText: {
        fontSize: FONT_SIZES.sm,
        fontWeight: '600',
        color: '#fff',
    },
    statusHint: {
        fontSize: FONT_SIZES.xs,
        color: 'rgba(255,255,255,0.8)',
    },
});

export default WaiverModal;
