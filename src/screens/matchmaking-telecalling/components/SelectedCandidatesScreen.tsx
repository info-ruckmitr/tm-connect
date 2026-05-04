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
        return `${day} ${month} ${year} ${hours}:${minutes}`;
    } catch (error) {
        return dateString;
    }
};

const SelectedCandidatesScreen = ({ navigation, route }: any) => {
    const { period = 'all' } = route.params || {};
    const [candidates, setCandidates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [cursor, setCursor] = useState<number | undefined>(undefined);
    const [hasMore, setHasMore] = useState(false);

    const fetchCandidates = useCallback(async (isInitial = true) => {
        try {
            if (isInitial) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }
 
            const params: any = { 
                period,
                type: 'regular', // Added type regular as requested
            };
            
            if (!isInitial && cursor) {
                params.cursor = cursor;
            }

            console.log('Fetching selected candidates with params:', JSON.stringify(params));
            const response = await matchmakingTelecallingApi.analytics.getSelectedCandidates(params);
            console.log('Selected candidates response:', JSON.stringify(response, null, 2));

            if (response.success && response.data) {
                // Ensure we handle the nested structure response.data.data.candidates
                const candidatesData = response.data.data?.candidates || response.data.candidates || [];
                const paginationData = response.data.data?.pagination || response.data.pagination || null;

                console.log('Candidates data extracted:', candidatesData.length, 'items');

                if (isInitial) {
                    setCandidates(candidatesData);
                } else {
                    setCandidates(prev => [...prev, ...candidatesData]);
                }

                if (paginationData) {
                    setCursor(paginationData.next_cursor);
                    setHasMore(paginationData.has_more || false);
                } else {
                    setHasMore(false);
                }
            }
        } catch (error) {
            console.error('Error fetching candidates:', error);
            Alert.alert('Error', 'Failed to fetch selected candidates');
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [period, cursor]);

    useEffect(() => {
        fetchCandidates(true);
    }, [fetchCandidates]);

    const handleRefresh = () => {
        setRefreshing(true);
        setCursor(undefined);
        setHasMore(false);
        fetchCandidates(true);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && cursor) {
            fetchCandidates(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'selected':
            case 'connected':
                return '#10B981';
            case 'not_connected':
                return '#EF4444';
            case 'callback_later':
                return '#F59E0B';
            default:
                return '#64748B';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'selected':
                return 'Selected';
            case 'connected':
                return 'Connected';
            case 'not_connected':
                return 'Not Connected';
            case 'callback_later':
                return 'Callback Later';
            default:
                return status || 'Unknown';
        }
    };

    const renderCandidateCard = ({ item }: { item: any }) => (
        <View style={styles.candidateCard}>
            <View style={styles.cardHeader}>
                <View style={styles.userInfo}>
                    <View style={styles.avatar}>
                        <Ionicons name="person-circle" size={40} color="#3B82F6" />
                    </View>
                    <View style={styles.userDetails}>
                        <Text style={styles.userName}>{item.driver?.name || 'Unknown'}</Text>
                        <Text style={styles.userId}>{item.driver?.tm_id || item.driver?.unique_id || 'N/A'}</Text>
                    </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.match_status) }]}>
                    <Text style={styles.statusText}>{getStatusLabel(item.match_status)}</Text>
                </View>
            </View>

            <View style={styles.cardContent}>
                <View style={[styles.infoRow, { alignItems: 'flex-start' }]}>
                    <Text style={styles.label}>Job:</Text>
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                        <Text style={styles.value}>{item.job?.job_id}</Text>
                        <Text style={[styles.value, { fontSize: 11, color: '#64748B' }]} numberOfLines={1}>{item.job?.job_title}</Text>
                    </View>
                </View>

                <View style={styles.infoRow}>
                    <Text style={styles.label}>Transporter:</Text>
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                        <Text style={styles.value}>{item.transporter?.name}</Text>
                        <Text style={[styles.value, { fontSize: 10, color: '#94A3B8' }]}>{item.transporter?.tm_id}</Text>
                    </View>
                </View>

                <View style={styles.infoRow}>
                    <Text style={styles.label}>Mobile:</Text>
                    <TouchableOpacity
                        onPress={() => {
                            if (item.driver?.mobile) {
                                Clipboard.setString(item.driver.mobile);
                                Alert.alert('Copied', `Phone number copied to clipboard`);
                            }
                        }}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
                    >
                        <Text style={styles.value}>{item.driver?.mobile ? `******${item.driver.mobile.slice(-4)}` : 'N/A'}</Text>
                        <FontAwesome6 name="copy" size={12} color="#94A3B8" />
                    </TouchableOpacity>
                </View>

                <View style={styles.infoRow}>
                    <Text style={styles.label}>Selected At:</Text>
                    <Text style={styles.value}>{item.selected_at || 'N/A'}</Text>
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

            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Selected Candidates</Text>
                    <Text style={styles.headerSubtitle}>Period: {period.toUpperCase()}</Text>
                </View>
            </View>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Loading candidates...</Text>
                </View>
            ) : (
                <FlatList
                    data={candidates}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderCandidateCard}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={renderFooter}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="people-outline" size={64} color="#CBD5E1" />
                            <Text style={styles.emptyText}>No selected candidates</Text>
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
    listContent: {
        paddingHorizontal: 12,
        paddingVertical: 12,
    },
    candidateCard: {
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

export default SelectedCandidatesScreen;
