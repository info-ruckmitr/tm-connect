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
import { useResponsiveScale } from '../../hooks/responsive';
import { Colors } from '../../theme/colors';
import { api } from '../../services/api';

const SubscriptionsListScreen = ({ navigation }: any) => {
    const { scale } = useResponsiveScale();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [subscriptions, setSubscriptions] = useState<any[]>([]);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [totalAmount, setTotalAmount] = useState<string>('0.00');

    const fetchSubscriptions = useCallback(async (cursor?: string, isRefresh = false) => {
        if (!isRefresh && !cursor) setLoading(true);
        if (cursor) setLoadingMore(true);

        try {
            const params = { cursor: cursor || undefined, per_page: 10 };
            console.log('📡 [Subscriptions List] Fetching with params:', params);
            const response = await api.performance.getSubscriptions(params);

            console.log('📡 [Subscriptions API] Full Response:', response);

            if (response.success && response.data) {
                let newData = [];
                let pagination = null;

                // Case 1: response.data.data is the array
                if (Array.isArray(response.data.data)) {
                    newData = response.data.data;
                    pagination = response.data.pagination;
                }
                // Case 1b: nested data (response.data.data.data)
                else if (response.data.data && Array.isArray(response.data.data.data)) {
                    newData = response.data.data.data;
                    pagination = response.data.data.pagination;
                }
                // Case 2: response.data.result.data
                else if (response.data.result && Array.isArray(response.data.result.data)) {
                    newData = response.data.result.data;
                    pagination = response.data.result.pagination;
                }
                // Case 3: response.data is directly the array
                else if (Array.isArray(response.data)) {
                    newData = response.data;
                }
                // Case 4: response.data.result is the array
                else if (Array.isArray(response.data.result)) {
                    newData = response.data.result;
                }

                if (isRefresh || !cursor) {
                    setSubscriptions(newData);
                } else {
                    setSubscriptions(prev => [...prev, ...newData]);
                }

                setNextCursor(pagination?.next_cursor || null);
                setHasMore(pagination?.has_more || false);

                if (response.data.total_amount !== undefined) {
                    setTotalAmount(String(response.data.total_amount));
                } else if (response.data.data?.total_amount !== undefined) {
                    setTotalAmount(String(response.data.data.total_amount));
                }
            } else {
                console.error('📡 [Subscriptions API] Error or empty data:', response.error);
            }
        } catch (error) {
            console.error('Error fetching subscriptions:', error);
            Alert.alert('Error', 'Failed to fetch subscriptions');
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, []);

    useEffect(() => {
        fetchSubscriptions();
    }, [fetchSubscriptions]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchSubscriptions(undefined, true);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && nextCursor) {
            fetchSubscriptions(nextCursor);
        }
    };

    const copyToClipboard = (text: string, label: string) => {
        Clipboard.setString(text);
        Alert.alert('Copied', `${label} copied to clipboard`);
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.headerBtn}>
                <Ionicons name="arrow-back" size={24} color="#0F172A" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Subscriptions</Text>
            <View style={styles.headerBtn} />
        </View>
    );

    const renderSubscriptionItem = ({ item }: { item: any }) => (
        <View style={styles.subscriptionCard}>
            <View style={styles.cardHeader}>
                <View style={styles.userInfo}>
                    <View style={styles.avatarPlaceholder}>
                        <FontAwesome6 name={item.user_role === 'driver' ? 'user-tie' : 'truck'} size={16} color={Colors.primary} iconStyle="solid" />
                    </View>
                    <View>
                        <Text style={styles.userName}>{item.user_name}</Text>
                        <TouchableOpacity
                            style={styles.tmIdRow}
                            onPress={() => copyToClipboard(item.user_tm_id, 'TM ID')}
                        >
                            <Text style={styles.tmId}>{item.user_tm_id}</Text>
                            <FontAwesome6 name="copy" size={10} color="#94A3B8" style={{ marginLeft: 4 }} />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: '#DCFCE7' }]}>
                    <Text style={[styles.statusText, { color: '#16A34A' }]}>{item.status.toUpperCase()}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.cardBody}>
                <View style={styles.infoRow}>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>PLAN</Text>
                        <Text style={styles.infoValue}>{item.plan_name.replace('_', ' ').toUpperCase()}</Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>AMOUNT</Text>
                        <Text style={[styles.infoValue, { color: Colors.primary }]}>₹{item.amount}</Text>
                    </View>
                </View>

                <View style={styles.infoRow}>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>PAYMENT DATE</Text>
                        <Text style={styles.infoValue}>{item.payment_date}</Text>
                        <Text style={styles.timeAgo}>{item.payment_time_ago}</Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>VALID UNTIL</Text>
                        <Text style={styles.infoValue}>{item.end_date}</Text>
                    </View>
                </View>

                <View style={styles.paymentDetails}>
                    <View style={styles.paymentIdRow}>
                        <Text style={styles.paymentIdLabel}>Payment ID:</Text>
                        <TouchableOpacity onPress={() => copyToClipboard(item.payment_id, 'Payment ID')}>
                            <Text style={styles.paymentIdValue}>{item.payment_id}</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.paymentIdRow}>
                        <Text style={styles.paymentIdLabel}>Order ID:</Text>
                        <Text style={styles.paymentIdValue}>{item.order_id}</Text>
                    </View>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            {renderHeader()}

            <FlatList
                data={subscriptions}
                renderItem={renderSubscriptionItem}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={
                    subscriptions.length > 0 ? (
                        <View style={styles.totalAmountSection}>
                            <View style={styles.totalAmountCard}>
                                <View style={styles.totalAmountInfo}>
                                    <Text style={styles.totalAmountLabel}>Total Subscription Amount</Text>
                                    <View style={styles.amountRow}>
                                        <FontAwesome6 name="indian-rupee-sign" size={24} color="#FFFFFF" iconStyle="solid" />
                                        <Text style={styles.totalAmountValue}> {parseFloat(totalAmount).toLocaleString()}</Text>
                                    </View>
                                </View>
                                <View style={styles.totalAmountIcon}>
                                    <Ionicons name="wallet" size={40} color="rgba(255,255,255,0.3)" />
                                </View>
                            </View>
                            <Text style={styles.sectionTitle}>Transaction History</Text>
                        </View>
                    ) : null
                }
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
                }
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                    loadingMore ? (
                        <ActivityIndicator size="small" color={Colors.primary} style={{ marginVertical: 20 }} />
                    ) : !hasMore && subscriptions.length > 0 ? (
                        <View style={styles.endContainer}>
                            <Text style={styles.endText}>No more subscriptions</Text>
                        </View>
                    ) : null
                }
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="receipt-outline" size={64} color="#CBD5E1" />
                            <Text style={styles.emptyText}>No subscriptions found</Text>
                        </View>
                    ) : null
                }
            />

            {loading && !refreshing && subscriptions.length === 0 && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color={Colors.primary} />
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    headerBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
    },
    listContent: {
        padding: 16,
        paddingBottom: 40,
    },
    subscriptionCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatarPlaceholder: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
    },
    tmIdRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    tmId: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '800',
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginBottom: 12,
    },
    cardBody: {
        gap: 16,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    infoItem: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B',
    },
    timeAgo: {
        fontSize: 11,
        color: '#94A3B8',
        marginTop: 2,
    },
    paymentDetails: {
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 10,
        gap: 4,
    },
    paymentIdRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    paymentIdLabel: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '500',
    },
    paymentIdValue: {
        fontSize: 11,
        color: '#1E293B',
        fontWeight: '600',
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255,255,255,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 100,
    },
    emptyText: {
        fontSize: 16,
        color: '#94A3B8',
        fontWeight: '600',
        marginTop: 12,
    },
    endContainer: {
        alignItems: 'center',
        paddingVertical: 20,
    },
    endText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
    },
    totalAmountSection: {
        marginBottom: 16,
    },
    totalAmountCard: {
        backgroundColor: Colors.primary,
        borderRadius: 24,
        padding: 24,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 15,
        elevation: 10,
        marginBottom: 20,
        overflow: 'hidden',
        position: 'relative',
    },
    totalAmountInfo: {
        zIndex: 1,
    },
    totalAmountLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 1,
        textTransform: 'uppercase',
        marginBottom: 8,
    },
    amountRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    totalAmountValue: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: '900',
    },
    totalAmountIcon: {
        position: 'absolute',
        right: -10,
        bottom: -10,
        opacity: 0.5,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1E293B',
        marginLeft: 4,
    },
});

export default SubscriptionsListScreen;
