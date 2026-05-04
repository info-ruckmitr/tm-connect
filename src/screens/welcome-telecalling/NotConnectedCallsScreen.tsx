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
    Linking,
    Dimensions,
    ScrollView,
    Alert,
    Clipboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { useResponsiveScale } from '../../hooks/responsive';
import { Colors } from '../../theme/colors';
import { api, IVR_CONFIG } from '../../services/api';
import { useAppSelector } from '../../store';
import { savePendingFeedback } from '../../utils/feedbackHelper';

interface NotConnectedCall {
    id: number;
    user_name: string;
    user_tm_id: string;
    user_mobile: string;
    call_type: string;
    call_status: string;
    call_feedback: string;
    call_duration: number;
    created_at: string;
}

interface Stats {
    total_not_connected_calls: number;
    unique_not_connected_calls: number;
    total_duration: {
        seconds: number;
        formatted: string;
    } | null;
}

const { width } = Dimensions.get('window');

const NotConnectedCallsScreen = ({ navigation }: any) => {
    const { scale } = useResponsiveScale();
    const currentUser = useAppSelector((state: any) => state.auth.user);
    const [calls, setCalls] = useState<NotConnectedCall[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchCalls = useCallback(async (isRefresh = false) => {
        if (!isRefresh) setLoading(true);

        try {
            const response = await api.performance.getNotConnectedCalls();

            if (response.success && response.data) {
                const resData = response.data.data;
                setCalls(resData.calls || []);
                setStats({
                    total_not_connected_calls: resData.total_not_connected_calls || 0,
                    unique_not_connected_calls: resData.unique_not_connected_calls || 0,
                    total_duration: resData.total_duration || null
                });
            }
        } catch (error) {
            console.error('Error fetching not connected calls:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchCalls();
    }, [fetchCalls]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchCalls(true);
    };

    const renderHeader = () => (
        <View style={s.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                <Ionicons name="arrow-back" size={24} color="#1E293B" />
            </TouchableOpacity>
            <View style={s.headerTitleContainer}>
                <Text style={s.headerTitle}>Not Connected</Text>
                <Text style={s.headerSubtitle}>Today's Summary</Text>
            </View>
            {stats && (
                <View style={s.countBadge}>
                    <Text style={s.countText}>{stats.total_not_connected_calls}</Text>
                </View>
            )}
        </View>
    );

    const renderStatsCards = () => {
        if (!stats) return null;
        return (
            <View style={s.statsScrollContainer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={s.statsRow}
                >
                    {/* Total Calls Card */}
                    <TouchableOpacity
                        style={[s.statCard, { backgroundColor: '#FFF7ED', borderColor: '#FFEDD5' }]}
                    >
                        <View style={[s.statIconBox, { backgroundColor: '#F97316' }]}>
                            <Ionicons name="call" size={20} color="#FFF" />
                        </View>
                        <View>
                            <Text style={s.statValue}>{stats.total_not_connected_calls}</Text>
                            <Text style={s.statLabel}>Total Calls</Text>
                        </View>
                    </TouchableOpacity>

                    {/* Unique Leads Card */}
                    <TouchableOpacity
                        style={[s.statCard, { backgroundColor: '#F5F3FF', borderColor: '#EDE9FE' }]}
                    >
                        <View style={[s.statIconBox, { backgroundColor: '#8B5CF6' }]}>
                            <Ionicons name="people" size={20} color="#FFF" />
                        </View>
                        <View>
                            <Text style={s.statValue}>{stats.unique_not_connected_calls}</Text>
                            <Text style={s.statLabel}>Unique Leads</Text>
                        </View>
                    </TouchableOpacity>

                    {/* Total Duration Card */}
                    <TouchableOpacity
                        style={[s.statCard, { backgroundColor: '#F0FDF4', borderColor: '#DCFCE7' }]}
                    >
                        <View style={[s.statIconBox, { backgroundColor: '#10B981' }]}>
                            <Ionicons name="time" size={20} color="#FFF" />
                        </View>
                        <View>
                            <Text style={[s.statValue, { fontSize: 18 }]}>{stats.total_duration?.formatted || '0m'}</Text>
                            <Text style={s.statLabel}>Total Duration</Text>
                        </View>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        );
    };

    const handleManualCall = async (item: NotConnectedCall) => {
        const phoneNumber = item.user_mobile;
        if (phoneNumber) {
            try {
                const didNumber = IVR_CONFIG.getDidNumber(currentUser?.emp_for);
                const response = await api.leads.initiateIvrCall({
                    user_id: String(item.id),
                    user_name: item.user_name,
                    user_mobile: phoneNumber,
                    user_tm_id: item.user_tm_id,
                    assigned_to: String(currentUser?.id || ''),
                    assigned_name: currentUser?.name,
                    assigned_number: currentUser?.mobile,
                    did_number: didNumber,
                    process: 'Not Connected Follow-Up',
                    call_type: 'manual'
                });

                if (response.data?.success === false) {
                    Alert.alert('Info', response.data?.message || 'Please complete pending feedback first.');
                    return;
                }

                const callHistoryId = response.data?.call_log_id || response.data?.id || response.data?.data?.id;

                await savePendingFeedback({
                    leadData: {
                        id: item.id,
                        name: item.user_name,
                        tmid: item.user_tm_id,
                        mobile: item.user_mobile,
                        role: 'driver' // Defaulting to driver for feedback purposes
                    },
                    callType: 'manual',
                    timestamp: Date.now(),
                    callHistoryId: callHistoryId
                });
                Linking.openURL(`tel:${phoneNumber}`);
                navigation.navigate('CallFeedback', {
                    leadData: {
                        id: item.id,
                        name: item.user_name,
                        tmid: item.user_tm_id,
                        mobile: item.user_mobile
                    },
                    callType: 'manual',
                    callHistoryId
                });
            } catch (error) {
                console.error('Error initiating manual call:', error);
                Alert.alert('Error', 'Failed to initiate call. Please try again.');
            }
        } else {
            Alert.alert('Error', 'Phone number not available for this lead.');
        }
    };

    const handleIvrCall = async (item: NotConnectedCall) => {
        try {
            const didNumber = IVR_CONFIG.getDidNumber(currentUser?.emp_for);
            const reqBody = {
                user_id: String(item.id),
                user_name: item.user_name,
                user_mobile: item.user_mobile,
                user_tm_id: item.user_tm_id,
                assigned_to: String(currentUser?.id || ''),
                assigned_name: currentUser?.name,
                assigned_number: currentUser?.mobile,
                did_number: didNumber,
                process: 'Not Connected Follow-Up',
                call_type: 'ivr'
            };

            const response = await api.leads.initiateIvrCall(reqBody);

            if (response.data?.success === false) {
                Alert.alert('Info', response.data?.message || 'Please complete pending feedback first.');
                return;
            }

            if (response.success || response.data?.success) {
                const callLogId = response.data?.call_log_id || response.data?.id;
                const phoneToCall = response.data?.phone;

                await savePendingFeedback({
                    leadData: {
                        id: item.id,
                        name: item.user_name,
                        tmid: item.user_tm_id,
                        mobile: item.user_mobile,
                        role: 'driver'
                    },
                    callType: 'ivr',
                    timestamp: Date.now(),
                    callLogId: String(callLogId)
                });

                if (phoneToCall) {
                    const dialerNumber = String(phoneToCall).replace(/[^\d+]/g, '');
                    Linking.openURL(`tel:${dialerNumber}`);
                }

                setTimeout(() => {
                    navigation.navigate('CallFeedback', {
                        leadData: {
                            id: item.id,
                            name: item.user_name,
                            tmid: item.user_tm_id,
                            mobile: item.user_mobile
                        },
                        callType: 'ivr',
                        callLogId: String(callLogId)
                    });
                }, 800);
            } else {
                const errorMsg = response.message || response.error || response.data?.message || 'Failed to initiate IVR call';
                Alert.alert('Error', errorMsg);
            }
        } catch (error) {
            console.error('Error initiating IVR call:', error);
            Alert.alert('Error', 'An error occurred while initiating IVR call');
        }
    };

    const renderCallItem = ({ item }: { item: NotConnectedCall }) => (
        <View style={s.callCard}>
            <View style={s.cardTop}>
                <View style={s.avatarContainer}>
                    <View style={[s.avatar, { backgroundColor: '#FEE2E2' }]}>
                        <Ionicons name="person" size={20} color="#EF4444" />
                    </View>
                </View>
                <View style={s.infoContainer}>
                    <Text style={s.nameText} numberOfLines={1}>{item.user_name}</Text>
                    <View style={s.leadIdRow}>
                        <Text style={s.idText}>{item.user_tm_id}</Text>
                        <TouchableOpacity
                            onPress={() => {
                                Clipboard.setString(item.user_tm_id);
                                Alert.alert('Copied', `TMID ${item.user_tm_id} copied to clipboard`);
                            }}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <FontAwesome6 name="copy" size={12} color="#94A3B8" />
                        </TouchableOpacity>
                    </View>
                </View>
                <TouchableOpacity
                    style={s.historyBtn}
                    onPress={() => navigation.navigate('CallHistory', { customer: { id: item.id, name: item.user_name, tmid: item.user_tm_id, mobile: item.user_mobile } })}
                >
                    <Ionicons name="time" size={18} color="#64748B" />
                </TouchableOpacity>
            </View>

            <View style={s.cardDivider} />

            <View style={s.cardBottom}>
                <View style={s.detailRow}>
                    <Ionicons name="chatbubble-ellipses-outline" size={14} color="#64748B" />
                    <Text style={s.feedbackText} numberOfLines={1}>{item.call_feedback}</Text>
                </View>
                <View style={s.metaRow}>
                    <View style={s.metaItem}>
                        <Ionicons name="time-outline" size={14} color="#94A3B8" />
                        <Text style={s.metaText}>{new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                    </View>
                    <View style={s.metaDot} />
                    <View style={s.metaItem}>
                        <Text style={[s.metaText, { color: item.call_type === 'ivr' ? '#6366F1' : '#F59E0B' }]}>
                            {item.call_type.toUpperCase()}
                        </Text>
                    </View>
                    <View style={s.metaDot} />
                    <Text style={s.metaText}>{item.call_duration}s</Text>
                </View>
            </View>

            <View style={s.leadActions}>
                <TouchableOpacity
                    style={s.manualCallBtn}
                    onPress={() => handleManualCall(item)}
                >
                    <FontAwesome6 name="phone" size={14} color="#FFFFFF" iconStyle="solid" />
                    <Text style={s.manualCallBtnText}>Manual Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={s.ivrCallBtn}
                    onPress={() => handleIvrCall(item)}
                >
                    <FontAwesome6 name="headset" size={14} color="#3B82F6" iconStyle="solid" />
                    <Text style={s.ivrCallBtnText}>IVR Call</Text>
                </TouchableOpacity>
            </View>
        </View>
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
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={s.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
                    }
                    ListHeaderComponent={renderStatsCards}
                    ListEmptyComponent={
                        <View style={s.emptyContainer}>
                            <Ionicons name="call-outline" size={64} color="#E2E8F0" />
                            <Text style={s.emptyText}>No not-connected calls found today</Text>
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
        backgroundColor: '#FEE2E2',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FECACA',
    },
    countText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#EF4444',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsScrollContainer: {
        marginVertical: 16,
    },
    statsRow: {
        paddingHorizontal: 16,
        gap: 12,
    },
    statCard: {
        width: width * 0.42,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        justifyContent: 'space-between',
        height: 110,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    statIconBox: {
        width: 36,
        height: 36,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statValue: {
        fontSize: 22,
        fontWeight: '800',
        color: '#1E293B',
    },
    statLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748B',
    },
    statTrend: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    trendText: {
        fontSize: 10,
        fontWeight: '700',
    },
    listContent: {
        paddingBottom: 40,
    },
    callCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 16,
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
    historyBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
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
    leadIdRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    leadActions: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
    },
    manualCallBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#22C55E',
        paddingVertical: 10,
        borderRadius: 12,
        shadowColor: '#22C55E',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    manualCallBtnText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '700',
    },
    ivrCallBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#FFFFFF',
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    ivrCallBtnText: {
        color: '#3B82F6',
        fontSize: 13,
        fontWeight: '700',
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

export default NotConnectedCallsScreen;
