import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    StatusBar,
    RefreshControl,
    Clipboard,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { api } from '../../services/api';

const PLAN_COLORS: Record<string, { bg: string; text: string; label: string }> = {
    job_ready: { bg: '#EFF6FF', text: '#2563EB', label: 'Job Ready' },
    verified: { bg: '#F0FDF4', text: '#16A34A', label: 'Verified' },
    premium: { bg: '#FDF4FF', text: '#9333EA', label: 'Premium' },
};

const getPlanStyle = (planName: string) =>
    PLAN_COLORS[planName] ?? { bg: '#F1F5F9', text: '#475569', label: planName };

const SubscriptionCard = ({ item, onCopy }: { item: any; onCopy: (text: string, label: string) => void }) => {
    const plan = getPlanStyle(item.plan_name);
    return (
        <View style={styles.card}>
            {/* Card Header */}
            <View style={styles.cardHeader}>
                <View style={styles.avatarWrapper}>
                    <View style={[styles.avatar, { backgroundColor: plan.bg }]}>
                        <FontAwesome6
                            name={item.user_role === 'driver' ? 'user-tie' : 'truck'}
                            size={16}
                            color={plan.text}
                            iconStyle="solid"
                        />
                    </View>
                    <View>
                        <Text style={styles.userName}>{item.user_name}</Text>
                        <TouchableOpacity
                            style={styles.tmIdRow}
                            onPress={() => onCopy(item.user_tm_id, 'TM ID')}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.tmId}>{item.user_tm_id}</Text>
                            <FontAwesome6 name="copy" size={10} color="#94A3B8" style={{ marginLeft: 4 }} />
                        </TouchableOpacity>
                        {/* <Text style={styles.mobileText}>{item.user_mobile}</Text> */}
                    </View>
                </View>
                <View style={styles.badgesCol}>
                    <View style={[styles.planBadge, { backgroundColor: plan.bg }]}>
                        <Text style={[styles.planBadgeText, { color: plan.text }]}>{plan.label}</Text>
                    </View>
                    <View style={styles.statusBadge}>
                        <View style={styles.statusDot} />
                        <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.divider} />

            {/* Info grid */}
            <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>AMOUNT</Text>
                    <Text style={[styles.infoValue, { color: Colors.primary }]}>₹{item.amount}</Text>
                </View>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>DURATION</Text>
                    <Text style={styles.infoValue}>{item.duration_months} Months</Text>
                </View>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>START</Text>
                    <Text style={styles.infoValue}>{item.start_date}</Text>
                </View>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>EXPIRES</Text>
                    <Text style={styles.infoValue}>{item.end_date}</Text>
                </View>
            </View>

            {/* Payment footer */}
            <View style={styles.paymentBox}>
                <View style={styles.paymentRow}>
                    <Ionicons name="time-outline" size={13} color="#94A3B8" />
                    <Text style={styles.paymentDate}>{item.payment_date}</Text>
                    <View style={styles.timeAgoBadge}>
                        <Text style={styles.timeAgoText}>{item.payment_time_ago}</Text>
                    </View>
                </View>
                <View style={styles.paymentIdGrid}>
                    <TouchableOpacity
                        style={styles.paymentIdPill}
                        onPress={() => onCopy(item.payment_id, 'Payment ID')}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.paymentIdLabel}>Pay ID</Text>
                        <Text style={styles.paymentIdValue} numberOfLines={1}>{item.payment_id}</Text>
                        <FontAwesome6 name="copy" size={9} color="#94A3B8" style={{ marginLeft: 3 }} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.paymentIdPill}
                        onPress={() => onCopy(item.order_id, 'Order ID')}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.paymentIdLabel}>Order ID</Text>
                        <Text style={styles.paymentIdValue} numberOfLines={1}>{item.order_id}</Text>
                        <FontAwesome6 name="copy" size={9} color="#94A3B8" style={{ marginLeft: 3 }} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const SelfSubscriptionsScreen = ({ navigation }: any) => {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [items, setItems] = useState<any[]>([]);
    const [nextCursor, setNextCursor] = useState<number | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [totalAmount, setTotalAmount] = useState<number>(0);
    const [totalCount, setTotalCount] = useState<number>(0);

    const fetchData = useCallback(async (cursor?: number, isRefresh = false) => {
        if (!isRefresh && !cursor) setLoading(true);
        if (cursor) setLoadingMore(true);

        try {
            const params: any = { per_page: 10 };
            if (cursor) params.cursor = cursor;

            const response = await api.performance.getSelfSubscriptions(params);

            if (response.success && response.data) {
                const raw = response.data;
                // Handle both wrapped {data:{...}} and direct {data:[...]} shapes
                const dataPayload = raw.data ?? raw;
                const list: any[] = Array.isArray(dataPayload)
                    ? dataPayload
                    : (Array.isArray(dataPayload?.data) ? dataPayload.data : []);

                const pagination = raw.pagination ?? dataPayload?.pagination ?? null;

                if (isRefresh || !cursor) {
                    setItems(list);
                } else {
                    setItems(prev => [...prev, ...list]);
                }

                setNextCursor(pagination?.next_cursor ?? null);
                setHasMore(pagination?.has_more ?? false);

                const amount = raw.total_amount ?? dataPayload?.total_amount;
                const count = raw.total_count ?? dataPayload?.total_count;
                if (amount !== undefined) setTotalAmount(Number(amount));
                if (count !== undefined) setTotalCount(Number(count));
            }
        } catch (err) {
            console.error('[SelfSubscriptions] Error:', err);
            Alert.alert('Error', 'Failed to fetch subscriptions. Please try again.');
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData(undefined, true);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && nextCursor) {
            fetchData(nextCursor);
        }
    };

    const onCopy = (text: string, label: string) => {
        Clipboard.setString(text);
        Alert.alert('Copied', `${label} copied to clipboard`);
    };

    const renderHeader = () => (
        <View>
            {/* Summary card */}
            <View style={styles.summaryCard}>
                <View style={styles.summaryLeft}>
                    <Text style={styles.summaryLabel}>TOTAL SUBSCRIPTION REVENUE</Text>
                    <View style={styles.amountRow}>
                        <FontAwesome6 name="indian-rupee-sign" size={22} color="#FFFFFF" iconStyle="solid" />
                        <Text style={styles.summaryAmount}> {totalAmount.toLocaleString('en-IN')}</Text>
                    </View>
                    <View style={styles.countRow}>
                        <Ionicons name="people" size={14} color="rgba(255,255,255,0.8)" />
                        <Text style={styles.countText}> {totalCount} subscriptions total</Text>
                    </View>
                </View>
                <View style={styles.summaryIconBg}>
                    <Ionicons name="wallet" size={56} color="rgba(255,255,255,0.15)" />
                </View>
            </View>

            <Text style={styles.sectionTitle}>Recent Transactions</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color="#0F172A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Subscriptions</Text>
                <View style={styles.backBtn} />
            </View>

            <FlatList
                data={items}
                keyExtractor={item => String(item.id)}
                renderItem={({ item }) => <SubscriptionCard item={item} onCopy={onCopy} />}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={items.length > 0 ? renderHeader : null}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
                }
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.4}
                ListFooterComponent={
                    loadingMore ? (
                        <ActivityIndicator size="small" color={Colors.primary} style={{ marginVertical: 20 }} />
                    ) : !hasMore && items.length > 0 ? (
                        <View style={styles.endRow}>
                            <Ionicons name="checkmark-circle" size={16} color="#94A3B8" />
                            <Text style={styles.endText}>  All subscriptions loaded</Text>
                        </View>
                    ) : null
                }
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="receipt-outline" size={64} color="#CBD5E1" />
                            <Text style={styles.emptyTitle}>No Subscriptions Yet</Text>
                            <Text style={styles.emptySubtext}>
                                Subscriptions you help convert will appear here
                            </Text>
                        </View>
                    ) : null
                }
            />

            {/* Full-screen loader on first load */}
            {loading && !refreshing && items.length === 0 && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Loading subscriptions...</Text>
                </View>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    backBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
    },
    // List
    listContent: {
        padding: 16,
        paddingBottom: 40,
    },
    // Summary card
    summaryCard: {
        backgroundColor: Colors.primary,
        borderRadius: 24,
        padding: 24,
        marginBottom: 20,
        overflow: 'hidden',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 10,
    },
    summaryLeft: {
        flex: 1,
    },
    summaryLabel: {
        color: 'rgba(255,255,255,0.75)',
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 1,
        textTransform: 'uppercase',
        marginBottom: 10,
    },
    amountRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    summaryAmount: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    countRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    countText: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 13,
        fontWeight: '600',
    },
    summaryIconBg: {
        position: 'absolute',
        right: -10,
        bottom: -12,
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 12,
        marginLeft: 2,
    },
    // Card
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    avatarWrapper: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        flex: 1,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    userName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 2,
    },
    tmIdRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    tmId: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    mobileText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
    },
    badgesCol: {
        alignItems: 'flex-end',
        gap: 6,
    },
    planBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    planBadgeText: {
        fontSize: 11,
        fontWeight: '800',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0FDF4',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 20,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#16A34A',
        marginRight: 4,
    },
    statusText: {
        fontSize: 9,
        fontWeight: '800',
        color: '#16A34A',
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginBottom: 12,
    },
    // Info grid
    infoGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 12,
        gap: 12,
    },
    infoItem: {
        flex: 1,
        minWidth: '40%',
    },
    infoLabel: {
        fontSize: 9,
        color: '#94A3B8',
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 3,
    },
    infoValue: {
        fontSize: 13,
        fontWeight: '700',
        color: '#1E293B',
    },
    // Payment box
    paymentBox: {
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 10,
        gap: 8,
    },
    paymentRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    paymentDate: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        flex: 1,
    },
    timeAgoBadge: {
        backgroundColor: '#FEF3C7',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    timeAgoText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#92400E',
    },
    paymentIdGrid: {
        flexDirection: 'row',
        gap: 8,
    },
    paymentIdPill: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        overflow: 'hidden',
    },
    paymentIdLabel: {
        fontSize: 9,
        color: '#94A3B8',
        fontWeight: '700',
        marginRight: 4,
    },
    paymentIdValue: {
        fontSize: 10,
        color: '#475569',
        fontWeight: '600',
        flex: 1,
    },
    // Empty / end / loading states
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(248,250,252,0.95)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#64748B',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 13,
        color: '#94A3B8',
        marginTop: 6,
        textAlign: 'center',
        paddingHorizontal: 30,
    },
    endRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 20,
    },
    endText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
    },
});

export default SelfSubscriptionsScreen;
