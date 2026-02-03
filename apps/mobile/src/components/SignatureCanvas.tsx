import { useRef, useState, useCallback } from 'react';
import {
    View, Text, StyleSheet, PanResponder, TouchableOpacity,
    GestureResponderEvent, PanResponderGestureState
} from 'react-native';
import { COLORS, SPACING, FONT_SIZES } from '@raftup/shared';

interface Point {
    x: number;
    y: number;
}

interface SignatureCanvasProps {
    onSignatureChange?: (hasSignature: boolean) => void;
    width?: number;
    height?: number;
    strokeColor?: string;
    strokeWidth?: number;
}

export function SignatureCanvas({
    onSignatureChange,
    width = 320,
    height = 120,
    strokeColor = COLORS.text,
    strokeWidth = 2,
}: SignatureCanvasProps) {
    const [paths, setPaths] = useState<Point[][]>([]);
    const [currentPath, setCurrentPath] = useState<Point[]>([]);
    const [hasSignature, setHasSignature] = useState(false);

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: (event: GestureResponderEvent) => {
                const { locationX, locationY } = event.nativeEvent;
                setCurrentPath([{ x: locationX, y: locationY }]);
            },
            onPanResponderMove: (event: GestureResponderEvent) => {
                const { locationX, locationY } = event.nativeEvent;
                setCurrentPath(prev => [...prev, { x: locationX, y: locationY }]);
            },
            onPanResponderRelease: () => {
                if (currentPath.length > 0) {
                    setPaths(prev => [...prev, currentPath]);
                    setCurrentPath([]);
                    if (!hasSignature) {
                        setHasSignature(true);
                        onSignatureChange?.(true);
                    }
                }
            },
        })
    ).current;

    const clear = useCallback(() => {
        setPaths([]);
        setCurrentPath([]);
        setHasSignature(false);
        onSignatureChange?.(false);
    }, [onSignatureChange]);

    // Convert paths to SVG-like path data for rendering
    const renderPaths = () => {
        const allPaths = [...paths, currentPath].filter(p => p.length > 0);

        return allPaths.map((path, pathIndex) => (
            <View key={pathIndex} style={StyleSheet.absoluteFill} pointerEvents="none">
                {path.slice(1).map((point, i) => {
                    const prevPoint = path[i];
                    const dx = point.x - prevPoint.x;
                    const dy = point.y - prevPoint.y;
                    const length = Math.sqrt(dx * dx + dy * dy);
                    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

                    return (
                        <View
                            key={i}
                            style={{
                                position: 'absolute',
                                left: prevPoint.x,
                                top: prevPoint.y - strokeWidth / 2,
                                width: length,
                                height: strokeWidth,
                                backgroundColor: strokeColor,
                                borderRadius: strokeWidth / 2,
                                transform: [{ rotate: `${angle}deg` }],
                                transformOrigin: 'left center',
                            }}
                        />
                    );
                })}
            </View>
        ));
    };

    return (
        <View style={styles.container}>
            <View
                style={[styles.canvas, { width, height }]}
                {...panResponder.panHandlers}
            >
                {renderPaths()}
                {!hasSignature && (
                    <View style={styles.placeholder} pointerEvents="none">
                        <Text style={styles.placeholderText}>✍️ Sign here</Text>
                    </View>
                )}
            </View>

            <View style={styles.actions}>
                <TouchableOpacity style={styles.clearButton} onPress={clear}>
                    <Text style={styles.clearButtonText}>Clear</Text>
                </TouchableOpacity>
                {hasSignature && (
                    <Text style={styles.signedText}>✓ Signature captured</Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
    },
    canvas: {
        borderWidth: 2,
        borderColor: COLORS.border,
        borderStyle: 'dashed',
        borderRadius: 12,
        backgroundColor: COLORS.surface,
        overflow: 'hidden',
        position: 'relative',
    },
    placeholder: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        fontSize: FONT_SIZES.md,
        color: COLORS.textSecondary,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: SPACING.sm,
        paddingHorizontal: SPACING.sm,
    },
    clearButton: {
        paddingVertical: SPACING.xs,
        paddingHorizontal: SPACING.md,
        backgroundColor: COLORS.surface,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    clearButtonText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.text,
    },
    signedText: {
        fontSize: FONT_SIZES.sm,
        color: COLORS.success,
        fontWeight: '500',
    },
});

export default SignatureCanvas;
