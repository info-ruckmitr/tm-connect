import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { useResponsiveScale } from '../../hooks/responsive';

interface LeadCardSkeletonProps {
    count?: number;
}

const SkeletonBox = ({ width, height, style }: { width: number | string; height: number; style?: any }) => {
    const animatedValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(animatedValue, {
                    toValue: 1,
                    duration: 1000,
                    easing: Easing.ease,
                    useNativeDriver: true,
                }),
                Animated.timing(animatedValue, {
                    toValue: 0,
                    duration: 1000,
                    easing: Easing.ease,
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, [animatedValue]);

    const opacity = animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.7],
    });

    return (
        <Animated.View
            style={[
                {
                    width,
                    height,
                    backgroundColor: '#E2E8F0',
                    borderRadius: 8,
                    opacity,
                },
                style,
            ]}
        />
    );
};

const SingleLeadCardSkeleton = () => {
    const { responsive } = useResponsiveScale();

    return (
        <View style={styles.skeletonCard}>
            {/* Header with avatar and status */}
            <View style={styles.skeletonHeader}>
                <View style={styles.skeletonProfileRow}>
                    <SkeletonBox width={44} height={44} style={styles.skeletonAvatar} />
                    <View style={styles.skeletonInfo}>
                        <SkeletonBox width={120} height={16} style={{ marginBottom: 6 }} />
                        <SkeletonBox width={150} height={12} />
                    </View>
                </View>
                <SkeletonBox width={80} height={28} style={{ borderRadius: 8 }} />
            </View>

            {/* Stats Grid */}
            <View style={styles.skeletonStatsGrid}>
                <View style={styles.skeletonStatItem}>
                    <SkeletonBox width={40} height={10} style={{ marginBottom: 6 }} />
                    <SkeletonBox width={60} height={14} />
                </View>
                <View style={styles.skeletonStatItem}>
                    <SkeletonBox width={30} height={10} style={{ marginBottom: 6 }} />
                    <SkeletonBox width={50} height={14} />
                </View>
                <View style={styles.skeletonStatItem}>
                    <SkeletonBox width={30} height={10} style={{ marginBottom: 6 }} />
                    <SkeletonBox width={45} height={14} />
                </View>
                <View style={styles.skeletonStatItem}>
                    <SkeletonBox width={50} height={10} style={{ marginBottom: 6 }} />
                    <SkeletonBox width={55} height={14} />
                </View>
            </View>

            {/* Meta Info */}
            <View style={styles.skeletonMetaContainer}>
                <View style={styles.skeletonMetaLeft}>
                    <SkeletonBox width="90%" height={10} style={{ marginBottom: 9 }} />
                    <SkeletonBox width="85%" height={10} style={{ marginBottom: 9 }} />
                    <SkeletonBox width="95%" height={10} style={{ marginBottom: 9 }} />
                    <SkeletonBox width="88%" height={10} />
                </View>
                <View style={styles.skeletonMetaButtons}>
                    <SkeletonBox width={70} height={32} style={{ borderRadius: 10, marginBottom: 8 }} />
                    <SkeletonBox width={70} height={32} style={{ borderRadius: 10 }} />
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.skeletonActions}>
                <SkeletonBox width="48%" height={50} style={{ borderRadius: 25 }} />
                <SkeletonBox width="48%" height={50} style={{ borderRadius: 25 }} />
            </View>
        </View>
    );
};

export const LeadCardSkeleton: React.FC<LeadCardSkeletonProps> = ({ count = 3 }) => {
    return (
        <>
            {Array.from({ length: count }).map((_, index) => (
                <SingleLeadCardSkeleton key={index} />
            ))}
        </>
    );
};

const styles = StyleSheet.create({
    skeletonCard: {
        backgroundColor: '#FFFFFF',
        marginBottom: 16,
        marginHorizontal: 12,
        borderRadius: 24,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 1,
    },
    skeletonHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    skeletonProfileRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        flex: 1,
    },
    skeletonAvatar: {
        borderRadius: 22,
        marginRight: 10,
    },
    skeletonInfo: {
        flex: 1,
        paddingTop: 2,
    },
    skeletonStatsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        marginBottom: 10,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    skeletonStatItem: {
        flex: 1,
    },
    skeletonMetaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    skeletonMetaLeft: {
        flex: 1,
    },
    skeletonMetaButtons: {
        flexDirection: 'column',
    },
    skeletonActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 0,
    },
});

export default LeadCardSkeleton;
