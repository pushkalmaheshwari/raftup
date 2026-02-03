import { useState } from 'react';
import { SignatureCanvas, WaiverContent } from './SignatureCanvas';
import { supabase } from '../lib/supabase';

interface WaiverModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSigned: (signatureData: string) => void;
    eventId: string;
    eventTitle: string;
    organizerName?: string;
    bookingId?: string;
}

export function WaiverModal({
    isOpen,
    onClose,
    onSigned,
    eventId: _eventId,
    eventTitle,
    organizerName = 'RaftUp',
    bookingId,
}: WaiverModalProps) {
    const [signature, setSignature] = useState<string | null>(null);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        if (!signature) {
            setError('Please sign the waiver to continue');
            return;
        }

        if (!agreedToTerms) {
            setError('Please agree to the terms to continue');
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            const { data: { user } } = await supabase.auth.getUser();

            // Store the signed waiver
            if (user && bookingId) {
                // Get waiver content snapshot
                const waiverContentSnapshot = document.querySelector('.waiver-content')?.innerHTML || '';

                const { error: dbError } = await supabase
                    .from('signed_waivers')
                    .insert({
                        booking_id: bookingId,
                        user_id: user.id,
                        signature_data: signature,
                        signed_at: new Date().toISOString(),
                        ip_address: null, // Would need server-side to get this
                        user_agent: navigator.userAgent,
                        waiver_content_snapshot: waiverContentSnapshot,
                    });

                if (dbError) {
                    console.error('Error saving waiver:', dbError);
                    // Continue anyway for demo mode
                }
            }

            // Call success callback
            onSigned(signature);
            onClose();
        } catch (err) {
            console.error('Error submitting waiver:', err);
            setError('Failed to submit waiver. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content waiver-modal" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={onClose}>×</button>

                <div className="waiver-modal-header">
                    <h2>📋 Liability Waiver</h2>
                    <p>Please read and sign before your adventure</p>
                </div>

                <div className="waiver-modal-body">
                    {/* Scrollable waiver content */}
                    <div className="waiver-scroll-container">
                        <WaiverContent organizerName={organizerName} eventTitle={eventTitle} />
                    </div>

                    {/* Agreement checkbox */}
                    <label className="waiver-agreement">
                        <input
                            type="checkbox"
                            checked={agreedToTerms}
                            onChange={(e) => setAgreedToTerms(e.target.checked)}
                        />
                        <span>
                            I have read, understood, and agree to the terms of this liability waiver.
                            I am at least 18 years old or have parental consent.
                        </span>
                    </label>

                    {/* Signature section */}
                    <div className="waiver-signature-section">
                        <h4>Your Signature</h4>
                        <SignatureCanvas
                            onSignatureChange={setSignature}
                            width={360}
                            height={120}
                        />
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="waiver-error">
                            ⚠️ {error}
                        </div>
                    )}
                </div>

                <div className="waiver-modal-footer">
                    <button
                        className="btn btn-secondary"
                        onClick={onClose}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={handleSubmit}
                        disabled={!signature || !agreedToTerms || isSubmitting}
                    >
                        {isSubmitting ? 'Submitting...' : '✓ Sign & Accept'}
                    </button>
                </div>
            </div>
        </div>
    );
}

// Waiver status badge component
interface WaiverStatusProps {
    isSigned: boolean;
    signedAt?: string;
    onClick?: () => void;
}

export function WaiverStatus({ isSigned, signedAt, onClick }: WaiverStatusProps) {
    if (isSigned) {
        return (
            <div className="waiver-status signed">
                <span className="waiver-status-icon">✓</span>
                <div className="waiver-status-text">
                    <strong>Waiver Signed</strong>
                    {signedAt && (
                        <span className="waiver-status-date">
                            {new Date(signedAt).toLocaleDateString()}
                        </span>
                    )}
                </div>
            </div>
        );
    }

    return (
        <button className="waiver-status unsigned" onClick={onClick}>
            <span className="waiver-status-icon">📝</span>
            <div className="waiver-status-text">
                <strong>Sign Waiver</strong>
                <span className="waiver-status-hint">Required before event</span>
            </div>
        </button>
    );
}

// Compact waiver button for event cards
interface SignWaiverButtonProps {
    isSigned: boolean;
    onClick: () => void;
}

export function SignWaiverButton({ isSigned, onClick }: SignWaiverButtonProps) {
    if (isSigned) {
        return (
            <span className="waiver-badge signed">
                ✓ Waiver Signed
            </span>
        );
    }

    return (
        <button
            className="waiver-badge unsigned"
            onClick={onClick}
        >
            📝 Sign Waiver
        </button>
    );
}

export default WaiverModal;
