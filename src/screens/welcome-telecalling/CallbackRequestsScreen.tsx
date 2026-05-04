import React, { useState, useEffect, useCallback, memo } from 'react';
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
    Image,
    Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '../../theme/colors';
import { matchmakingTelecallingApi, welcomeTelecallingApi, IVR_CONFIG } from '../../services/api';
import { useAppSelector } from '../../store';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { formatLeadForDisplay } from '../../utils/leadHelper';

const { width } = Dimensions.get('window');

const CALLBACK_DUMMY_COUNT = 12;

const DATE_FILTERS = [
    { label: 'Today', value: 'today' },
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month' },
    { label: 'Custom', value: 'custom' },
];

const formatCallbackLeadForDisplay = (lead: any) => ({
    ...formatLeadForDisplay(lead),
    callbackId: lead.callback_id,
    callbackStatus: lead.callback_status || 'Pending',
    contactReason: lead.contact_reason || 'N/A',
    requestDateTime: lead.request_date_time || 'N/A',
    notes: lead.notes || 'N/A',
});

const LeadCard = memo(({ item, navigation, currentUser, onShowPendingFeedback }: { item: any, navigation: any, currentUser: any, onShowPendingFeedback: (data: any) => void }) => (
    <View style={styles.leadCard}>
        <View style={styles.leadHeader}>
            <View style={styles.leadProfileRow}>
                <View style={styles.avatarPlaceholder}>
                    {item.images ? (
                        <Image
                            source={{ uri: `https://truckmitr.com/public/${item.images}` }}
                            style={styles.avatarImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <FontAwesome6 name="user" size={20} color="#94A3B8" />
                    )}
                </View>
                <View style={styles.leadInfo}>
                    <Text style={styles.leadName} numberOfLines={1}>{item.name}</Text>
                    <View style={styles.leadIdRow}>
                        <Text style={styles.leadId}>{item.tmid}</Text>
                        <TouchableOpacity
                            onPress={() => {
                                Clipboard.setString(item.tmid);
                                Alert.alert('Copied', `TMID ${item.tmid} copied to clipboard`);
                            }}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <FontAwesome6 name="copy" size={12} color="#94A3B8" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: '#EFF6FF' }]}>
                <Text style={[styles.statusBadgeText, { color: '#2563EB' }]}>{item.callbackStatus}</Text>
            </View>
        </View>

        <View style={styles.leadStatsGrid}>
            <View style={styles.statGridItem}>
                <Text style={styles.gridLabel}>STATE</Text>
                <Text style={styles.gridValue} numberOfLines={1}>{item.state || 'N/A'}</Text>
            </View>
            {item.role === 'transporter' ? (
                <>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>ESTB</Text>
                        <Text style={styles.gridValue}>{item.estb || 'N/A'}</Text>
                    </View>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>FLEET</Text>
                        <Text style={styles.gridValue}>{item.fleetSize || 'N/A'}</Text>
                    </View>
                </>
            ) : (
                <>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>AGE</Text>
                        <Text style={styles.gridValue} numberOfLines={1}>{item.age || 'N/A'}</Text>
                    </View>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>EXP</Text>
                        <Text style={styles.gridValue} numberOfLines={1}>{item.exp || 'N/A'}</Text>
                    </View>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>INCOME</Text>
                        <Text style={styles.gridValue} numberOfLines={1}>{item.income || 'N/A'}</Text>
                    </View>
                </>
            )}
        </View>

        <View style={styles.reasonCard}>
            <Text style={styles.reasonLabel}>CONTACT REASON</Text>
            <Text style={styles.reasonValue}>{item.contactReason}</Text>
        </View>

        <View style={styles.leadMetaContainer}>
            <View style={styles.metaLeft}>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color="#3B82F6" />
                    <Text style={styles.metaText}>Request Time: <Text style={styles.metaBold}>{item.requestDateTime}</Text></Text>
                </View>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color="#10B981" />
                    <Text style={styles.metaText}>Feedback: <Text style={styles.metaBold}>{item.feedback}</Text></Text>
                </View>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color="#8B5CF6" />
                    <Text style={styles.metaText}>Subscription: <Text style={styles.metaBold}>{item.subscriptionDate || 'N/A'}</Text></Text>
                </View>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color={Colors.secondary} />
                    <Text style={styles.metaText}>Registration: <Text style={styles.metaBold}>{item.registrationDate}</Text></Text>
                </View>
            </View>
            <View style={styles.metaButtons}>
                <TouchableOpacity
                    style={styles.metaBtn}
                    onPress={() => navigation.navigate('CallHistory', { customer: item })}
                >
                    <Ionicons name="time" size={16} color="#64748B" />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.metaBtn, styles.profileBtn]}
                    onPress={() => {
                        if (item.role === 'transporter') {
                            navigation.navigate('TransporterProfile', { transporterData: item });
                        } else {
                            navigation.navigate('DriverProfile', { driverData: item });
                        }
                    }}
                >
                    <Ionicons name="eye" size={16} color="#3B82F6" />
                </TouchableOpacity>
            </View>
        </View>

        <View style={styles.leadActions}>
            <TouchableOpacity
                style={styles.manualCallBtn}
                onPress={async () => {
                    const phoneNumber = item.mobile;
                    if (!phoneNumber) {
                        Alert.alert('Error', 'Phone number not available for this lead.');
                        return;
                    }

                    try {
                        const didNumber = IVR_CONFIG.getDidNumber(currentUser?.emp_for);
                        const response = await matchmakingTelecallingApi.leads.initiateIvrCall({
                            user_id: String(item.id),
                            user_name: item.name,
                            user_mobile: phoneNumber,
                            user_tm_id: item.tmid,
                            assigned_to: String(currentUser?.id || ''),
                            assigned_name: currentUser?.name,
                            assigned_number: currentUser?.mobile,
                            did_number: didNumber,
                            process: 'Callback Request Follow-Up',
                            call_type: 'manual'
                        });

                        if (response.data?.success === false) {
                            onShowPendingFeedback(response.data);
                            return;
                        }

                        const callHistoryId = response.data?.call_log_id || response.data?.id || response.data?.data?.id;

                        await savePendingFeedback({
                            leadData: item,
                            callType: 'manual',
                            timestamp: Date.now(),
                            callHistoryId
                        });

                        Linking.openURL(`tel:${phoneNumber}`);
                        navigation.navigate('CallFeedback', {
                            leadData: item,
                            callType: 'manual',
                            callHistoryId,
                            returnRoute: 'CallbackRequests'
                        });
                    } catch (error) {
                        console.error('Error initiating manual call:', error);
                        Alert.alert('Error', 'Failed to initiate call. Please try again.');
                    }
                }}
            >
                <FontAwesome6 name="phone" size={16} color="#FFFFFF" iconStyle="solid" />
                <Text style={styles.manualCallBtnText}>Manual Call</Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.ivrCallBtn}
                onPress={async () => {
                    try {
                        const didNumber = IVR_CONFIG.getDidNumber(currentUser?.emp_for);
                        const reqBody = {
                            user_id: String(item.id),
                            user_name: item.name,
                            user_mobile: item.mobile,
                            user_tm_id: item.tmid,
                            assigned_to: String(currentUser?.id || ''),
                            assigned_name: currentUser?.name,
                            assigned_number: currentUser?.mobile,
                            did_number: didNumber,
                            process: 'Callback Request Follow-Up',
                            call_type: 'ivr'
                        };

                        const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);

                        if (response.data?.success === false) {
                            onShowPendingFeedback?.(response.data);
                            return;
                        }

                        if (response.success || response.data?.success) {
                            const callLogId = response.data?.call_log_id || response.data?.id;
                            const phoneToCall = response.data?.phone;

                            await savePendingFeedback({
                                leadData: item,
                                callType: 'ivr',
                                timestamp: Date.now(),
                                callLogId: String(callLogId)
                            });

                            if (phoneToCall) {
                                Linking.openURL(`tel:${String(phoneToCall).replace(/[^\d+]/g, '')}`);
                            }

                            setTimeout(() => {
                                navigation.navigate('CallFeedback', {
                                    leadData: item,
                                    callType: 'ivr',
                                    callLogId: String(callLogId),
                                    returnRoute: 'CallbackRequests'
                                });
                            }, 800);
                        } else {
                            Alert.alert('Error', response.data?.message || 'Failed to initiate IVR call');
                        }
                    } catch (error) {
                        console.error('Error initiating IVR call:', error);
                        Alert.alert('Error', 'An error occurred while initiating IVR call');
                    }
                }}
            >
                <FontAwesome6 name="headset" size={16} color="#0F172A" iconStyle="solid" />
                <Text style={styles.ivrCallBtnText}>IVR Call</Text>
            </TouchableOpacity>
        </View>
    </View>
));

const CallbackRequestsScreen = ({ navigation }: any) => {
    const currentUser = useAppSelector((state: any) => state.auth.user);
    const [leads, setLeads] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeFilter, setActiveFilter] = useState('today');
    const [pendingFeedbackData, setPendingFeedbackData] = useState<any>(null);
    const [showPendingSheet, setShowPendingSheet] = useState(false);
    const [cursor, setCursor] = useState<number | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [startDate, setStartDate] = useState(new Date());
    const [endDate, setEndDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [datePickerMode, setDatePickerMode] = useState<'startDate' | 'endDate'>('startDate');

    const fetchLeads = useCallback(async (isRefresh = false, nextCursor?: number) => {
        if (isRefresh) {
            setRefreshing(true);
        } else if (nextCursor) {
            setLoadingMore(true);
        } else {
            setLoading(true);
        }

        try {
            const params: any = {
                date_filter: activeFilter,
                cursor: nextCursor
            };

            if (activeFilter === 'custom') {
                params.start_date = startDate.toISOString().split('T')[0];
                params.end_date = endDate.toISOString().split('T')[0];
            }

            const response = await welcomeTelecallingApi.performance.getCallbackRequests(params);

            if (response.success && response.data) {
                const resData = response.data as any;
                const resLeads = Array.isArray(resData.data) ? resData.data : (resData.leads || []);
                const formattedLeads = resLeads.map((lead: any) => formatCallbackLeadForDisplay(lead));

                if (isRefresh || !nextCursor) {
                    setLeads(formattedLeads);
                } else {
                    setLeads(prev => [...prev, ...formattedLeads]);
                }

                setStats({
                    total_leads: resData.total_leads || resData.total || formattedLeads.length,
                });

                const pagination = resData.pagination || {};
                setCursor(pagination.next_cursor || null);
                setHasMore(!!pagination.has_more);
            } else {
                if (isRefresh || !nextCursor) {
                    setLeads([]);
                    setStats({ total_leads: 0 });
                }
                setHasMore(false);
            }
        } catch (error) {
            console.error('Error fetching callback requests:', error);
            if (isRefresh || !nextCursor) {
                setLeads([]);
                setStats({ total_leads: 0 });
            }
            setHasMore(false);
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [activeFilter, startDate, endDate]);

    useEffect(() => {
        fetchLeads();
    }, [fetchLeads]);

    const onDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(false);
        if (selectedDate) {
            if (datePickerMode === 'startDate') {
                setStartDate(selectedDate);
                setTimeout(() => {
                    setDatePickerMode('endDate');
                    setShowDatePicker(true);
                }, 100);
            } else {
                setEndDate(selectedDate);
            }
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchLeads(true);
    };

    const handleShowPendingFeedback = (data: any) => {
        setPendingFeedbackData(data);
        setShowPendingSheet(true);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && cursor) {
            fetchLeads(false, cursor);
        }
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={24} color="#1E293B" />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
                <Text style={styles.headerTitle}>Callback Requests</Text>
                <Text style={styles.headerSubtitle}>Leads asking for a callback</Text>
            </View>
        </View>
    );

    const renderStatsCards = () => (
        <View style={styles.statsScrollContainer}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.statsRow}
            >
                <View style={[styles.statCard, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' }]}>
                    <View style={[styles.statIconBox, { backgroundColor: '#3B82F6' }]}>
                        <Ionicons name="call" size={20} color="#FFF" />
                    </View>
                    <View>
                        <Text style={styles.statValue}>{stats?.total_leads || 0}</Text>
                        <Text style={styles.statLabel}>Callback Leads</Text>
                    </View>
                </View>

                {/* <View style={[styles.statCard, { backgroundColor: '#F5F3FF', borderColor: '#EDE9FE' }]}>
                    <View style={[styles.statIconBox, { backgroundColor: '#8B5CF6' }]}>
                        <Ionicons name="stats-chart" size={20} color="#FFF" />
                    </View>
                    <View>
                        <Text style={styles.statValue}>{CALLBACK_DUMMY_COUNT}</Text>
                        <Text style={styles.statLabel}>Dummy Count</Text>
                    </View>
                </View> */}
            </ScrollView>
        </View>
    );

    const renderTabs = () => (
        <View style={styles.tabsContainer}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tabsScrollContent}
            >
                {DATE_FILTERS.map((filter) => (
                    <TouchableOpacity
                        key={filter.value}
                        style={[
                            styles.tabChip,
                            activeFilter === filter.value && styles.tabChipActive
                        ]}
                        onPress={() => {
                            if (filter.value === 'custom') {
                                setDatePickerMode('startDate');
                                setShowDatePicker(true);
                            }
                            setActiveFilter(filter.value);
                        }}
                    >
                        <Text style={[
                            styles.tabChipText,
                            activeFilter === filter.value && styles.tabChipTextActive
                        ]}>
                            {filter.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            {renderHeader()}

            <View style={{ flex: 1 }}>
                {loading && !refreshing ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" color={Colors.primary} />
                    </View>
                ) : (
                    <FlatList
                        data={leads}
                        renderItem={({ item }) => (
                            <LeadCard
                                item={item}
                                navigation={navigation}
                                currentUser={currentUser}
                                onShowPendingFeedback={handleShowPendingFeedback}
                            />
                        )}
                        keyExtractor={(item, index) => `${item.callbackId || item.id}-${index}`}
                        contentContainerStyle={styles.tabFlatListContent}
                        showsVerticalScrollIndicator={false}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
                        }
                        onEndReached={handleLoadMore}
                        onEndReachedThreshold={0.5}
                        ListHeaderComponent={
                            <View>
                                {renderStatsCards()}
                                {renderTabs()}
                                {activeFilter === 'custom' && (
                                    <View style={styles.customDateDisplay}>
                                        <Ionicons name="calendar" size={14} color="#3B82F6" />
                                        <Text style={styles.customDateText}>
                                            {startDate.toISOString().split('T')[0]} to {endDate.toISOString().split('T')[0]}
                                        </Text>
                                    </View>
                                )}
                                <View style={styles.listHeaderTab}>
                                    <Text style={styles.listTitle}>CALLBACK REQUEST FOLLOW-UP</Text>
                                </View>
                            </View>
                        }
                        ListFooterComponent={
                            loadingMore ? (
                                <View style={{ paddingVertical: 20 }}>
                                    <ActivityIndicator size="small" color={Colors.primary} />
                                </View>
                            ) : null
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Ionicons name="call-outline" size={64} color="#E2E8F0" />
                                <Text style={styles.emptyText}>No callback requests found</Text>
                            </View>
                        }
                    />
                )}
            </View>

            {showPendingSheet && (
                <Modal visible={true} transparent animationType="slide">
                    <TouchableOpacity style={styles.pendingSheetOverlay} activeOpacity={1} onPress={() => setShowPendingSheet(false)}>
                        <View style={styles.pendingSheetContent} onStartShouldSetResponder={() => true}>
                            <View style={styles.handleBar} />
                            <View style={styles.pendingSheetHeader}>
                                <Ionicons name="warning" size={24} color="#F59E0B" />
                                <Text style={styles.pendingSheetTitle}>Pending Feedback</Text>
                            </View>
                            <Text style={styles.pendingMessage}>{pendingFeedbackData?.message || 'Please complete feedback.'}</Text>
                            <TouchableOpacity
                                style={styles.submitFeedbackBtn}
                                onPress={() => {
                                    setShowPendingSheet(false);
                                    const role = pendingFeedbackData?.data?.user_data?.role || 'transporter';
                                    navigation.navigate(role === 'transporter' ? 'MatchmakingFeedback' : 'ApplicantFeedback', { returnRoute: 'CallbackRequests' });
                                }}
                            >
                                <Text style={styles.submitFeedbackBtnText}>Complete Now</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </Modal>
            )}

            {showDatePicker && (
                <DateTimePicker
                    value={datePickerMode === 'startDate' ? startDate : endDate}
                    mode="date"
                    display="default"
                    onChange={onDateChange}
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
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    statsScrollContainer: {
        marginTop: 15,
        marginBottom: 8,
    },
    statsRow: {
        paddingHorizontal: 15,
        gap: 12,
    },
    statCard: {
        width: width * 0.42,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        justifyContent: 'space-between',
        height: 110,
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    statIconBox: {
        width: 32,
        height: 32,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    statValue: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0F172A',
    },
    statLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: '#64748B',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    tabsContainer: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 12,
        paddingHorizontal: 0,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        marginBottom: 4,
    },
    tabsScrollContent: {
        paddingHorizontal: 16,
        gap: 10,
    },
    tabChip: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    tabChipActive: {
        backgroundColor: '#DBEAFE',
        borderColor: '#3B82F6',
    },
    tabChipText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
    },
    tabChipTextActive: {
        color: '#2563EB',
    },
    listHeaderTab: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 15,
    },
    listTitle: {
        fontSize: 13,
        fontWeight: '800',
        color: '#64748B',
        letterSpacing: 0.5,
    },
    tabFlatListContent: {
        paddingBottom: 40,
    },
    leadCard: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 15,
        marginBottom: 16,
        borderRadius: 24,
        padding: 16,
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
        marginBottom: 16,
    },
    leadProfileRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        flex: 1,
    },
    avatarPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F1F5F9',
        borderWidth: 2,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        flexShrink: 0,
    },
    avatarImage: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },
    leadInfo: {
        flex: 1,
        paddingTop: 2,
    },
    leadName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 4,
    },
    leadIdRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    leadId: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        marginRight: 6,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    statusBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    leadStatsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        marginBottom: 10,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    statGridItem: {
        flex: 1,
    },
    gridLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '600',
    },
    gridValue: {
        fontSize: 12,
        fontWeight: '600',
        color: '#0F172A',
        marginTop: 4,
    },
    reasonCard: {
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 14,
        padding: 12,
        marginBottom: 12,
    },
    reasonLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '700',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    reasonValue: {
        fontSize: 13,
        color: '#0F172A',
        fontWeight: '600',
        lineHeight: 18,
    },
    leadMetaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    metaLeft: {
        flex: 1,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 9,
    },
    dot: {
        width: 12,
        height: 12,
        borderRadius: 3.5,
        marginRight: 8,
    },
    metaText: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '500',
        flex: 1,
    },
    metaBold: {
        fontWeight: '700',
        color: '#0F172A',
    },
    metaButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    metaBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    profileBtn: {
        backgroundColor: '#EFF6FF',
        borderColor: '#DBEAFE',
    },
    leadActions: {
        flexDirection: 'row',
        gap: 12,
    },
    manualCallBtn: {
        flex: 1.2,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        elevation: 5,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    manualCallBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
        marginLeft: 6,
    },
    ivrCallBtn: {
        flex: 1,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    ivrCallBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginLeft: 6,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        color: '#94A3B8',
        marginTop: 12,
        fontWeight: '600',
    },
    pendingSheetOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    pendingSheetContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 20,
    },
    handleBar: {
        width: 40,
        height: 4,
        backgroundColor: '#E2E8F0',
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 16,
    },
    pendingSheetHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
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
    },
    submitFeedbackBtn: {
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    submitFeedbackBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    customDateDisplay: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginHorizontal: 16,
        borderRadius: 12,
        marginTop: 8,
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    customDateText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#1E40AF',
        marginLeft: 8,
    },
});

export default CallbackRequestsScreen;
