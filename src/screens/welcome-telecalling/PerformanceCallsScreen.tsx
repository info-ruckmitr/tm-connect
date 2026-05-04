import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useResponsiveScale } from '../../hooks/responsive';
import { Colors } from '../../theme/colors';
import { api } from '../../services/api';

interface PerformanceCall {
    id: string;
    user_id: string;
    name: string;
    mobile: string;
    unique_id: string;
    role: string;
    type: string;
    source_group: string;
    status: string;
    feedback: string;
    created_at: string;
    call_date: string;
    call_time: string;
    time_ago: string;
}

const PerformanceCallsScreen = ({ navigation, route }: any) => {
    const { scale } = useResponsiveScale();
    const [calls, setCalls] = useState<PerformanceCall[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(false);

    const filter = route.params?.filter || 'today';

    const fetchCalls = useCallback(async (cursor?: string, isRefresh = false) => {
        if (!isRefresh && !cursor) setLoading(true);
        if (cursor) setLoadingMore(true);

        try {
            const response = await api.performance.getPerformanceCalls(filter, cursor);
            console.log('DEBUG: API Response success:', response.success);

            if (response.success && response.data) {
                const resData = response.data;
                console.log('DEBUG: Response Data keys:', Object.keys(resData));

                // Try different common data keys
                let newData: PerformanceCall[] = [];
                if (Array.isArray(resData.data)) {
                    newData = resData.data;
                    console.log('DEBUG: Found data in .data, length:', newData.length);
                } else if (Array.isArray(resData.result)) {
                    newData = resData.result;
                    console.log('DEBUG: Found data in .result, length:', newData.length);
                } else if (Array.isArray(resData)) {
                    newData = resData;
                    console.log('DEBUG: Response is direct array, length:', newData.length);
                }

                if (isRefresh || !cursor) {
                    setCalls(newData);
                } else {
                    setCalls(prev => [...prev, ...newData]);
                }

                // Handle pagination
                const pagination = resData.pagination || resData.meta || {};
                setNextCursor(pagination.next_cursor || null);
                setHasMore(!!pagination.has_more);

                console.log('DEBUG: setCalls executed with', newData.length, 'items');
            } else {
                console.error('DEBUG: API Error or no data:', response.error);
            }
        } catch (error) {
            console.error('DEBUG: Exception in fetchCalls:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [filter]);

    useEffect(() => {
        fetchCalls();
    }, [fetchCalls]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchCalls(undefined, true);
    };

    const loadMore = () => {
        if (!loadingMore && hasMore && nextCursor) {
            fetchCalls(nextCursor);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'connected': return '#10B981';
            case 'not_connected': return '#F59E0B';
            case 'callback': return '#3B82F6';
            default: return '#64748B';
        }
    };

    const renderHeader = () => (
        <View style={s.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                <Ionicons name="arrow-back" size={24} color="#1E293B" />
            </TouchableOpacity>
            <View style={s.headerTitleContainer}>
                <Text style={s.headerTitle}>Total Calls</Text>
                <Text style={s.headerSubtitle}>{filter.charAt(0).toUpperCase() + filter.slice(1)} Summary</Text>
            </View>
            <View style={s.countBadge}>
                <Text style={s.countText}>{calls.length}</Text>
            </View>
        </View>
    );

    const renderCallItem = ({ item }: { item: PerformanceCall }) => (
        <TouchableOpacity
            style={s.callCard}
            onPress={() => {
                if (item.role === 'driver') {
                    navigation.navigate('DriverProfile', { driverData: { id: item.user_id } });
                } else {
                    navigation.navigate('CustomerDetails', { customer: item });
                }
            }}
        >
            <View style={s.cardTop}>
                <View style={s.avatarContainer}>
                    <View style={[s.avatar, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                        <Ionicons name="person" size={20} color={getStatusColor(item.status)} />
                    </View>
                </View>
                <View style={s.infoContainer}>
                    <Text style={s.nameText} numberOfLines={1}>{item.name}</Text>
                    <Text style={s.idText}>{item.unique_id}</Text>
                </View>
                <View style={[s.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
                    <View style={[s.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
                    <Text style={[s.statusText, { color: getStatusColor(item.status) }]}>
                        {item.status?.replace('_', ' ')}
                    </Text>
                </View>
            </View>

            <View style={s.cardDivider} />

            <View style={s.cardBottom}>
                <View style={s.detailRow}>
                    <Ionicons name="chatbubble-ellipses-outline" size={14} color="#64748B" />
                    <Text style={s.feedbackText} numberOfLines={1}>{item.feedback || 'No feedback provided'}</Text>
                </View>
                <View style={s.metaRow}>
                    <View style={s.metaItem}>
                        <Ionicons name="time-outline" size={14} color="#94A3B8" />
                        <Text style={s.metaText}>{item.call_time}</Text>
                    </View>
                    <View style={s.metaDot} />
                    <Text style={s.timeAgoText}>{item.time_ago}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={s.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            {renderHeader()}

            {loading && !refreshing ? (
                <View style={s.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={calls}
                    renderItem={renderCallItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={s.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
                    }
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={loadingMore ? <ActivityIndicator style={{ marginVertical: 20 }} color={Colors.primary} /> : null}
                    ListEmptyComponent={
                        <View style={s.emptyContainer}>
                            <Ionicons name="call-outline" size={64} color="#E2E8F0" />
                            <Text style={s.emptyText}>No calls found for this period</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
};

const s = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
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
        borderRadius: 20,
    },
    headerTitleContainer: {
        flex: 1,
        marginLeft: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B',
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    countBadge: {
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    countText: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.primary,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 16,
        paddingBottom: 40,
    },
    callCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    cardTop: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        marginRight: 12,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoContainer: {
        flex: 1,
    },
    nameText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 2,
    },
    idText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
        gap: 6,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    cardDivider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginVertical: 12,
    },
    cardBottom: {
        gap: 8,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    feedbackText: {
        fontSize: 13,
        color: '#475569',
        fontWeight: '500',
        flex: 1,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    metaText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
    },
    metaDot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: '#CBD5E1',
        marginHorizontal: 8,
    },
    timeAgoText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 60,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        color: '#94A3B8',
        fontWeight: '600',
    },
});

export default PerformanceCallsScreen;
