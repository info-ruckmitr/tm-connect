import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Linking,
    Alert,
    Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';
import { api, IVR_CONFIG } from '../../services/api';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { useAppSelector } from '../../store';

interface FeedbackMissingItem {
    call_id: string;
    user_id: string | null;
    name: string;
    unique_id: string;
    mobile: string;
    role: string;
    telecaller: string;
    source: string;
    type: string;
    call_status: string;
    call_feedback: string;
    call_time: string;
    time_ago: string;
    created_at: string;
}

interface FeedbackCounts {
    total_count_call_history: number;
    total_count_social_media_call_history: number;
    total_count_job_details_call_logs: number;
    total_count_jobs_match_making: number;
}

const FeedbackMissingScreen = ({ navigation }: { navigation: any }) => {
    const { scale } = useResponsiveScale();
    const user = useAppSelector((state) => state.auth.user);
    const telecallerId = String(user?.id || '');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [data, setData] = useState<FeedbackMissingItem[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [counts, setCounts] = useState<FeedbackCounts | null>(null);
    const [pendingFeedbackData, setPendingFeedbackData] = useState<any>(null);
    const [showPendingSheet, setShowPendingSheet] = useState(false);

    const fetchFeedbackMissing = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const response = await api.leads.getFeedbackMissing();
            if (response.success && response.data?.status) {
                setData(response.data.data || []);
                setNextCursor(response.data.pagination?.next_cursor || null);
                setHasMore(response.data.pagination?.has_more || false);
                setCounts({
                    total_count_call_history: response.data.total_count_call_history || 0,
                    total_count_social_media_call_history: response.data.total_count_social_media_call_history || 0,
                    total_count_job_details_call_logs: response.data.total_count_job_details_call_logs || 0,
                    total_count_jobs_match_making: response.data.total_count_jobs_match_making || 0,
                });
            }
        } catch (error) {
            console.error('Error fetching feedback missing:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    const loadMoreData = useCallback(async () => {
        if (loadingMore || !hasMore || !nextCursor) return;

        setLoadingMore(true);
        try {
            const response = await api.leads.getFeedbackMissing({ cursor: nextCursor });
            if (response.success && response.data?.status) {
                const newData = response.data.data || [];
                setData(prev => [...prev, ...newData]);
                setNextCursor(response.data.pagination?.next_cursor || null);
                setHasMore(response.data.pagination?.has_more || false);
            }
        } catch (error) {
            console.error('Error loading more feedback data:', error);
        } finally {
            setLoadingMore(false);
        }
    }, [loadingMore, hasMore, nextCursor]);

    useEffect(() => {
        fetchFeedbackMissing();
    }, [fetchFeedbackMissing]);

    const handleCall = async (item: FeedbackMissingItem, type: 'manual' | 'ivr') => {
        const leadData = {
            id: item.user_id,
            name: item.name,
            mobile: item.mobile,
            role: item.role,
            tmid: item.unique_id,
        };

        if (!item.mobile) {
            Alert.alert('Error', 'Mobile number not available');
            return;
        }

        try {
            const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);
            const process = (item.source && item.source !== 'Manual Call' && item.source !== 'IVR Call')
                ? item.source
                : (item.role === 'driver' ? 'Driver Onboarding' : 'Transporter Onboarding');

            const reqBody = {
                user_id: String(item.user_id || '0'),
                user_name: item.name,
                user_mobile: item.mobile,
                user_tm_id: item.unique_id,
                assigned_to: telecallerId,
                assigned_name: user?.name,
                assigned_number: user?.mobile,
                did_number: didNumber,
                process: process,
                call_type: type  // 'manual' or 'ivr'
            };

            const response = await api.leads.initiateIvrCall(reqBody);

            if (response.data?.success === false) {
                setPendingFeedbackData(response.data);
                setShowPendingSheet(true);
                return;
            }

            if (response.success || response.data?.success) {
                const callLogId = response.data?.call_log_id || response.data?.id;
                const phoneToCall = response.data?.phone || item.mobile;

                await savePendingFeedback({
                    leadData,
                    callType: type,
                    timestamp: Date.now(),
                    callLogId: type === 'ivr' ? String(callLogId) : undefined,
                    callHistoryId: type === 'manual' ? callLogId : undefined,
                });

                if (type === 'ivr') {
                    const dialerNumber = String(phoneToCall).replace(/[^\d+]/g, '');
                    Linking.openURL(`tel:${dialerNumber}`);
                    setTimeout(() => {
                        navigation.navigate('CallFeedback', { leadData, callType: 'ivr', callLogId: String(callLogId) });
                    }, 800);
                } else {
                    Linking.openURL(`tel:${item.mobile}`);
                    navigation.navigate('CallFeedback', { leadData, callType: 'manual', callHistoryId: callLogId });
                }
            } else {
                Alert.alert('Error', response.data?.message || response.message || 'Failed to initiate call');
            }
        } catch (error) {
            console.error(`Error initiating ${type} call:`, error);
            Alert.alert('Error', 'Failed to initiate call. Please try again.');
        }
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.headerBtn}>
                <Ionicons name="arrow-back" size={24} color="#0F172A" />
            </TouchableOpacity>
            <View>
                <Text style={styles.headerTitle}>Feedback Missing</Text>
                <Text style={styles.headerSubtitle}>{data.length} CALLS NEED ATTENTION</Text>
            </View>
            <TouchableOpacity style={styles.headerBtn} onPress={() => fetchFeedbackMissing(true)}>
                <Ionicons name="refresh" size={scale(22)} color="#0F172A" />
            </TouchableOpacity>
        </View>
    );

    const renderSearch = () => (
        <View style={styles.listHeader}>
            {counts && (
                <View style={styles.statsStripContainer}>
                    <FlatList
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        data={[
                            { label: 'Call History', count: counts.total_count_call_history, icon: 'clock-rotate-left', color: '#3B82F6' },
                            { label: 'Social Media', count: counts.total_count_social_media_call_history, icon: 'share-nodes', color: '#7C3AED' },
                            { label: 'Job Logs', count: counts.total_count_job_details_call_logs, icon: 'briefcase', color: '#10B981' },
                            { label: 'Matchmaking', count: counts.total_count_jobs_match_making, icon: 'people-arrows-left-right', color: '#F59E0B' },
                        ]}
                        keyExtractor={(item) => item.label}
                        contentContainerStyle={styles.statsStrip}
                        renderItem={({ item }) => (
                            <View style={[styles.statBadge, { borderColor: `${item.color}30` }]}>
                                <View style={[styles.statIconContainer, { backgroundColor: `${item.color}15` }]}>
                                    <FontAwesome6 name={item.icon as any} size={12} color={item.color} iconStyle="solid" />
                                </View>
                                <View>
                                    <Text style={styles.statLabel}>{item.label}</Text>
                                    <Text style={[styles.statValue, { color: item.color }]}>{item.count}</Text>
                                </View>
                            </View>
                        )}
                    />
                </View>
            )}
            <View style={styles.searchContainer}>
                <View style={[styles.searchWrapper, { height: scale(54), borderRadius: scale(27), paddingHorizontal: scale(20) }]}>
                    <Ionicons name="search" size={scale(20)} color="#94A3B8" />
                    <TextInput
                        placeholder="Search by name, mobile, etc..."
                        placeholderTextColor="#94A3B8"
                        style={[styles.searchInput, { fontSize: scale(14), marginLeft: scale(10) }]}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>
        </View>
    );

    const filteredData = data.filter(l =>
        l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.unique_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.mobile.includes(searchQuery)
    );

    const renderItem = ({ item }: { item: FeedbackMissingItem }) => (
        <TouchableOpacity
            style={[styles.card, { marginHorizontal: scale(20), padding: scale(16), borderRadius: scale(24), marginBottom: scale(16) }]}
            onPress={() => {
                const leadData = {
                    id: item.user_id || "0",
                    name: item.name,
                    mobile: item.mobile,
                    role: item.role,
                    tmid: item.unique_id,
                };
                if (item.role === 'transporter') {
                    navigation.navigate('TransporterProfile', { transporterData: leadData });
                } else {
                    navigation.navigate('DriverProfile', { driverData: leadData });
                }
            }}
        >
            <View style={styles.cardHeader}>
                <View style={[styles.avatarContainer, { width: scale(50), height: scale(50), borderRadius: scale(25) }]}>
                    <Ionicons
                        name={item.role === 'transporter' ? 'business' : 'person'}
                        size={scale(24)}
                        color="#94A3B8"
                    />
                </View>

                <View style={{ flex: 1, marginLeft: scale(12) }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                        <Text style={[styles.name, { fontSize: scale(16) }]}>
                            {item.name}
                        </Text>
                        <View style={[styles.roleBadge, { marginLeft: scale(8), backgroundColor: item.role === 'transporter' ? '#E0F2FE' : '#F1F1FF' }]}>
                            <Text style={[styles.roleBadgeText, { color: item.role === 'transporter' ? '#0369A1' : Colors.primary, fontSize: scale(10) }]}>
                                {item.role.toUpperCase()}
                            </Text>
                        </View>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: scale(2) }}>
                        <Text style={[styles.subText, { fontSize: scale(11) }]}>{item.unique_id}</Text>
                        {item.type && (
                            <View style={styles.typeBadge}>
                                <Text style={styles.typeBadgeText}>{item.type.replace('_', ' ')}</Text>
                            </View>
                        )}
                    </View>
                </View>
                <View style={styles.timeBadge}>
                    <Text style={styles.timeText}>{item.time_ago}</Text>
                </View>
            </View>

            <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Call Time</Text>
                    <Text style={styles.infoValue}>{item.call_time}</Text>
                </View>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Source</Text>
                    <View style={[
                        styles.sourceBadge,
                        item.source === 'Social Media' ? styles.sourceSocial :
                            item.source === 'Manual Call' ? styles.sourceManual :
                                styles.sourceDefault
                    ]}>
                        <FontAwesome6
                            name={(item.source === 'Social Media' ? 'share-nodes' : item.source === 'IVR Call' ? 'robot' : 'hand-pointer') as any}
                            size={10}
                            color={
                                item.source === 'Social Media' ? '#7C3AED' :
                                    item.source === 'Manual Call' ? '#2563EB' :
                                        '#D97706'
                            }
                            iconStyle="solid"
                        />
                        <Text style={[
                            styles.sourceBadgeText,
                            {
                                color: item.source === 'Social Media' ? '#7C3AED' :
                                    item.source === 'Manual Call' ? '#2563EB' :
                                        '#D97706'
                            }
                        ]}>
                            {item.source}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.statusSection}>
                <View style={styles.statusRow}>
                    <Text style={styles.statusLabel}>Call Status: </Text>
                    <Text style={styles.statusValue}>{item.call_status}</Text>
                </View>
                <View style={styles.statusRow}>
                    <Text style={styles.statusLabel}>Feedback: </Text>
                    <Text style={styles.statusValue} numberOfLines={2}>{item.call_feedback}</Text>
                </View>
            </View>

            <View style={[styles.buttonRow, { marginTop: scale(16) }]}>
                <TouchableOpacity
                    style={[styles.ivrButton, { height: scale(44), borderRadius: scale(12), marginRight: scale(10) }]}
                    onPress={() => handleCall(item, 'ivr')}
                >
                    <FontAwesome6 name="crown" size={14} color={Colors.primary} iconStyle="solid" />
                    <Text style={[styles.ivrButtonText, { fontSize: scale(13), marginLeft: scale(6) }]}>IVR Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.manualButton, { height: scale(44), borderRadius: scale(12) }]}
                    onPress={() => handleCall(item, 'manual')}
                >
                    <Ionicons name="call" size={scale(18)} color="#FFFFFF" />
                    <Text style={[styles.manualButtonText, { fontSize: scale(13), marginLeft: scale(6) }]}>Call</Text>
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {renderHeader()}
            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={filteredData}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.call_id}
                    ListHeaderComponent={renderSearch}
                    contentContainerStyle={{ paddingBottom: scale(100) }}
                    refreshing={refreshing}
                    onRefresh={() => fetchFeedbackMissing(true)}
                    onEndReached={loadMoreData}
                    onEndReachedThreshold={0.2}
                    ListFooterComponent={
                        loadingMore ? (
                            <View style={{ paddingVertical: 20 }}>
                                <ActivityIndicator size="small" color={Colors.primary} />
                            </View>
                        ) : null
                    }
                    ListEmptyComponent={
                        <View style={styles.centerContainer}>
                            <Text style={styles.emptyText}>No missing feedback found</Text>
                        </View>
                    }
                />
            )}

            {/* Pending Feedback Bottom Sheet */}
            <Modal
                visible={showPendingSheet}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowPendingSheet(false)}
            >
                <TouchableOpacity
                    style={styles.pendingSheetOverlay}
                    activeOpacity={1}
                    onPress={() => setShowPendingSheet(false)}
                >
                    <View style={styles.pendingSheetContent} onStartShouldSetResponder={() => true}>
                        <View style={styles.handleBar} />

                        <View style={styles.pendingSheetHeader}>
                            <FontAwesome6 name="circle-exclamation" size={24} color="#F59E0B" iconStyle="solid" />
                            <Text style={styles.pendingSheetTitle}>Pending Feedback</Text>
                        </View>

                        <Text style={styles.pendingMessage}>
                            {pendingFeedbackData?.message || 'Please submit feedback for the previous call before initiating a new call.'}
                        </Text>

                        {pendingFeedbackData?.data?.user_data && (
                            <View style={styles.userInfoCard}>
                                <Text style={styles.userInfoLabel}>User Details</Text>
                                <View style={styles.userInfoRow}>
                                    <Text style={styles.userInfoKey}>Name:</Text>
                                    <Text style={styles.userInfoValue}>{pendingFeedbackData.data.user_data.name}</Text>
                                </View>
                                <View style={styles.userInfoRow}>
                                    <Text style={styles.userInfoKey}>TMID:</Text>
                                    <Text style={styles.userInfoValue}>{pendingFeedbackData.data.user_data.unique_id}</Text>
                                </View>
                                <View style={styles.userInfoRow}>
                                    <Text style={styles.userInfoKey}>Mobile:</Text>
                                    <Text style={styles.userInfoValue}>{pendingFeedbackData.data.user_data.mobile}</Text>
                                </View>
                                <View style={styles.userInfoRow}>
                                    <Text style={styles.userInfoKey}>Role:</Text>
                                    <Text style={[styles.userInfoValue, styles.roleText]}>
                                        {pendingFeedbackData.data.user_data.role?.toUpperCase()}
                                    </Text>
                                </View>
                            </View>
                        )}

                        {pendingFeedbackData?.data?.last_call_data?.[0] && (
                            <View style={styles.callInfoCard}>
                                <Text style={styles.callInfoLabel}>Last Call Details</Text>
                                <View style={styles.callInfoRow}>
                                    <Text style={styles.callInfoKey}>Call ID:</Text>
                                    <Text style={styles.callInfoValue}>{pendingFeedbackData.data.last_call_data[0].id}</Text>
                                </View>
                                <View style={styles.callInfoRow}>
                                    <Text style={styles.callInfoKey}>Process:</Text>
                                    <Text style={styles.callInfoValue}>{pendingFeedbackData.data.last_call_data[0].process}</Text>
                                </View>
                                <View style={styles.callInfoRow}>
                                    <Text style={styles.callInfoKey}>Created:</Text>
                                    <Text style={styles.callInfoValue}>{pendingFeedbackData.data.last_call_data[0].created_at}</Text>
                                </View>
                            </View>
                        )}

                        <TouchableOpacity
                            style={styles.submitFeedbackBtn}
                            onPress={() => {
                                setShowPendingSheet(false);
                                if (pendingFeedbackData?.data?.user_data) {
                                    const userData = pendingFeedbackData.data.user_data;
                                    const callHistoryId = pendingFeedbackData.data.pending_call_history_id;
                                    const leadData = {
                                        id: userData.id,
                                        name: userData.name,
                                        mobile: userData.mobile,
                                        role: userData.role,
                                        tmid: userData.unique_id,
                                    };

                                    // Detect call type from last call record
                                    const lastCall = pendingFeedbackData.data.last_call_data?.[0];
                                    const lastCallProcess = lastCall?.process?.toLowerCase() || '';
                                    const isIvrResumed = lastCall?.call_type === 'ivr' || 
                                                       lastCallProcess.includes('ivr') || 
                                                       lastCallProcess.includes('con call') ||
                                                       lastCallProcess.includes('onboarding');

                                    navigation.navigate('CallFeedback', { 
                                        leadData, 
                                        callType: isIvrResumed ? 'ivr' : 'manual', 
                                        callHistoryId,
                                        isIvrCall: isIvrResumed 
                                    });
                                }
                            }}
                        >
                            <FontAwesome6 name="comment-dots" size={16} color="#FFFFFF" iconStyle="solid" />
                            <Text style={styles.submitFeedbackBtnText}>Submit Feedback Now</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={() => setShowPendingSheet(false)}
                        >
                            <Text style={styles.cancelBtnText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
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
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
        textAlign: 'center',
    },
    headerSubtitle: {
        fontSize: 11,
        color: '#F43F5E',
        fontWeight: '700',
        textAlign: 'center',
        letterSpacing: 0.5,
        textTransform: 'uppercase'
    },
    listHeader: {
        backgroundColor: '#FFFFFF',
        paddingBottom: 15,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        marginBottom: 20,
        // shadowColor: '#94A3B8',
        // shadowOffset: { width: 0, height: 10 },
        // shadowOpacity: 0.1,
        // shadowRadius: 10,
        // elevation: 5,
    },
    statsStripContainer: {
        paddingVertical: 15,
    },
    statsStrip: {
        paddingHorizontal: 20,
        gap: 12,
    },
    statBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 16,
        borderWidth: 1.5,
        minWidth: 130,
        gap: 10,
    },
    statIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    statValue: {
        fontSize: 14,
        fontWeight: '800',
    },
    searchContainer: {
        width: '90%',
        marginVertical: 15,
        alignSelf: 'center',
    },
    searchWrapper: {
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    searchInput: {
        flex: 1,
        color: '#1E293B',
        fontWeight: '500',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 50,
    },
    emptyText: {
        color: '#64748B',
        fontSize: 16,
        fontWeight: '600',
    },
    card: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#64748B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    name: {
        fontWeight: '800',
        color: '#1E293B',
    },
    subText: {
        color: '#64748B',
        fontWeight: '600',
    },
    roleBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    roleBadgeText: {
        fontWeight: '800',
    },
    timeBadge: {
        backgroundColor: '#FFF1F2',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    timeText: {
        color: '#E11D48',
        fontSize: 11,
        fontWeight: '700',
    },
    infoGrid: {
        flexDirection: 'row',
        marginTop: 12,
        gap: 20,
        backgroundColor: '#F8FAFC',
        padding: 10,
        borderRadius: 12,
    },
    infoItem: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '700',
        textTransform: 'uppercase',
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 13,
        color: '#334155',
        fontWeight: '600',
    },
    statusSection: {
        marginTop: 12,
        paddingHorizontal: 4,
    },
    statusRow: {
        flexDirection: 'row',
        marginBottom: 4,
    },
    statusLabel: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '600',
    },
    statusValue: {
        fontSize: 12,
        color: '#1E293B',
        fontWeight: '700',
        flex: 1,
    },
    buttonRow: {
        flexDirection: 'row',
    },
    ivrButton: {
        flex: 1,
        backgroundColor: '#F8FAFC',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    ivrButtonText: {
        color: '#475569',
        fontWeight: '700',
    },
    manualButton: {
        flex: 1,
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    manualButtonText: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    sourceBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        alignSelf: 'flex-start',
        marginTop: 2,
        gap: 4,
    },
    sourceBadgeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    sourceSocial: {
        backgroundColor: '#F5F3FF',
    },
    sourceManual: {
        backgroundColor: '#EFF6FF',
    },
    sourceDefault: {
        backgroundColor: '#FFFBEB', // For IVR or other
    },
    typeBadge: {
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 6,
        paddingVertical: 1,
        borderRadius: 4,
        marginLeft: 8,
        borderWidth: 0.5,
        borderColor: '#E2E8F0',
    },
    typeBadgeText: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    // Pending Feedback Bottom Sheet Styles
    pendingSheetOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    pendingSheetContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: 20,
        paddingBottom: 30,
        maxHeight: '80%',
    },
    handleBar: {
        width: 40,
        height: 4,
        backgroundColor: '#E2E8F0',
        borderRadius: 2,
        alignSelf: 'center',
        marginVertical: 12,
    },
    pendingSheetHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        paddingTop: 10,
    },
    pendingSheetTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0F172A',
        marginLeft: 12,
    },
    pendingMessage: {
        fontSize: 15,
        color: '#64748B',
        lineHeight: 22,
        marginBottom: 20,
        fontWeight: '500',
    },
    userInfoCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    userInfoLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#64748B',
        textTransform: 'uppercase',
        marginBottom: 12,
        letterSpacing: 0.5,
    },
    userInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    userInfoKey: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    userInfoValue: {
        fontSize: 14,
        color: '#1E293B',
        fontWeight: '700',
    },
    roleText: {
        color: Colors.primary,
    },
    callInfoCard: {
        backgroundColor: '#FFF7ED',
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#FFEDD5',
    },
    callInfoLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#9A3412',
        textTransform: 'uppercase',
        marginBottom: 12,
        letterSpacing: 0.5,
    },
    callInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    callInfoKey: {
        fontSize: 14,
        color: '#9A3412',
        fontWeight: '600',
    },
    callInfoValue: {
        fontSize: 14,
        color: '#7C2D12',
        fontWeight: '700',
    },
    submitFeedbackBtn: {
        backgroundColor: Colors.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 16,
        borderRadius: 16,
        marginBottom: 12,
        gap: 8,
    },
    submitFeedbackBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    cancelBtn: {
        backgroundColor: '#F1F5F9',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    cancelBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#64748B',
    },
});

export default FeedbackMissingScreen;
