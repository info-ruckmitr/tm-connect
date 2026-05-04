import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    StatusBar,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Clipboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../../theme/colors';
import { matchmakingTelecallingApi } from '../../../services/api';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';

const formatDateTime = (dateString: string): string => {
    try {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${day}/${month}/${year} ${hours}:${minutes}`;
    } catch (error) {
        return dateString;
    }
};

const CallHistoryListScreen = ({ navigation, route }: any) => {
    const { filter = 'today', status = null } = route.params || {};
    const [callHistory, setCallHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [cursor, setCursor] = useState<number | undefined>(undefined);
    const [hasMore, setHasMore] = useState(false);
    const [summary, setSummary] = useState<any>(null);
    const [statusFilter, setStatusFilter] = useState<string | null>(status);

    const fetchCallHistory = useCallback(async (isInitial = true) => {
        try {
            if (isInitial) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }

            const params: any = {
                filter: filter,
            };

            if (!isInitial && cursor) {
                params.cursor = cursor;
            }

            console.log('Fetching call history with params:', JSON.stringify(params));
            const response = await matchmakingTelecallingApi.analytics.getCallHistory(params);
            console.log('Call history response:', JSON.stringify(response, null, 2));

            if (response.success && response.data) {
                // Handle both nested and flat response structures
                const historyData = response.data.data?.history || response.data.history || [];
                const summaryData = response.data.data?.summary || response.data.summary || null;
                const paginationData = response.data.data?.pagination || response.data.pagination || null;

                console.log('Call history data:', historyData.length, 'items');

                if (isInitial) {
                    setCallHistory(historyData);
                    setSummary(summaryData);
                } else {
                    setCallHistory(prev => [...prev, ...historyData]);
                }

                // Update pagination
                if (paginationData) {
                    setCursor(paginationData.next_cursor);
                    setHasMore(paginationData.has_more || false);
                } else {
                    setHasMore(false);
                }
            } else {
                console.error('API returned success=false or no data:', response);
            }
        } catch (error) {
            console.error('Error fetching call history:', error);
            Alert.alert('Error', 'Failed to fetch call history');
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [filter, cursor]);

    useEffect(() => {
        fetchCallHistory(true);
    }, [filter]);

    const handleRefresh = () => {
        setRefreshing(true);
        setCursor(undefined);
        setHasMore(false);
        fetchCallHistory(true);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && cursor) {
            fetchCallHistory(false);
        }
    };

    const filteredCallHistory = statusFilter
        ? callHistory.filter(call => call.call_status === statusFilter)
        : callHistory;

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'connected':
                return '#10B981';
            case 'not_connected':
                return '#EF4444';
            case 'callback_later':
                return '#F59E0B';
            case 'pending':
                return '#94A3B8';
            default:
                return '#64748B';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'connected':
                return 'Connected';
            case 'not_connected':
                return 'Not Connected';
            case 'callback_later':
                return 'Callback Later';
            case 'pending':
                return 'Pending Feedback';
            default:
                return status;
        }
    };

    const renderCallCard = ({ item }: { item: any }) => (
        <View style={styles.callCard}>
            <View style={styles.cardHeader}>
                <View style={styles.userInfo}>
                    <View style={styles.avatar}>
                        <Ionicons name="person-circle" size={40} color="#3B82F6" />
                    </View>
                    <View style={styles.userDetails}>
                        <Text style={styles.userName}>{item.user_name}</Text>
                        <Text style={styles.userId}>{item.user_tm_id}</Text>
                    </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.call_status) }]}>
                    <Text style={styles.statusText}>{getStatusLabel(item.call_status)}</Text>
                </View>
            </View>

            <View style={styles.cardContent}>
                {/* <View style={styles.infoRow}>
                    <Text style={styles.label}>Mobile:</Text>
                    <Text style={styles.value}>{item.user_mobile}</Text>
                </View> */}
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Mobile:</Text>
                    <Text style={styles.value}>
                        <TouchableOpacity
                            onPress={() => {
                                if (item.user_mobile) {
                                    Clipboard.setString(item.user_mobile);
                                    Alert.alert(
                                        'Copied',
                                        `Phone number ******${item.user_mobile?.slice(-4) || '—'} copied to clipboard`
                                    );
                                }
                            }}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 5, // optional (RN 0.71+)
                            }}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Text style={styles.value}>
                                ******{item.user_mobile?.slice(-4) || '—'}
                            </Text>

                            <FontAwesome6 name="copy" size={12} color="#94A3B8" />
                        </TouchableOpacity>
                    </Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Process:</Text>
                    <Text style={styles.value}>{item.process}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Call Type:</Text>
                    <Text style={styles.value}>{item.call_type?.toUpperCase()}</Text>
                </View>
                {item.job_id && (
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Job ID:</Text>
                        <Text style={styles.value}>{item.job_id}</Text>
                    </View>
                )}
                {item.match_status && (
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>Match Status:</Text>
                        <Text style={styles.value}>{item.match_status}</Text>
                    </View>
                )}
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Feedback:</Text>
                    <Text style={styles.value}>{item.call_feedback || 'N/A'}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Called At:</Text>
                    <Text style={styles.value}>{formatDateTime(item.created_at)}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Assigned To:</Text>
                    <Text style={styles.value}>{item.assigned_name}</Text>
                </View>
            </View>
        </View>
    );

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={Colors.primary} />
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Call History</Text>
                    <Text style={styles.headerSubtitle}>Filter: {filter.toUpperCase()}</Text>
                </View>
            </View>

            {/* Summary Stats */}
            {summary && (
                <View style={styles.summaryContainer}>
                    <View style={styles.summaryCard}>
                        <Text style={styles.summaryLabel}>Total</Text>
                        <Text style={styles.summaryValue}>{summary.total}</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => setStatusFilter(statusFilter === 'connected' ? null : 'connected')}
                    >
                        <View style={[styles.summaryCard, { backgroundColor: '#DCFCE7' }]}>

                            <Text style={[styles.summaryLabel, { color: '#10B981' }]}>Connected</Text>
                            <Text style={[styles.summaryValue, { color: '#10B981' }]}>{summary.connected}</Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setStatusFilter(statusFilter === 'not_connected' ? null : 'not_connected')}
                    >
                        <View style={[styles.summaryCard, { backgroundColor: '#FEE2E2' }]}>
                            <Text style={[styles.summaryLabel, { color: '#EF4444' }]}>Not Connected</Text>
                            <Text style={[styles.summaryValue, { color: '#EF4444' }]}>{summary.not_connected}</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => setStatusFilter(statusFilter === 'callback_later' ? null : 'callback_later')}
                    >
                        <View style={[styles.summaryCard, { backgroundColor: '#FEF3C7' }]}>
                            <Text style={[styles.summaryLabel, { color: '#F59E0B' }]}>Callback</Text>
                            <Text style={[styles.summaryValue, { color: '#F59E0B' }]}>{summary.callback_later}</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            )}

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Loading call history...</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredCallHistory}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderCallCard}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={renderFooter}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="call-outline" size={64} color="#CBD5E1" />
                            <Text style={styles.emptyText}>No calls found</Text>
                        </View>
                    }
                />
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
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    headerTitleContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
    },
    headerSubtitle: {
        fontSize: 11,
        fontWeight: '700',
        color: '#3B82F6',
        letterSpacing: 0.5,
    },
    summaryContainer: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        gap: 8,
    },
    summaryCard: {
        flex: 1,
        backgroundColor: '#EFF6FF',
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
    },
    summaryLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: '#3B82F6',
        marginBottom: 4,
    },
    summaryValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#3B82F6',
    },
    filterButtonsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        gap: 8,
    },
    filterButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 10,
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    filterButtonActive: {
        backgroundColor: '#3B82F6',
        borderColor: '#3B82F6',
    },
    filterButtonText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748B',
    },
    filterButtonTextActive: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    listContent: {
        paddingHorizontal: 12,
        paddingVertical: 12,
    },
    callCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        overflow: 'hidden',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        marginRight: 12,
    },
    userDetails: {
        flex: 1,
    },
    userName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 2,
    },
    userId: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    cardContent: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748B',
    },
    value: {
        fontSize: 12,
        fontWeight: '700',
        color: '#0F172A',
        flex: 1,
        textAlign: 'right',
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        fontWeight: '600',
        color: '#64748B',
    },
    footerLoader: {
        paddingVertical: 20,
        alignItems: 'center',
    },
});

export default CallHistoryListScreen;
