import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Image,
    Dimensions,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { apiClient } from '../../services/api/client';
import { getTelecallerImageUrl } from '../../utils/imageHelper';

const { width } = Dimensions.get('window');

interface CallHistoryItem {
    id: number;
    user_name: string;
    user_mobile: string;
    call_status: string;
    created_at: string;
    user_tm_id: string;
    image_path: string | null;
    call_feedback: string | null;
    process: string | null;
    call_recording: {
        url: string | null;
        duration_seconds: number;
        duration_formatted: string;
    };
}

const MemberCallsListScreen = ({ route, navigation }: any) => {
    const { category, memberName, userId, dateFilter } = route.params || {};
    const [selectedFilter, setSelectedFilter] = useState(category || 'All');
    const [history, setHistory] = useState<CallHistoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [summary, setSummary] = useState<any>(null);
    const [nextPageCursor, setNextPageCursor] = useState<number | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    const filters = ['Connected', 'Not Connected', 'Callback'];

    const getStatusForFilter = (filter: string) => {
        switch (filter) {
            case 'Connected': return 'connected';
            case 'Not Connected': return 'not_connected';
            case 'Callback': return 'callback_later';
            default: return 'all';
        }
    };

    const fetchCallHistory = async (status = selectedFilter, isRefreshing = false, cursor: number | null = null) => {
        try {
            if (cursor) {
                setLoadingMore(true);
            } else if (!isRefreshing) {
                setLoading(true);
            }

            const statusParam = getStatusForFilter(status);
            const apiFilter = dateFilter === 'all' ? 'today' : (dateFilter || 'today');

            let url = `/admin/tele-call-history?filter=${apiFilter}&status=${statusParam}`;
            if (cursor) {
                url += `&cursor=${cursor}`;
            }

            const response = await apiClient.post(url, {
                user_id: userId?.toString() || "3"
            });

            if (response.success && response.data) {
                const apiData = (response.data as any).data || response.data;

                if (apiData) {
                    if (cursor) {
                        setHistory(prev => [...prev, ...(apiData.history || [])]);
                    } else {
                        setHistory(apiData.history || []);
                    }

                    setSummary(apiData.summary || null);
                    setNextPageCursor(apiData.pagination?.next_cursor || null);
                    setHasMore(apiData.pagination?.has_more || false);
                }
            }
        } catch (error) {
            console.error('Error fetching call history:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        setHistory([]);
        setNextPageCursor(null);
        setHasMore(false);
        fetchCallHistory();
    }, [userId, dateFilter]);

    const handleFilterChange = (filter: string) => {
        setSelectedFilter(filter);
        setHistory([]);
        setNextPageCursor(null);
        setHasMore(false);
        fetchCallHistory(filter);
    };

    const onRefresh = () => {
        setRefreshing(true);
        setNextPageCursor(null);
        setHasMore(false);
        fetchCallHistory(selectedFilter, true);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && nextPageCursor) {
            fetchCallHistory(selectedFilter, false, nextPageCursor);
        }
    };

    const renderCallItem = ({ item }: { item: CallHistoryItem }) => (
        <TouchableOpacity style={styles.callItem}>
            {item.image_path ? (
                <Image
                    source={{ uri: getTelecallerImageUrl(item.image_path) ?? undefined }}
                    style={styles.avatar}
                />
            ) : (
                <View style={[styles.avatar, styles.iconAvatar]}>
                    <Ionicons name="person" size={24} color={Colors.textSecondary} />
                </View>
            )}
            <View style={styles.callDetails}>
                <View style={styles.topRow}>
                    <Text style={styles.callerName} numberOfLines={1}>{item.user_name}</Text>
                    {item.call_recording?.duration_formatted && (
                        <Text style={styles.durationText}>{item.call_recording.duration_formatted}</Text>
                    )}
                </View>
                <Text style={styles.tmId}>{item.user_tm_id}</Text>

                <View style={styles.statusRow}>
                    <Ionicons
                        name={item.call_status === 'connected' ? 'checkmark-circle-outline' : 'close-circle-outline'}
                        size={14}
                        color={item.call_status === 'connected' ? '#10B981' : '#EF4444'}
                    />
                    <Text style={styles.phoneNumber}> • {item.user_mobile}</Text>
                    {item.process && (
                        <Text style={styles.processText}> • {item.process}</Text>
                    )}
                </View>

                {item.call_feedback && (
                    <View style={styles.remarkContainer}>
                        <Text style={styles.remarkText}>Remarks: {item.call_feedback}</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
                    <Ionicons name="close" size={28} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{memberName || 'Calls List'}</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Filter Chips */}
            <View style={styles.filterContainer}>
                <FlatList
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={filters}
                    keyExtractor={(item) => item}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[
                                styles.filterChip,
                                selectedFilter === item && styles.activeFilterChip
                            ]}
                            onPress={() => handleFilterChange(item)}
                        >
                            <Text style={[
                                styles.filterText,
                                selectedFilter === item && styles.activeFilterText
                            ]}>
                                {item}
                                {summary && item !== 'All' ? ` (${summary[getStatusForFilter(item)]})` : ''}
                            </Text>
                        </TouchableOpacity>
                    )}
                    contentContainerStyle={styles.filterListContent}
                />
            </View>

            <Text style={styles.sectionTitle}>Recent call</Text>

            {loading && !refreshing ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={history}
                    keyExtractor={(item, index) => `${item.id}-${index}`}
                    renderItem={renderCallItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={
                        loadingMore ? (
                            <View style={{ paddingVertical: 20 }}>
                                <ActivityIndicator size="small" color={Colors.primary} />
                            </View>
                        ) : null
                    }
                    ListEmptyComponent={
                        <View style={{ marginTop: 50, alignItems: 'center' }}>
                            <Text style={{ color: Colors.textSecondary }}>No call history found</Text>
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
        backgroundColor: '#FFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    closeButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text,
    },
    filterContainer: {
        marginTop: 10,
        marginBottom: 20,
    },
    filterListContent: {
        paddingHorizontal: 20,
    },
    filterChip: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 25,
        backgroundColor: '#F3F4F6',
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    activeFilterChip: {
        backgroundColor: Colors.primary + '10',
        borderColor: Colors.primary,
    },
    filterText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    activeFilterText: {
        color: Colors.primary,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text,
        marginHorizontal: 20,
        marginBottom: 15,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    callItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F3F4F6',
    },
    iconAvatar: {
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    callDetails: {
        flex: 1,
        marginLeft: 15,
    },
    callerName: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: 2,
    },
    tmId: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    phoneNumber: {
        fontSize: 13,
        color: Colors.textSecondary,
    },
    processText: {
        fontSize: 13,
        color: Colors.textSecondary,
        fontStyle: 'italic',
    },
    remarkContainer: {
        marginTop: 6,
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        borderLeftWidth: 3,
        borderLeftColor: Colors.primary,
    },
    remarkText: {
        fontSize: 12,
        color: Colors.text,
        fontWeight: '500',
    },
    tagContainer: {
        backgroundColor: '#FEE2E2',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        marginLeft: 8,
    },
    tagText: {
        fontSize: 10,
        color: '#EF4444',
        fontWeight: '700',
    },
    rightSection: {
        alignItems: 'flex-end',
    },
    timeText: {
        fontSize: 13,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    durationText: {
        fontSize: 12,
        color: Colors.primary,
        fontWeight: '700',
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
    },
    infoIcon: {
        padding: 5,
    },
});

export default MemberCallsListScreen;
