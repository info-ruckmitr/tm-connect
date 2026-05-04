import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    StatusBar,
    Image,
    TextInput,
    Alert,
    Clipboard,
    Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useResponsiveScale } from '../../hooks/responsive';
import { matchmakingTelecallingApi, IVR_CONFIG } from '../../services/api';
import { getTelecallerImageUrl } from '../../utils/imageHelper';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { useAppSelector } from '../../store';

const GreenlinePendingScreen = ({ navigation, route }: any) => {
    const { scale } = useResponsiveScale();
    const period = route.params?.period || 'all';

    const [data, setData] = useState<any[]>([]);
    const [summary, setSummary] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [nextCursor, setNextCursor] = useState<number | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<'all' | 'connected' | 'called' | 'not_called'>('all');
    const { user } = useAppSelector((state: any) => state.auth);

    const handleCall = async (item: any, type: 'manual' | 'ivr') => {
        if (!item.mobile) {
            Alert.alert('Error', 'Mobile number not available');
            return;
        }

        const reqBody: any = {
            user_id: String(item.driver_id),
            user_name: item.name,
            user_mobile: item.mobile,
            user_tm_id: item.unique_id,
            assigned_to: String(user?.id || 0),
            assigned_name: user?.name || '',
            assigned_number: user?.mobile || '',
            did_number: IVR_CONFIG.getDidNumber(user?.emp_for),
            process: `Greenline Pending Screening - ${type === 'manual' ? 'Manual' : 'IVR'}`,
            call_type: type,
            job_id: item.job_id || 0,
        };

        try {
            const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);

            if (response.data?.success === false) {
                // If there's a pending feedback, we could show a sheet here, 
                // but for simplicity in this screen, we'll alert or navigate
                Alert.alert('Pending Feedback', response.data?.message || 'Please submit pending feedback first.');
                return;
            }

            const callLogId = response.data?.call_log_id || response.data?.id || response.data?.data?.id;

            await savePendingFeedback({
                leadData: {
                    id: item.driver_id,
                    name: item.name,
                    mobile: item.mobile,
                    role: 'driver',
                    tmid: item.unique_id,
                    job_id: item.job_id,
                },
                callType: type,
                timestamp: Date.now(),
                callLogId: callLogId ? String(callLogId) : '',
            });

            if (type === 'manual') {
                const dialerNumber = String(item.mobile).replace(/[^\d+]/g, '');
                Linking.openURL(`tel:${dialerNumber}`);
            } else if (response.data?.phone) {
                const dialerNumber = String(response.data.phone).replace(/[^\d+]/g, '');
                Linking.openURL(`tel:${dialerNumber}`);
            }

            // Standardize navigation with a delay to allow dialer to trigger properly
            setTimeout(() => {
                navigation.navigate('ApplicantFeedback', {
                    leadData: {
                        id: item.driver_id,
                        name: item.name,
                        mobile: item.mobile,
                        role: 'driver',
                        tmid: item.unique_id,
                        job_id: item.job_id,
                    },
                    callType: type,
                    callLogId: callLogId ? String(callLogId) : undefined,
                    isJobMatching: true,
                    isIvrCall: type === 'ivr',
                });
            }, type === 'manual' ? 500 : 800);
        } catch (error) {
            console.error('Error initiating call:', error);
            Alert.alert('Error', 'Failed to initiate call');
        }
    };

    const fetchData = useCallback(async (cursor?: number, isRefresh = false) => {
        if (!isRefresh && !cursor) setLoading(true);
        if (cursor) setLoadingMore(true);

        try {
            const response = await matchmakingTelecallingApi.analytics.getScreeningPendingAnalytics({
                period,
                cursor,
                per_page: 20
            });

            if (response.success) {
                const resData = response.data;
                const newList = resData.data || [];

                if (isRefresh || !cursor) {
                    setData(newList);
                    setSummary(resData.summary);
                } else {
                    setData(prev => [...prev, ...newList]);
                }

                setNextCursor(resData.pagination?.next_cursor || null);
                setHasMore(!!resData.pagination?.has_more);
            }
        } catch (error) {
            console.error('Error fetching screening pending:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [period]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData(undefined, true);
    };

    const loadMore = () => {
        if (!loadingMore && hasMore && nextCursor) {
            fetchData(nextCursor);
        }
    };

    const filteredData = useMemo(() => {
        let result = data;

        // Apply category filter
        if (activeFilter === 'connected') {
            result = result.filter(item => item.call_status === 'Connected');
        } else if (activeFilter === 'called') {
            // "Called" includes Connected and any other status that isn't null/empty
            result = result.filter(item => item.call_status && item.call_status !== 'Not Called');
        } else if (activeFilter === 'not_called') {
            result = result.filter(item => !item.call_status || item.call_status === 'Not Called');
        }

        if (!searchQuery) return result;
        return result.filter(item =>
            item.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.unique_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.mobile?.includes(searchQuery)
        );
    }, [data, searchQuery, activeFilter]);

    const renderKPI = (type: typeof activeFilter, label: string, value: any, color: string, icon: string) => (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setActiveFilter(activeFilter === type ? 'all' : type)}
            style={[
                styles.kpiCard,
                { padding: scale(10), borderRadius: scale(16), gap: scale(10) },
                activeFilter === type && { backgroundColor: color + '10', borderColor: color, borderWidth: 1 }
            ]}
        >
            <View style={[styles.kpiIcon, { backgroundColor: color + '15', width: scale(32), height: scale(32), borderRadius: scale(10) }]}>
                <Ionicons name={icon} size={scale(16)} color={color} />
            </View>
            <View>
                <Text style={[styles.kpiValue, { fontSize: scale(15) }]}>{value || 0}</Text>
                <Text style={[styles.kpiLabel, { fontSize: scale(9) }]}>{label}</Text>
            </View>
        </TouchableOpacity>
    );

    const renderItem = ({ item }: { item: any }) => (
        <View
            style={[styles.leadCard, { marginBottom: scale(16), padding: scale(16), borderRadius: scale(24) }]}
        >
            <View style={[styles.leadHeader, { marginBottom: scale(14) }]}>
                <View style={styles.leadProfileRow}>
                    <View style={[styles.avatarPlaceholder, { width: scale(44), height: scale(44), borderRadius: scale(22) }]}>
                        {item.images ? (
                            <Image
                                source={{ uri: getTelecallerImageUrl(item.images) as string }}
                                style={[styles.avatarImage, { borderRadius: scale(22) }]}
                                resizeMode="cover"
                            />
                        ) : (
                            <Ionicons
                                name="person"
                                size={scale(20)}
                                color="#94A3B8"
                            />
                        )}
                    </View>
                    <View style={[styles.leadInfo, { marginLeft: scale(12) }]}>
                        <Text style={[styles.leadName, { fontSize: scale(16) }]}>{item.name}</Text>
                        <View style={[styles.leadIdRow, { marginTop: scale(2) }]}>
                            <Text style={[styles.leadId, { fontSize: scale(12) }]}>{item.unique_id}</Text>
                            <TouchableOpacity
                                onPress={() => {
                                    Clipboard.setString(item.unique_id);
                                    Alert.alert('Copied', `TMID ${item.unique_id} copied to clipboard`);
                                }}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <Ionicons name="copy-outline" size={scale(12)} color="#94A3B8" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <View style={[styles.statusBadge, { 
                    backgroundColor: item.call_status === 'Connected' ? '#ECFDF5' : '#FEF2F2',
                    paddingHorizontal: scale(10),
                    paddingVertical: scale(4),
                    borderRadius: scale(8)
                }]}>
                    <Text style={[styles.statusBadgeText, { 
                        color: item.call_status === 'Connected' ? '#10B981' : '#EF4444',
                        fontSize: scale(10)
                    }]}>{item.call_status?.toUpperCase()}</Text>
                </View>
            </View>

            <View style={[styles.leadStatsGrid, { gap: scale(8), paddingVertical: scale(12) }]}>
                <View style={styles.statGridItem}>
                    <Text style={[styles.gridLabel, { fontSize: scale(9) }]}>STATE</Text>
                    <Text style={[styles.gridValue, { fontSize: scale(12) }]}>{item.state || 'N/A'}</Text>
                </View>
                <View style={styles.statGridItem}>
                    <Text style={[styles.gridLabel, { fontSize: scale(9) }]}>EXP</Text>
                    <Text style={[styles.gridValue, { fontSize: scale(12) }]}>{item.experience || 'N/A'}</Text>
                </View>
                <View style={styles.statGridItem}>
                    <Text style={[styles.gridLabel, { fontSize: scale(9) }]}>INCOME</Text>
                    <Text style={[styles.gridValue, { fontSize: scale(12) }]}>{item.income || 'N/A'}</Text>
                </View>
            </View>

            <View style={[styles.leadMetaContainer, { paddingVertical: scale(12) }]}>
                <View style={styles.metaLeft}>
                    <View style={[styles.metaRow, { marginBottom: scale(6) }]}>
                        <View style={[styles.dot, { backgroundColor: '#3B82F6', width: scale(6), height: scale(6), borderRadius: scale(3), marginRight: scale(8) }]} />
                        <Text style={[styles.metaText, { fontSize: scale(11) }]}>Last Call: <Text style={styles.metaBold}>{item.last_call_at || 'Never'}</Text></Text>
                    </View>
                    <View style={[styles.metaRow, { marginBottom: scale(6) }]}>
                        <View style={[styles.dot, { backgroundColor: item.call_feedback ? '#10B981' : '#F59E0B', width: scale(6), height: scale(6), borderRadius: scale(3), marginRight: scale(8) }]} />
                        <Text style={[styles.metaText, { fontSize: scale(11) }]} numberOfLines={1}>Feedback: <Text style={styles.metaBold}>{item.call_feedback || 'No feedback'}</Text></Text>
                    </View>
                </View>
                <View style={[styles.metaButtons, { gap: scale(8) }]}>
                    <TouchableOpacity
                        style={[styles.metaBtn, { width: scale(36), height: scale(36), borderRadius: scale(18) }]}
                        onPress={() => navigation.navigate('DriverProfile', { driverData: { id: item.driver_id } })}
                    >
                        <Ionicons name="eye-outline" size={scale(18)} color="#3B82F6" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.metaBtn, { width: scale(36), height: scale(36), borderRadius: scale(18) }]}
                        onPress={() => navigation.navigate('CallHistory', { customer: { ...item, id: item.driver_id, role: 'DRIVER' }, module: 'matchmaking' })}
                    >
                        <Ionicons name="time-outline" size={scale(18)} color="#64748B" />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={[styles.leadActions, { gap: scale(10), marginTop: scale(4) }]}>
                <TouchableOpacity
                    style={[styles.manualCallBtn, { height: scale(44), borderRadius: scale(22) }]}
                    onPress={() => handleCall(item, 'manual')}
                >
                    <Ionicons name="call" size={scale(16)} color="#FFFFFF" />
                    <Text style={[styles.manualCallBtnText, { fontSize: scale(14), marginLeft: scale(8) }]}>Manual</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.ivrCallBtn, { height: scale(44), borderRadius: scale(22) }]}
                    onPress={() => handleCall(item, 'ivr')}
                >
                    <Ionicons name="headset" size={scale(18)} color="#3B82F6" />
                    <Text style={[styles.ivrCallBtnText, { fontSize: scale(14), marginLeft: scale(8) }]}>IVR Call</Text>
                </TouchableOpacity>
            </View>

            {item.job_status && (
                <View style={[styles.jobStatusLabel, { 
                    backgroundColor: item.job_status === 'selected' ? '#F0FDF4' : '#F1F5F9',
                    marginTop: scale(12),
                    padding: scale(6),
                    borderRadius: scale(8),
                    alignItems: 'center'
                }]}>
                    <Text style={[styles.jobStatusText, { 
                        color: item.job_status === 'selected' ? '#10B981' : '#64748B',
                        fontSize: scale(10)
                    }]}>
                        STATUS: {item.job_status.replace('_', ' ').toUpperCase()}
                    </Text>
                </View>
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            <View style={[styles.header, { paddingHorizontal: scale(16), paddingVertical: scale(12) }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { width: scale(40), height: scale(40) }]}>
                    <Ionicons name="arrow-back" size={scale(24)} color="#1E293B" />
                </TouchableOpacity>
                <View style={[styles.headerTitleContainer, { marginLeft: scale(8) }]}>
                    <Text style={[styles.headerTitle, { fontSize: scale(18) }]}>Screening Pending</Text>
                    <Text style={[styles.headerSubtitle, { fontSize: scale(12) }]}>{period.toUpperCase()} PERFORMANCE</Text>
                </View>
                <View style={[styles.totalBadge, { paddingHorizontal: scale(12), paddingVertical: scale(4), borderRadius: scale(12) }]}>
                    <Text style={[styles.totalText, { fontSize: scale(14) }]}>{summary?.total_pending || 0}</Text>
                </View>
            </View>

            {summary && (
                <View style={[styles.statsContainer, { paddingHorizontal: scale(16), paddingBottom: scale(16), borderBottomLeftRadius: scale(24), borderBottomRightRadius: scale(24) }]}>
                    <View style={[styles.statsRow, { marginBottom: scale(16), gap: scale(10) }]}>
                        {renderKPI('connected', 'Connected', summary.connected, '#10B981', 'checkmark-circle')}
                        {renderKPI('called', 'Called', summary.called, '#3B82F6', 'call')}
                        {renderKPI('not_called', 'Not Called', summary.not_called, '#EF4444', 'alert-circle')}
                    </View>
                    <View style={[styles.jobStatsRow, { borderRadius: scale(16), padding: scale(12) }]}>
                        <View style={styles.jobStatItem}>
                            <Text style={[styles.jobStatValue, { fontSize: scale(16) }]}>{summary.job_status?.not_selected || 0}</Text>
                            <Text style={[styles.jobStatLabel, { fontSize: scale(8), marginTop: scale(2) }]}>NOT SELECTED</Text>
                        </View>
                        <View style={[styles.statDivider, { width: 1, height: scale(20) }]} />
                        <View style={styles.jobStatItem}>
                            <Text style={[styles.jobStatValue, { fontSize: scale(16) }]}>{summary.job_status?.rejected || 0}</Text>
                            <Text style={[styles.jobStatLabel, { fontSize: scale(8), marginTop: scale(2) }]}>REJECTED</Text>
                        </View>
                        <View style={[styles.statDivider, { width: 1, height: scale(20) }]} />
                        <View style={styles.jobStatItem}>
                            <Text style={[styles.jobStatValue, { fontSize: scale(16) }]}>{summary.job_status?.no_status || 0}</Text>
                            <Text style={[styles.jobStatLabel, { fontSize: scale(8), marginTop: scale(2) }]}>NO STATUS</Text>
                        </View>
                    </View>
                </View>
            )}

            <View style={[styles.searchContainer, { margin: scale(16), paddingHorizontal: scale(12), borderRadius: scale(16), height: scale(48) }]}>
                <Ionicons name="search" size={scale(20)} color="#94A3B8" />
                <TextInput
                    style={[styles.searchInput, { marginLeft: scale(8), fontSize: scale(14) }]}
                    placeholder="Search name, ID or mobile..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholderTextColor="#94A3B8"
                />
            </View>

            {loading && !refreshing ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#10B981" />
                </View>
            ) : (
                <FlatList
                    data={filteredData}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.application_id.toString()}
                    contentContainerStyle={[styles.listContent, { paddingHorizontal: scale(16), paddingBottom: scale(40) }]}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#10B981']} />
                    }
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={loadingMore ? <ActivityIndicator style={{ marginVertical: scale(20) }} color="#10B981" /> : null}
                    ListEmptyComponent={
                        <View style={[styles.emptyContainer, { marginTop: scale(60) }]}>
                            <Ionicons name="people-outline" size={scale(64)} color="#E2E8F0" />
                            <Text style={[styles.emptyText, { marginTop: scale(16), fontSize: scale(16) }]}>No pending screening found</Text>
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
        backgroundColor: '#FFFFFF',
    },
    backBtn: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitleContainer: {
        flex: 1,
    },
    headerTitle: {
        fontWeight: '800',
        color: '#1E293B',
    },
    headerSubtitle: {
        color: '#64748B',
        fontWeight: '700',
    },
    totalBadge: {
        backgroundColor: '#10B981',
    },
    totalText: {
        color: '#FFFFFF',
        fontWeight: '800',
    },
    statsContainer: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 3,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    kpiCard: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
    },
    kpiIcon: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    kpiValue: {
        fontWeight: '800',
        color: '#1E293B',
    },
    kpiLabel: {
        color: '#64748B',
        fontWeight: '700',
    },
    jobStatsRow: {
        flexDirection: 'row',
        backgroundColor: '#F1F5F9',
        alignItems: 'center',
    },
    jobStatItem: {
        flex: 1,
        alignItems: 'center',
    },
    jobStatValue: {
        fontWeight: '800',
        color: '#475569',
    },
    jobStatLabel: {
        color: '#94A3B8',
        fontWeight: '800',
    },
    statDivider: {
        backgroundColor: '#CBD5E1',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    searchInput: {
        flex: 1,
        color: '#1E293B',
        fontWeight: '500',
    },
    listContent: {
    },
    leadCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 1,
    },
    leadHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    leadProfileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatarPlaceholder: {
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    leadInfo: {
        flex: 1,
    },
    leadName: {
        fontWeight: '700',
        color: '#0F172A',
    },
    leadIdRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    leadId: {
        color: '#64748B',
        fontWeight: '500',
    },
    statusBadge: {
        alignSelf: 'flex-start',
    },
    statusBadgeText: {
        fontWeight: '800',
        letterSpacing: 0.3,
    },
    leadStatsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    statGridItem: {
        flex: 1,
    },
    gridLabel: {
        color: '#94A3B8',
        fontWeight: '700',
        letterSpacing: 1,
    },
    gridValue: {
        fontWeight: '700',
        color: '#0F172A',
        marginTop: 2,
    },
    leadMetaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    metaLeft: {
        flex: 1,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dot: {
    },
    metaText: {
        color: '#64748B',
        fontWeight: '500',
    },
    metaBold: {
        fontWeight: '700',
        color: '#0F172A',
    },
    metaButtons: {
        flexDirection: 'row',
    },
    metaBtn: {
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    leadActions: {
        flexDirection: 'row',
    },
    manualCallBtn: {
        flex: 1,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    manualCallBtnText: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    ivrCallBtn: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    ivrCallBtnText: {
        color: '#3B82F6',
        fontWeight: '700',
    },
    jobStatusLabel: {
    },
    jobStatusText: {
        fontWeight: '800',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyText: {
        color: '#94A3B8',
        fontWeight: '600',
    },
});

export default GreenlinePendingScreen;
