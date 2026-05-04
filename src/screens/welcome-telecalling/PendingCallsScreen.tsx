import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    Image,
    ActivityIndicator,
    Linking,
    Alert,
    Modal,
    ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';
import { api, IVR_CONFIG } from '../../services/api';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { getImageUrl } from '../../utils/imageHelper';
import { useAppSelector } from '../../store';

interface PendingLead {
    id: string;
    lead_type: 'user' | 'social_media';
    role: string;
    name: string;
    images?: string | null;
    unique_id: string | null;
    mobile: string;
    status: string;
    source?: string;
    registration_date: string;
    fleet_size?: string;
    year_of_establishment?: string;
    age?: string | null;
    experience?: string | null;
    income?: string | null;
    social_media_source?: string;
    chat_date_time?: string;
    remarks?: string | null;
}

type LeadTypeFilter = 'all' | 'manual' | 'social_media';
type SocialMediaSourceFilter = 'all' | 'TollFree' | 'Facebook' | 'WhatsApp' | 'Other';

const PendingCallsScreen = ({ navigation, route }: { navigation: any; route?: any }) => {
    const { scale } = useResponsiveScale();
    const user = useAppSelector((state) => state.auth.user);
    const telecallerId = String(user?.id || '');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [leads, setLeads] = useState<PendingLead[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [pendingFeedbackData, setPendingFeedbackData] = useState<any>(null);
    const [showPendingSheet, setShowPendingSheet] = useState(false);
    const [leadTypeFilter, setLeadTypeFilter] = useState<LeadTypeFilter>(route?.params?.initialLeadType || 'all');
    const [sourceFilter, setSourceFilter] = useState<SocialMediaSourceFilter>('all');
    const [selectedRoleFilter, setSelectedRoleFilter] = useState('All');
    const [showFilterModal, setShowFilterModal] = useState(false);

    useEffect(() => {
        if (route?.params?.initialLeadType) {
            setLeadTypeFilter(route.params.initialLeadType);
        }
    }, [route?.params?.initialLeadType]);

    const ROLE_FILTERS = ['All', 'Driver', 'Transporter', 'Foreman', 'Association', 'Puncture', 'Dhaba', 'Shipper'];

    const fetchPendingCalls = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const params: any = { lead_type: leadTypeFilter };

            // Add source filter only for social media leads
            if (leadTypeFilter === 'social_media' && sourceFilter !== 'all') {
                params.source = sourceFilter;
            }

            const response = await api.leads.getPendingCalls(params);
            if (response.success && response.data?.status) {
                setLeads(response.data.data || []);
                setNextCursor(response.data.pagination?.next_cursor || null);
                setHasMore(response.data.pagination?.has_more || false);
            }
        } catch (error) {
            console.error('Error fetching pending calls:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [leadTypeFilter, sourceFilter]);

    const loadMoreLeads = useCallback(async () => {
        if (loadingMore || !hasMore || !nextCursor) return;

        setLoadingMore(true);
        try {
            const params: any = { cursor: nextCursor, lead_type: leadTypeFilter };

            // Add source filter only for social media leads
            if (leadTypeFilter === 'social_media' && sourceFilter !== 'all') {
                params.source = sourceFilter;
            }

            const response = await api.leads.getPendingCalls(params);
            if (response.success && response.data?.status) {
                const newLeads = response.data.data || [];
                setLeads(prev => [...prev, ...newLeads]);
                setNextCursor(response.data.pagination?.next_cursor || null);
                setHasMore(response.data.pagination?.has_more || false);
            }
        } catch (error) {
            console.error('Error loading more leads:', error);
        } finally {
            setLoadingMore(false);
        }
    }, [loadingMore, hasMore, nextCursor, leadTypeFilter, sourceFilter]);

    useEffect(() => {
        fetchPendingCalls();
    }, [fetchPendingCalls]);

    const handleCall = async (item: PendingLead, type: 'manual' | 'ivr') => {
        const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);
        const process = item.lead_type === 'social_media'
            ? (item.social_media_source || 'Social Media')
            : (item.role === 'driver' ? 'Driver Onboarding' : 'Transporter Onboarding');
        const phoneNumber = item.mobile;

        if (!phoneNumber) {
            Alert.alert('Error', 'Mobile number not available');
            return;
        }

        try {
            const reqBody = {
                ...(item.lead_type !== 'social_media' && { user_id: String(item.id) }),
                user_name: item.name,
                user_mobile: phoneNumber,
                user_tm_id: item.unique_id || '',
                assigned_to: String(user?.id || ''),
                assigned_name: user?.name,
                assigned_number: user?.mobile,
                did_number: didNumber,
                process: process,
                call_type: type  // 'manual' or 'ivr'
            };

            console.log(`[${type.toUpperCase()} Call] Request Body:`, JSON.stringify(reqBody, null, 2));
            const response = await api.leads.initiateIvrCall(reqBody);
            console.log(`[${type.toUpperCase()} Call] Response:`, response);

            if (response.data?.success === false) {
                setPendingFeedbackData(response.data);
                setShowPendingSheet(true);
                return;
            }

            if (response.success || response.data?.success) {
                const callLogId = response.data?.call_log_id || response.data?.id;
                const phoneToCall = response.data?.phone || phoneNumber;

                await savePendingFeedback({
                    leadData: item,
                    callType: type,
                    timestamp: Date.now(),
                    callLogId: type === 'ivr' ? String(callLogId) : undefined,
                    callHistoryId: type === 'manual' ? callLogId : undefined,
                });

                if (type === 'ivr') {
                    // For IVR, dial the number returned by the server (did bridge number)
                    const dialerNumber = String(phoneToCall).replace(/[^\d+]/g, '');
                    Linking.openURL(`tel:${dialerNumber}`);
                    setTimeout(() => {
                        navigation.navigate('CallFeedback', {
                            leadData: item,
                            callType: 'ivr',
                            callLogId: String(callLogId),
                            returnRoute: 'pending_call'
                        });
                    }, 800);
                } else {
                    // For manual, dial the lead's number directly
                    Linking.openURL(`tel:${phoneNumber}`);
                    navigation.navigate('CallFeedback', {
                        leadData: item,
                        callType: 'manual',
                        callHistoryId: callLogId,
                        isSocialMedia: item.lead_type === 'social_media',
                        returnRoute: 'pending_call'
                    });
                }
            } else {
                Alert.alert('Error', response.data?.message || response.message || 'Failed to initiate call');
            }
        } catch (error) {
            console.error(`Error initiating ${type} call:`, error);
            Alert.alert('Error', `Failed to initiate ${type} call. Please try again.`);
        }
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.headerBtn}>
                <Ionicons name="arrow-back" size={24} color="#0F172A" />
            </TouchableOpacity>
            <View>
                <Text style={styles.headerTitle}>Pending Calls</Text>
                <Text style={styles.headerSubtitle}>
                    {leadTypeFilter === 'all' ? 'ALL LEADS' : leadTypeFilter === 'manual' ? 'MANUAL LEADS' : 'SOCIAL MEDIA LEADS'}
                </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                    style={[styles.headerBtn, leadTypeFilter !== 'all' && { backgroundColor: '#EFF6FF' }]}
                    onPress={() => setShowFilterModal(true)}
                >
                    <Ionicons name="filter" size={scale(22)} color={leadTypeFilter !== 'all' ? Colors.primary : '#0F172A'} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.headerBtn} onPress={() => fetchPendingCalls(true)}>
                    <Ionicons name="refresh" size={scale(22)} color="#0F172A" />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderSearch = () => (
        <View style={styles.searchContainer}>
            <View style={[styles.searchWrapper, { height: scale(54), borderRadius: scale(27), paddingHorizontal: scale(20) }]}>
                <Ionicons name="search" size={scale(20)} color="#94A3B8" />
                <TextInput
                    placeholder="Search leads..."
                    placeholderTextColor="#94A3B8"
                    style={[styles.searchInput, { fontSize: scale(14), marginLeft: scale(10) }]}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>
        </View>
    );

    const renderRoleFilter = () => (
        <View style={styles.roleFilterContainer}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.roleFilterScroll}
            >
                {ROLE_FILTERS.map((role) => (
                    <TouchableOpacity
                        key={role}
                        style={[
                            styles.roleChip,
                            selectedRoleFilter === role && styles.roleChipActive
                        ]}
                        onPress={() => setSelectedRoleFilter(role)}
                    >
                        <Text style={[
                            styles.roleChipText,
                            selectedRoleFilter === role && styles.roleChipTextActive
                        ]}>
                            {role}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );

    const renderSourceFilter = () => {
        if (leadTypeFilter !== 'social_media') return null;

        const sources: { id: SocialMediaSourceFilter; label: string; icon: string }[] = [
            { id: 'all', label: 'All Sources', icon: 'apps' },
            { id: 'TollFree', label: 'Toll Free', icon: 'call' },
            { id: 'Facebook', label: 'Facebook', icon: 'logo-facebook' },
            { id: 'WhatsApp', label: 'WhatsApp', icon: 'logo-whatsapp' },
            { id: 'Other', label: 'Other', icon: 'ellipsis-horizontal' },
        ];

        return (
            <View style={styles.sourceFilterContainer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.sourceFilterScroll}
                >
                    {sources.map((source) => (
                        <TouchableOpacity
                            key={source.id}
                            style={[
                                styles.sourceChip,
                                sourceFilter === source.id && styles.sourceChipActive
                            ]}
                            onPress={() => setSourceFilter(source.id)}
                        >
                            <Ionicons
                                name={source.icon as any}
                                size={16}
                                color={sourceFilter === source.id ? '#FFFFFF' : '#64748B'}
                            />
                            <Text style={[
                                styles.sourceChipText,
                                sourceFilter === source.id && styles.sourceChipTextActive
                            ]}>
                                {source.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>
        );
    };

    const filteredLeads = leads.filter(l => {
        const matchesSearch = (
            (l.name && l.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (l.unique_id && l.unique_id.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (l.mobile && l.mobile.includes(searchQuery))
        );

        const matchesRole = selectedRoleFilter === 'All' ||
            (l.role && l.role.toLowerCase() === selectedRoleFilter.toLowerCase());

        return matchesSearch && matchesRole;
    });

    const renderLeadCard = ({ item }: { item: PendingLead }) => (
        <TouchableOpacity
            style={[styles.leadCard, { marginHorizontal: scale(20), padding: scale(16), borderRadius: scale(24), marginBottom: scale(16) }]}
            onPress={() => {
                if (item.lead_type === 'social_media') {
                    // For social media leads, just show details or navigate to a different screen
                    Alert.alert('Social Media Lead', `Name: ${item.name}\nMobile: ${item.mobile}\nSource: ${item.social_media_source || 'N/A'}`);
                } else if (item.role === 'transporter') {
                    navigation.navigate('TransporterProfile', { transporterData: item });
                } else {
                    navigation.navigate('DriverProfile', { driverData: item });
                }
            }}
        >
            <View style={styles.cardHeader}>
                <View style={[styles.avatarContainer, { width: scale(50), height: scale(50), borderRadius: scale(25) }]}>
                    {item.images && item.images !== 'null' ? (
                        <Image
                            source={{ uri: getImageUrl(item.images) || '' }}
                            style={styles.avatarImage}
                        />
                    ) : (
                        <Ionicons
                            name={item.role === 'transporter' ? 'business' : 'person'}
                            size={scale(24)}
                            color="#94A3B8"
                        />
                    )}
                </View>

                <View style={{ flex: 1, marginLeft: scale(12) }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                        <Text style={[styles.leadName, { fontSize: scale(16) }]}>{item.name}</Text>
                        <View style={[styles.roleBadge, { marginLeft: scale(8), backgroundColor: item.role === 'transporter' ? '#E0F2FE' : '#F1F1FF' }]}>
                            <Text style={[styles.roleBadgeText, { color: item.role === 'transporter' ? '#0369A1' : Colors.primary, fontSize: scale(10) }]}>
                                {item.role.toUpperCase()}
                            </Text>
                        </View>
                        {item.lead_type === 'social_media' && (
                            <View style={[styles.roleBadge, { marginLeft: scale(4), backgroundColor: '#FEF3C7' }]}>
                                <Text style={[styles.roleBadgeText, { color: '#D97706', fontSize: scale(10) }]}>
                                    SOCIAL
                                </Text>
                            </View>
                        )}
                    </View>
                    <Text style={[styles.tmId, { fontSize: scale(11), marginTop: scale(2) }]}>
                        {item.unique_id || item.mobile}
                    </Text>
                </View>
                <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>{item.status}</Text>
                </View>
            </View>

            <View style={styles.detailsRow}>
                <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>{item.lead_type === 'social_media' ? 'Chat Date' : 'Reg Date'}</Text>
                    <Text style={styles.detailValue}>{item.lead_type === 'social_media' ? item.chat_date_time : item.registration_date}</Text>
                </View>
                {item.lead_type === 'social_media' && item.social_media_source && (
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Source</Text>
                        <Text style={styles.detailValue}>{item.social_media_source}</Text>
                    </View>
                )}
                {item.lead_type === 'user' && item.experience && (
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Experience</Text>
                        <Text style={styles.detailValue}>{item.experience}</Text>
                    </View>
                )}
                {item.fleet_size && (
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Fleet</Text>
                        <Text style={styles.detailValue}>{item.fleet_size}</Text>
                    </View>
                )}
            </View>

            <View style={[styles.buttonRow, { marginTop: scale(16) }]}>
                <TouchableOpacity
                    style={[styles.manualButton, { height: scale(44), borderRadius: scale(12) }]}
                    onPress={() => handleCall(item, 'manual')}
                >
                    <Ionicons name="call" size={14} color="#FFFFFF" />
                    <Text style={[styles.manualButtonText, { fontSize: scale(13), marginLeft: scale(6) }]}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.ivrButton, { height: scale(44), borderRadius: scale(12), marginRight: scale(10) }]}
                    onPress={() => handleCall(item, 'ivr')}
                >
                    <FontAwesome6 name="crown" size={scale(18)} color={Colors.primary} iconStyle="solid" />
                    <Text style={[styles.ivrButtonText, { fontSize: scale(13), marginLeft: scale(6) }]}>IVR Call</Text>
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
                    data={filteredLeads}
                    renderItem={renderLeadCard}
                    keyExtractor={(item) => item.id}
                    ListHeaderComponent={
                        <>
                            {renderSearch()}
                            {renderRoleFilter()}
                            {renderSourceFilter()}
                        </>
                    }
                    contentContainerStyle={{ paddingBottom: scale(100) }}
                    refreshing={refreshing}
                    onRefresh={() => fetchPendingCalls(true)}
                    onEndReached={loadMoreLeads}
                    onEndReachedThreshold={0.2}
                    ListFooterComponent={
                        loadingMore ? (
                            <View style={{ paddingVertical: 20 }}>
                                <ActivityIndicator size="small" color={Colors.primary} />
                            </View>
                        ) : null
                    }
                    ListEmptyComponent={
                        <View style={[styles.centerContainer, { paddingTop: scale(60) }]}>
                            <Ionicons name="call-outline" size={scale(64)} color="#E2E8F0" />
                            <Text style={[styles.emptyTitle, { fontSize: scale(18), marginTop: scale(16) }]}>No Leads Found</Text>
                            <Text style={[styles.emptySubtitle, { fontSize: scale(14), marginTop: scale(8) }]}>
                                {selectedRoleFilter === 'All'
                                    ? 'There are no pending calls available at the moment.'
                                    : `We couldn't find any pending calls for the ${selectedRoleFilter} role.`}
                            </Text>
                            {selectedRoleFilter !== 'All' && (
                                <TouchableOpacity
                                    style={[styles.resetFilterBtn, { marginTop: scale(20) }]}
                                    onPress={() => setSelectedRoleFilter('All')}
                                >
                                    <Text style={styles.resetFilterText}>Clear Filters</Text>
                                </TouchableOpacity>
                            )}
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

            {/* Filter Modal */}
            <Modal
                visible={showFilterModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowFilterModal(false)}
            >
                <TouchableOpacity
                    style={styles.filterModalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowFilterModal(false)}
                >
                    <View style={styles.filterModalContent} onStartShouldSetResponder={() => true}>
                        <View style={styles.handleBar} />

                        <View style={styles.filterModalHeader}>
                            <Ionicons name="filter" size={24} color={Colors.primary} />
                            <Text style={styles.filterModalTitle}>Filter Leads</Text>
                        </View>

                        <Text style={styles.filterDescription}>Select lead type to filter</Text>

                        <TouchableOpacity
                            style={[
                                styles.filterOption,
                                leadTypeFilter === 'all' && styles.filterOptionActive
                            ]}
                            onPress={() => {
                                setLeadTypeFilter('all');
                                setSourceFilter('all'); // Reset source filter
                                setShowFilterModal(false);
                            }}
                        >
                            <View style={styles.filterOptionLeft}>
                                <Ionicons
                                    name="people"
                                    size={22}
                                    color={leadTypeFilter === 'all' ? Colors.primary : '#64748B'}
                                />
                                <View style={{ marginLeft: 12 }}>
                                    <Text style={[
                                        styles.filterOptionTitle,
                                        leadTypeFilter === 'all' && styles.filterOptionTitleActive
                                    ]}>All Leads</Text>
                                    <Text style={styles.filterOptionDesc}>Show all pending calls</Text>
                                </View>
                            </View>
                            {leadTypeFilter === 'all' && (
                                <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.filterOption,
                                leadTypeFilter === 'manual' && styles.filterOptionActive
                            ]}
                            onPress={() => {
                                setLeadTypeFilter('manual');
                                setSourceFilter('all'); // Reset source filter
                                setShowFilterModal(false);
                            }}
                        >
                            <View style={styles.filterOptionLeft}>
                                <Ionicons
                                    name="person-add"
                                    size={22}
                                    color={leadTypeFilter === 'manual' ? Colors.primary : '#64748B'}
                                />
                                <View style={{ marginLeft: 12 }}>
                                    <Text style={[
                                        styles.filterOptionTitle,
                                        leadTypeFilter === 'manual' && styles.filterOptionTitleActive
                                    ]}>Manual Leads</Text>
                                    <Text style={styles.filterOptionDesc}>Manually registered users</Text>
                                </View>
                            </View>
                            {leadTypeFilter === 'manual' && (
                                <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.filterOption,
                                leadTypeFilter === 'social_media' && styles.filterOptionActive
                            ]}
                            onPress={() => {
                                setLeadTypeFilter('social_media');
                                setShowFilterModal(false);
                            }}
                        >
                            <View style={styles.filterOptionLeft}>
                                <Ionicons
                                    name="chatbubbles"
                                    size={22}
                                    color={leadTypeFilter === 'social_media' ? Colors.primary : '#64748B'}
                                />
                                <View style={{ marginLeft: 12 }}>
                                    <Text style={[
                                        styles.filterOptionTitle,
                                        leadTypeFilter === 'social_media' && styles.filterOptionTitleActive
                                    ]}>Social Media Leads</Text>
                                    <Text style={styles.filterOptionDesc}>From social media sources</Text>
                                </View>
                            </View>
                            {leadTypeFilter === 'social_media' && (
                                <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.filterCancelBtn}
                            onPress={() => setShowFilterModal(false)}
                        >
                            <Text style={styles.filterCancelBtnText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Floating Action Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => {
                    navigation.navigate('AddLead');
                }}
            >
                <Ionicons name="add" size={scale(28)} color="#FFFFFF" />
            </TouchableOpacity>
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
        color: '#94A3B8',
        fontWeight: '700',
        textAlign: 'center',
        letterSpacing: 0.5,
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
    leadCard: {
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
    avatarImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    leadName: {
        fontWeight: '800',
        color: '#1E293B',
    },
    tmId: {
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
    statusBadge: {
        backgroundColor: '#FEF3C7',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        color: '#D97706',
        fontSize: 11,
        fontWeight: '700',
    },
    detailsRow: {
        flexDirection: 'row',
        marginTop: 12,
        gap: 20,
    },
    detailItem: {
        flex: 1,
    },
    detailLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '700',
        textTransform: 'uppercase',
        marginBottom: 2,
    },
    detailValue: {
        fontSize: 13,
        color: '#334155',
        fontWeight: '600',
    },
    buttonRow: {
        flexDirection: 'row',
        gap: 10,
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
    // Filter Modal Styles
    filterModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    filterModalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        paddingHorizontal: 20,
        paddingBottom: 30,
    },
    filterModalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        paddingTop: 10,
    },
    filterModalTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0F172A',
        marginLeft: 12,
    },
    filterDescription: {
        fontSize: 14,
        color: '#64748B',
        marginBottom: 20,
        fontWeight: '500',
    },
    filterOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#F8FAFC',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 2,
        borderColor: '#F1F5F9',
    },
    filterOptionActive: {
        backgroundColor: '#EFF6FF',
        borderColor: Colors.primary,
    },
    filterOptionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    filterOptionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#334155',
    },
    filterOptionTitleActive: {
        color: Colors.primary,
    },
    filterOptionDesc: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 2,
        fontWeight: '500',
    },
    filterCancelBtn: {
        backgroundColor: '#F1F5F9',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    filterCancelBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#64748B',
    },
    // Source Filter Styles
    sourceFilterContainer: {
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
    },
    sourceFilterScroll: {
        paddingHorizontal: 20,
        gap: 8,
    },
    sourceChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        gap: 6,
    },
    sourceChipActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    sourceChipText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
    },
    sourceChipTextActive: {
        color: '#FFFFFF',
    },
    roleFilterContainer: {
        marginBottom: 10,
    },
    roleFilterScroll: {
        paddingHorizontal: 20,
        gap: 8,
    },
    roleChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    roleChipActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    roleChipText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
    },
    roleChipTextActive: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    emptyTitle: {
        fontWeight: '800',
        color: '#1E293B',
    },
    emptySubtitle: {
        color: '#64748B',
        textAlign: 'center',
        paddingHorizontal: 40,
        lineHeight: 20,
    },
    resetFilterBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    resetFilterText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 14,
    },
    fab: {
        position: 'absolute',
        bottom: 100, // increased to avoid the bottom tab bar
        right: 24,
        zIndex: 999, // ensures it stays on top
        backgroundColor: Colors.primary,
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
});

export default PendingCallsScreen;
