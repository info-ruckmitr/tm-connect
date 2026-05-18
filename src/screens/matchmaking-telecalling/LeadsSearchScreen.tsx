import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    Modal,
    Image,
    ActivityIndicator,
    Linking,
    Alert,
    Clipboard,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { useAppSelector } from '../../store';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { formatLeadForDisplay } from '../../utils/leadHelper';
import { matchmakingTelecallingApi, IVR_CONFIG, commonApi } from '../../services/api';

// ─── Lead Card ────────────────────────────────────────────────────────────────

const LeadCard = React.memo(({ item, navigation, currentUser, onShowPendingFeedback }: any) => (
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
                    <Text style={styles.leadName} numberOfLines={1}>{String(item.name || 'Unknown')}</Text>
                    <View style={styles.leadIdRow}>
                        <Text style={styles.leadId}>{String(item.tmid || 'N/A')}</Text>
                        <TouchableOpacity
                            onPress={() => {
                                Clipboard.setString(String(item.tmid || ''));
                                Alert.alert('Copied', `TMID ${String(item.tmid)} copied to clipboard`);
                            }}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <FontAwesome6 name="copy" size={12} color="#94A3B8" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: item.statusColor }]}>
                <Text style={[styles.statusBadgeText, { color: item.statusTextColor }]}>{String(item.status || '')}</Text>
            </View>
        </View>

        <View style={styles.leadStatsGrid}>
            <View style={styles.statGridItem}>
                <Text style={styles.gridLabel}>STATE</Text>
                <Text style={styles.gridValue} numberOfLines={1}>{String(item.state || 'N/A')}</Text>
            </View>
            {item.role === 'transporter' ? (
                <>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>ESTB</Text>
                        <Text style={styles.gridValue}>{String(item.estb || 'N/A')}</Text>
                    </View>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>FLEET</Text>
                        <Text style={styles.gridValue}>{String(item.fleetSize || '0')}</Text>
                    </View>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>AVG KM</Text>
                        <Text style={styles.gridValue}>{String(item.avgKm || '0')}</Text>
                    </View>
                </>
            ) : (
                <>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>AGE</Text>
                        <Text style={styles.gridValue} numberOfLines={1}>{String(item.age || 'N/A')}</Text>
                    </View>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>EXP</Text>
                        <Text style={styles.gridValue} numberOfLines={1}>{String(item.exp || 'N/A')}</Text>
                    </View>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>INCOME</Text>
                        <Text style={styles.gridValue} numberOfLines={1}>{String(item.income || 'N/A')}</Text>
                    </View>
                </>
            )}
        </View>

        <View style={styles.leadMetaContainer}>
            <View style={styles.metaLeft}>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color="#3B82F6" />
                    <Text style={styles.metaText}>Last Call: <Text style={styles.metaBold}>{String(item.lastCallTime || 'Never')}</Text></Text>
                </View>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color="#10B981" />
                    <Text style={styles.metaText}>Feedback: <Text style={styles.metaBold}>{String(item.feedback || 'Initial')}</Text></Text>
                </View>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color="#8B5CF6" />
                    <Text style={styles.metaText}>Subscription: <Text style={styles.metaBold}>{String(item.subscriptionDate || 'N/A')}</Text></Text>
                </View>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color={Colors.secondary} />
                    <Text style={styles.metaText}>Registration: <Text style={styles.metaBold}>{String(item.registrationDate || 'N/A')}</Text></Text>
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
                    const phoneNumber = item.mobile || item.phone;
                    if (!phoneNumber) {
                        Alert.alert('Error', 'Phone number not available');
                        return;
                    }
                    try {
                        const process = item.role === 'driver' ? 'Driver Onboarding' : 'Transporter Onboarding';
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
                            process,
                            call_type: 'manual',
                        });
                        if (response.data?.success === false) {
                            onShowPendingFeedback(response.data);
                            return;
                        }
                        const callHistoryId = response.data?.call_log_id || response.data?.id;
                        await savePendingFeedback({
                            leadData: item,
                            callType: 'manual',
                            timestamp: Date.now(),
                            callHistoryId,
                        });
                        Linking.openURL(`tel:${phoneNumber}`);
                        navigation.navigate('MatchmakingFeedback', { leadData: item, callType: 'manual', callHistoryId });
                    } catch (error) {
                        Alert.alert('Error', 'Failed to initiate call');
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
                        const process = item.role === 'driver' ? 'Driver Onboarding' : 'Transporter Onboarding';
                        const response = await matchmakingTelecallingApi.leads.initiateIvrCall({
                            user_id: String(item.id),
                            user_name: item.name,
                            user_mobile: item.mobile || item.phone,
                            user_tm_id: item.tmid,
                            assigned_to: String(currentUser?.id || ''),
                            assigned_name: currentUser?.name,
                            assigned_number: currentUser?.mobile,
                            did_number: didNumber,
                            process,
                            call_type: 'ivr',
                        });
                        if (response.data?.success === false) {
                            onShowPendingFeedback(response.data);
                            return;
                        }
                        const callLogId = response.data?.call_log_id || response.data?.id;
                        const phoneToCall = response.data?.phone;
                        await savePendingFeedback({
                            leadData: item,
                            callType: 'ivr',
                            timestamp: Date.now(),
                            callLogId: String(callLogId),
                        });
                        if (phoneToCall) Linking.openURL(`tel:${String(phoneToCall).replace(/[^\d+]/g, '')}`);
                        setTimeout(() => {
                            navigation.navigate('MatchmakingFeedback', { leadData: item, callType: 'ivr', callLogId: String(callLogId) });
                        }, 800);
                    } catch (error) {
                        Alert.alert('Error', 'Failed to initiate IVR');
                    }
                }}
            >
                <FontAwesome6 name="headset" size={16} color="#0F172A" iconStyle="solid" />
                <Text style={styles.ivrCallBtnText}>IVR Call</Text>
            </TouchableOpacity>
        </View>
    </View>
));

// ─── Main Screen ──────────────────────────────────────────────────────────────

const STATUS_TABS = [
    { id: 'All', label: 'All' },
    { id: 'Fresh', label: 'Fresh' },
    { id: 'Pending', label: 'Pending' },
    { id: 'Connected', label: 'Connected' },
    { id: 'NotConnected', label: 'Not Connected' },
    { id: 'CallbackLater', label: 'Callback' },
    { id: 'Agree-Subscription', label: 'Agree Subscription' },
];

const SUBSCRIPTION_FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'subscribed', label: 'Subscribed' },
    { id: 'unsubscribed', label: 'Unsubscribed' },
];

const JOB_APPLICATION_FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'applied', label: 'Applied' },
    { id: 'not_applied', label: 'Not Applied' },
];

interface State {
    id: number;
    name: string;
    codes: string;
}

const LeadsSearchScreen = ({ navigation }: any) => {
    const { user } = useAppSelector(state => state.auth);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeStatusTab, setActiveStatusTab] = useState('All');
    const [subscriptionFilter, setSubscriptionFilter] = useState('all');
    const [jobApplicationFilter, setJobApplicationFilter] = useState('all');
    const [selectedState, setSelectedState] = useState<State | null>(null);
    const [states, setStates] = useState<State[]>([]);
    const [showStateDropdown, setShowStateDropdown] = useState(false);
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [nextCursor, setNextCursor] = useState<number | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [pendingFeedbackData, setPendingFeedbackData] = useState<any>(null);
    const [showPendingSheet, setShowPendingSheet] = useState(false);

    // Fetch states on mount
    useEffect(() => {
        fetchStates();
    }, []);

    const fetchStates = async () => {
        try {
            const response = await commonApi.states.getAll();
            if (response.data?.status && Array.isArray(response.data.data)) {
                setStates(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching states:', error);
        }
    };

    const getFilterValue = (tabStatus: string): string => {
        if (!tabStatus || tabStatus === 'All') return 'All';
        const statusMap: Record<string, string> = {
            'Fresh': 'fresh',
            'Pending': 'pending',
            'Connected': 'connected',
            'NotConnected': 'not_interested',
            'CallbackLater': 'callback_later',
            'Agree-Subscription': 'agree_for_subscription',
        };
        return statusMap[tabStatus] || tabStatus;
    };

    const fetchLeadsData = useCallback(async (cursor?: number, isRefresh = false) => {
        if (loading || (loadingMore && !isRefresh)) return;
        if (isRefresh) setRefreshing(true);
        else if (cursor) setLoadingMore(true);
        else setLoading(true);

        try {
            const params: any = {
                per_page: 15,
            };

            // Add state filter if selected (use state id)
            if (selectedState) {
                params.state = selectedState.id;
            }

            // Add subscription filter (use 'subscription' not 'subscription_status')
            if (subscriptionFilter && subscriptionFilter !== 'all') {
                params.subscription = subscriptionFilter;
            }

            // Add job application filter (only if not 'all')
            if (jobApplicationFilter && jobApplicationFilter !== 'all') {
                params.applied_job = jobApplicationFilter;
            }

            // Add cursor for pagination
            if (cursor) params.cursor = cursor;

            console.log('🔍 Fetching leads with params:', JSON.stringify(params, null, 2));
            const response = await matchmakingTelecallingApi.leads.getUsersData(params);
            console.log('📦 Leads API response:', JSON.stringify(response, null, 2));

            // Check for authentication error
            if (!response.success && response.error === 'Unauthenticated.') {
                console.error('❌ Authentication error - user needs to log in again');
                Alert.alert(
                    'Session Expired',
                    'Your session has expired. Please log in again.',
                    [{ text: 'OK' }]
                );
                setLeads([]);
                return;
            }

            // Check for API error
            if (!response.success) {
                console.error('❌ API Error:', response.error);
                Alert.alert('Error', response.error || 'Failed to fetch leads');
                setLeads([]);
                return;
            }

            // Handle response structure: { success: true, data: { status: true, data: [...], pagination: {...} } }
            if (response && response.data) {
                let results = [];
                let pag = null;

                if (response.data.status && Array.isArray(response.data.data)) {
                    // Expected structure
                    console.log('✅ Found data array with', response.data.data.length, 'items');
                    results = response.data.data;
                    pag = response.data.pagination;
                } else {
                    console.log('❌ Unexpected response structure');
                    console.log('  - response.data.status:', response.data.status);
                    console.log('  - response.data.data is array:', Array.isArray(response.data.data));
                }

                console.log('✅ Setting', results.length, 'leads');

                if (isRefresh || !cursor) setLeads(results);
                else setLeads(prev => [...prev, ...results]);

                setNextCursor(pag?.next_cursor || null);
                setHasMore(!!pag?.has_more);
            } else {
                console.log('❌ Response or response.data is null');
                setLeads([]);
            }
        } catch (error: any) {
            console.error('❌ Fetch error:', error);
            console.error('Error details:', error.response?.data || error.message);
            Alert.alert('Error', 'Failed to fetch leads. Please try again.');
            setLeads([]);
        } finally {
            setLoading(false);
            setLoadingMore(false);
            setRefreshing(false);
        }
    }, [selectedState, subscriptionFilter, jobApplicationFilter]);

    useEffect(() => {
        console.log('🔄 Effect triggered - State:', selectedState?.name, 'Subscription:', subscriptionFilter, 'Job:', jobApplicationFilter);
        fetchLeadsData();
    }, [selectedState, subscriptionFilter, jobApplicationFilter]);

    const formattedLeads = useMemo(() => {
        return leads.map(formatLeadForDisplay);
    }, [leads]);

    const renderHeader = () => (
        <View style={styles.listHeaderTab}>
            <Text style={styles.listTitle}>ALL LEADS</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={22} color="#0F172A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Driver Search by State</Text>
                <View style={styles.backBtn} />
            </View>

            {/* State Dropdown */}
            <View style={styles.searchContainer}>
                <Ionicons name="location" size={20} color="#94A3B8" />
                <TouchableOpacity 
                    style={styles.stateDropdownTrigger}
                    onPress={() => setShowStateDropdown(true)}
                >
                    <Text style={[styles.stateDropdownText, !selectedState && styles.placeholderText]}>
                        {selectedState ? selectedState.name : 'Select State...'}
                    </Text>
                </TouchableOpacity>
                {selectedState && (
                    <TouchableOpacity onPress={() => setSelectedState(null)}>
                        <Ionicons name="close-circle" size={20} color="#94A3B8" />
                    </TouchableOpacity>
                )}
            </View>

            {/* Subscription Filter */}
            <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Subscription:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChipsContainer}>
                    {SUBSCRIPTION_FILTERS.map(filter => (
                        <TouchableOpacity
                            key={filter.id}
                            style={[styles.filterChip, subscriptionFilter === filter.id && styles.filterChipActive]}
                            onPress={() => setSubscriptionFilter(filter.id)}
                        >
                            <Text style={[styles.filterChipText, subscriptionFilter === filter.id && styles.filterChipTextActive]}>
                                {filter.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Job Application Filter */}
            <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Job Application:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterChipsContainer}>
                    {JOB_APPLICATION_FILTERS.map(filter => (
                        <TouchableOpacity
                            key={filter.id}
                            style={[styles.filterChip, jobApplicationFilter === filter.id && styles.filterChipActive]}
                            onPress={() => setJobApplicationFilter(filter.id)}
                        >
                            <Text style={[styles.filterChipText, jobApplicationFilter === filter.id && styles.filterChipTextActive]}>
                                {filter.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Status Tabs - Removed as per new API */}
            {/* <View style={styles.tabsContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScrollContent}>
                    {STATUS_TABS.map(tab => (
                        <TouchableOpacity
                            key={tab.id}
                            style={[styles.tabChip, activeStatusTab === tab.id && styles.tabChipActive]}
                            onPress={() => setActiveStatusTab(tab.id)}
                        >
                            <Text style={[styles.tabChipText, activeStatusTab === tab.id && styles.tabChipTextActive]}>{tab.label}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View> */}

            <View style={{ flex: 1 }}>
                {loading && leads.length === 0 ? (
                    <View style={styles.tabFlatListContent}><ActivityIndicator size="large" color={Colors.primary} /></View>
                ) : (
                    <FlatList
                        data={formattedLeads}
                        renderItem={({ item }) => <LeadCard item={item} navigation={navigation} currentUser={user} onShowPendingFeedback={(d: any) => { setPendingFeedbackData(d); setShowPendingSheet(true); }} />}
                        keyExtractor={item => String(item.id)}
                        contentContainerStyle={styles.tabFlatListContent}
                        onEndReached={() => hasMore && nextCursor && fetchLeadsData(nextCursor)}
                        onRefresh={() => fetchLeadsData(undefined, true)}
                        refreshing={refreshing}
                        ListHeaderComponent={renderHeader}
                        ListEmptyComponent={!loading ? (
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyText}>No leads found</Text>
                                <Text style={styles.emptySubtext}>Try a different search term</Text>
                            </View>
                        ) : null}
                        ListFooterComponent={
                            <View>
                                {loadingMore ? <ActivityIndicator size="small" color={Colors.primary} style={{ margin: 10 }} /> : null}
                                <View style={{ height: 40 }} />
                            </View>
                        }
                    />
                )}
            </View>

            {/* State Dropdown Modal */}
            <Modal visible={showStateDropdown} transparent animationType="fade">
                <TouchableOpacity 
                    style={styles.modalOverlay} 
                    activeOpacity={1} 
                    onPress={() => setShowStateDropdown(false)}
                >
                    <View style={styles.stateDropdownModal}>
                        <View style={styles.stateDropdownHeader}>
                            <Text style={styles.stateDropdownTitle}>Select State</Text>
                            <TouchableOpacity onPress={() => setShowStateDropdown(false)}>
                                <Ionicons name="close" size={24} color="#0F172A" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.stateList}>
                            {states.map(state => (
                                <TouchableOpacity
                                    key={state.id}
                                    style={[
                                        styles.stateItem,
                                        selectedState?.id === state.id && styles.stateItemSelected
                                    ]}
                                    onPress={() => {
                                        setSelectedState(state);
                                        setShowStateDropdown(false);
                                    }}
                                >
                                    <Text style={[
                                        styles.stateItemText,
                                        selectedState?.id === state.id && styles.stateItemTextSelected
                                    ]}>
                                        {state.name}
                                    </Text>
                                    {selectedState?.id === state.id && (
                                        <Ionicons name="checkmark" size={20} color={Colors.primary} />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>

            <Modal visible={showPendingSheet} transparent animationType="slide">
                <View style={styles.pendingSheetOverlay}>
                    <View style={styles.pendingSheetContent}>
                        <Text style={styles.pendingSheetTitle}>Pending Feedback</Text>
                        <Text style={styles.pendingMessage}>{String(pendingFeedbackData?.message || 'Submit previous feedback first.')}</Text>
                        <TouchableOpacity style={styles.submitFeedbackBtn} onPress={() => setShowPendingSheet(false)}>
                            <Text style={styles.submitFeedbackBtnText}>OK</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, height: 60, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
    searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', margin: 15, borderRadius: 12, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: '#E2E8F0' },
    searchInput: { flex: 1, fontSize: 16, color: '#0F172A', marginLeft: 8 },
    tabsContainer: { backgroundColor: '#FFF', paddingBottom: 10 },
    tabsScrollContent: { paddingHorizontal: 15, gap: 8 },
    tabChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F1F5F9' },
    tabChipActive: { backgroundColor: Colors.primary },
    tabChipText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
    tabChipTextActive: { color: '#FFF' },
    tabFlatListContent: { paddingHorizontal: 15, paddingTop: 10, paddingBottom: 20 },
    listHeaderTab: { marginBottom: 12 },
    listTitle: { fontSize: 12, fontWeight: '800', color: '#94A3B8' },
    leadCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 1,
    },
    leadHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
    leadProfileRow: { flexDirection: 'row', alignItems: 'flex-start', flex: 1 },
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
    avatarImage: { width: 44, height: 44, borderRadius: 22 },
    leadInfo: { flex: 1, paddingTop: 2 },
    leadName: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
    leadIdRow: { flexDirection: 'row', alignItems: 'center' },
    leadId: { fontSize: 12, color: '#64748B', fontWeight: '500', marginRight: 6 },
    statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, alignSelf: 'flex-start' },
    statusBadgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
    leadStatsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        marginBottom: 10,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    statGridItem: { flex: 1 },
    gridLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '600' },
    gridValue: { fontSize: 12, color: '#0F172A', fontWeight: '600', marginTop: 4 },
    leadMetaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    metaLeft: { flex: 1 },
    metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 9 },
    dot: { width: 12, height: 12, borderRadius: 3.5, marginRight: 8 },
    metaText: { fontSize: 10, color: '#64748B', fontWeight: '500', flex: 1 },
    metaBold: { fontWeight: '700', color: '#0F172A' },
    metaButtons: { flexDirection: 'row', gap: 8, marginLeft: 10 },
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
    profileBtn: { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' },
    leadActions: { flexDirection: 'row', gap: 12 },
    manualCallBtn: {
        flex: 1.2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#3B82F6',
        borderRadius: 25,
        height: 50,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    manualCallBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', marginLeft: 6 },
    ivrCallBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 25,
        height: 50,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    ivrCallBtnText: { color: '#0F172A', fontSize: 14, fontWeight: '700', marginLeft: 6 },
    emptyContainer: { alignItems: 'center', paddingVertical: 80 },
    emptyText: { fontSize: 16, fontWeight: '600', color: '#94A3B8', marginTop: 12 },
    emptySubtext: { fontSize: 13, color: '#CBD5E1', marginTop: 4 },
    // State Dropdown Styles
    stateDropdownTrigger: { flex: 1, marginLeft: 8, justifyContent: 'center' },
    stateDropdownText: { fontSize: 16, color: '#0F172A' },
    placeholderText: { color: '#94A3B8' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    stateDropdownModal: { backgroundColor: '#FFF', borderRadius: 24, maxHeight: '70%', overflow: 'hidden' },
    stateDropdownHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    stateDropdownTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
    stateList: { maxHeight: 400 },
    stateItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    stateItemSelected: { backgroundColor: '#EFF6FF' },
    stateItemText: { fontSize: 15, color: '#0F172A', fontWeight: '500' },
    stateItemTextSelected: { color: Colors.primary, fontWeight: '700' },
    // Filter Styles
    filterSection: { backgroundColor: '#FFF', paddingVertical: 12, paddingHorizontal: 15, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    filterLabel: { fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 8 },
    filterChipsContainer: { flexDirection: 'row', gap: 8 },
    filterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F1F5F9' },
    filterChipActive: { backgroundColor: Colors.primary },
    filterChipText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
    filterChipTextActive: { color: '#FFF' },
    pendingSheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    pendingSheetContent: { backgroundColor: '#FFF', borderRadius: 24, padding: 24 },
    pendingSheetTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
    pendingMessage: { fontSize: 14, color: '#64748B', lineHeight: 20, marginBottom: 20 },
    submitFeedbackBtn: { backgroundColor: Colors.primary, paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
    submitFeedbackBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});

export default LeadsSearchScreen;
