import { useRef, useEffect, useState, useCallback } from 'react';

interface SignatureCanvasProps {
    onSignatureChange?: (dataUrl: string | null) => void;
    width?: number;
    height?: number;
    strokeColor?: string;
    strokeWidth?: number;
}

export function SignatureCanvas({
    onSignatureChange,
    width = 400,
    height = 150,
    strokeColor = '#1f2937',
    strokeWidth = 2,
}: SignatureCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasSignature, setHasSignature] = useState(false);

    // Get canvas context
    const getContext = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return null;
        return canvas.getContext('2d');
    }, []);

    // Initialize canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set up canvas for high DPI displays
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.scale(dpr, dpr);

        // Set drawing styles
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
    }, [width, height, strokeColor, strokeWidth]);

    // Get coordinates from event
    const getCoordinates = (event: React.MouseEvent | React.TouchEvent): { x: number; y: number } | null => {
        const canvas = canvasRef.current;
        if (!canvas) return null;

        const rect = canvas.getBoundingClientRect();

        if ('touches' in event) {
            const touch = event.touches[0];
            return {
                x: touch.clientX - rect.left,
                y: touch.clientY - rect.top,
            };
        }

        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        };
    };

    // Start drawing
    const startDrawing = (event: React.MouseEvent | React.TouchEvent) => {
        event.preventDefault();
        const coords = getCoordinates(event);
        if (!coords) return;

        const ctx = getContext();
        if (!ctx) return;

        ctx.beginPath();
        ctx.moveTo(coords.x, coords.y);
        setIsDrawing(true);
    };

    // Draw
    const draw = (event: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        event.preventDefault();

        const coords = getCoordinates(event);
        if (!coords) return;

        const ctx = getContext();
        if (!ctx) return;

        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();

        if (!hasSignature) {
            setHasSignature(true);
        }
    };

    // Stop drawing
    const stopDrawing = () => {
        if (isDrawing) {
            setIsDrawing(false);

            // Notify parent of signature change
            if (onSignatureChange) {
                const dataUrl = hasSignature ? canvasRef.current?.toDataURL('image/png') || null : null;
                onSignatureChange(dataUrl);
            }
        }
    };

    // Clear signature
    const clear = () => {
        const canvas = canvasRef.current;
        const ctx = getContext();
        if (!canvas || !ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setHasSignature(false);

        if (onSignatureChange) {
            onSignatureChange(null);
        }
    };

    // Get signature as data URL - available for external use via ref if needed
    void (function _getSignature(): string | null {
        if (!hasSignature || !canvasRef.current) return null;
        return canvasRef.current.toDataURL('image/png');
    });

    return (
        <div className="signature-canvas-container">
            <div className="signature-canvas-wrapper">
                <canvas
                    ref={canvasRef}
                    className="signature-canvas"
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                />
                {!hasSignature && (
                    <div className="signature-placeholder">
                        ✍️ Sign here
                    </div>
                )}
            </div>
            <div className="signature-actions">
                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={clear}
                    style={{ padding: 'var(--space-2) var(--space-4)', fontSize: 'var(--font-size-sm)' }}
                >
                    Clear
                </button>
                {hasSignature && (
                    <span className="signature-status">✓ Signature captured</span>
                )}
            </div>
        </div>
    );
}

// Waiver content component
interface WaiverContentProps {
    organizerName?: string;
    eventTitle?: string;
}

export function WaiverContent({ organizerName = 'RaftUp', eventTitle = 'River Rafting Event' }: WaiverContentProps) {
    return (
        <div className="waiver-content">
            <h3>Liability Waiver and Release Agreement</h3>

            <section>
                <h4>1. Assumption of Risks</h4>
                <p>
                    I understand that river rafting and related outdoor activities involve inherent risks,
                    including but not limited to: drowning, hypothermia, injuries from rocks or equipment,
                    wildlife encounters, and other hazards. I voluntarily assume all risks associated with
                    participation in <strong>{eventTitle}</strong> organized by <strong>{organizerName}</strong>.
                </p>
            </section>

            <section>
                <h4>2. Release and Waiver</h4>
                <p>
                    In consideration of being permitted to participate in this event, I hereby release,
                    waive, discharge, and covenant not to sue {organizerName}, its organizers, guides,
                    employees, and agents from any and all liability, claims, demands, or causes of action
                    arising from my participation.
                </p>
            </section>

            <section>
                <h4>3. Medical Fitness</h4>
                <p>
                    I certify that I am in good health and physically capable of participating in this
                    activity. I know how to swim and will follow all safety instructions provided by the
                    guides.
                </p>
            </section>

            <section>
                <h4>4. Equipment and Instructions</h4>
                <p>
                    I agree to wear all required safety equipment (life jacket, helmet) at all times during
                    the activity and to follow all instructions given by the organizers and guides.
                </p>
            </section>

            <section>
                <h4>5. Photo/Video Release</h4>
                <p>
                    I grant permission for photos and videos taken during the event to be used for
                    promotional purposes by {organizerName}.
                </p>
            </section>

            <section>
                <h4>6. Emergency Contact</h4>
                <p>
                    I understand that in case of emergency, the organizers will attempt to contact my
                    designated emergency contact and authorize necessary medical treatment on my behalf.
                </p>
            </section>

            <div className="waiver-legal-notice">
                <strong>⚠️ IMPORTANT:</strong> By signing below, you acknowledge that you have read,
                understood, and agree to all terms of this waiver. This is a legal document.
            </div>
        </div>
    );
}

export default SignatureCanvas;
