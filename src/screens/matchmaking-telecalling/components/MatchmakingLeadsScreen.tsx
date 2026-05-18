import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    StatusBar,
    ActivityIndicator,
    Image,
    Alert,
    Clipboard,
    Linking,
    TextInput,
    Dimensions,
    Modal,
    Platform,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../../theme/colors';
import { useAppSelector } from '../../../store';
import { matchmakingTelecallingApi, IVR_CONFIG } from '../../../services/api';
import { savePendingFeedback } from '../../../utils/feedbackHelper';

const { width } = Dimensions.get('window');

const TABS = ['Today Leads', 'Social Media Leads'];

const STATUS_TABS = [
    { id: 'all', label: 'All' },
    { id: 'new', label: 'Fresh' },
    { id: 'connected', label: 'Connected' },
    { id: 'not_connected', label: 'Not Connected' },
    { id: 'not_interested', label: 'Not Interested' },
    { id: 'callback_later', label: 'Callback Later' },
    { id: 'agree_for_subscription', label: 'Agree Subscription' },
    { id: 'agree_for_subscription_today', label: 'Agree Today' },
    { id: 'pending', label: 'Pending' },
];

interface MatchmakingLeadsScreenProps {
    navigation: any;
    route: any;
}

const MatchmakingLeadsScreen = ({ navigation, route }: MatchmakingLeadsScreenProps) => {
    const { user } = useAppSelector((state: any) => state.auth);
    const { initialTab } = route.params || {};
    const [activeTab, setActiveTab] = useState(initialTab !== undefined ? initialTab : 0);
    const [leads, setLeads] = useState<any[]>([]);
    const [filteredLeads, setFilteredLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [loadingMore, setLoadingMore] = useState(false);
    const [nextCursor, setNextCursor] = useState<number | string | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [selectedSource, setSelectedSource] = useState<string | null>(null);
    const [dateFilter, setDateFilter] = useState<string>('all');
    const [totalLeadsCount, setTotalLeadsCount] = useState<number>(0);
    const [startRange, setStartRange] = useState<string | null>(null);
    const [endRange, setEndRange] = useState<string | null>(null);
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [showPendingSheet, setShowPendingSheet] = useState(false);
    const [pendingFeedbackData, setPendingFeedbackData] = useState<any>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});

    // Helper function to get status colors based on status value
    const getStatusColors = (status: string): { backgroundColor: string; textColor: string } => {
        const normalizedStatus = status.toLowerCase().trim();
        
        switch (normalizedStatus) {
            case 'new':
            case 'fresh':
                return { backgroundColor: '#FEF3C7', textColor: '#92400E' }; // Yellow
            case 'connected':
                return { backgroundColor: '#DCFCE7', textColor: '#16A34A' }; // Green
            case 'not connected':
            case 'not_connected':
                return { backgroundColor: '#FEE2E2', textColor: '#991B1B' }; // Red
            case 'not interested':
            case 'not_interested':
                return { backgroundColor: '#FEE2E2', textColor: '#991B1B' }; // Red
            case 'pending':
                return { backgroundColor: '#FFEDD5', textColor: '#9A3412' }; // Orange
            case 'agree for subscription':
            case 'agree_for_subscription':
                return { backgroundColor: '#D1FAE5', textColor: '#065F46' }; // Green variant
            case 'agree for subscription today':
            case 'agree_for_subscription_today':
                return { backgroundColor: '#A7F3D0', textColor: '#047857' }; // Bright green
            case 'callback later':
            case 'callback_later':
                return { backgroundColor: '#FED7AA', textColor: '#C2410C' }; // Orange variant
            default:
                return { backgroundColor: '#F3F4F6', textColor: '#6B7280' }; // Gray (fallback)
        }
    };

    // Helper function to check if a registration date is within the "fresh" time window
    // Fresh leads: Yesterday 6:01 PM to Today 6:00 PM
    const isFreshLead = (registrationDate: string): boolean => {
        try {
            const regDate = new Date(registrationDate);
            const now = new Date();
            
            // Calculate yesterday 6:01 PM
            const yesterday6PM = new Date(now);
            yesterday6PM.setDate(yesterday6PM.getDate() - 1);
            yesterday6PM.setHours(18, 1, 0, 0); // 6:01 PM
            
            // Calculate today 6:00 PM
            const today6PM = new Date(now);
            today6PM.setHours(18, 0, 0, 0); // 6:00 PM
            
            // Check if registration date is within the fresh window
            return regDate >= yesterday6PM && regDate <= today6PM;
        } catch (error) {
            console.error('Error checking fresh lead:', error);
            return false;
        }
    };

    // Sync activeTab with route params
    useEffect(() => {
        if (initialTab !== undefined) {
            setActiveTab(initialTab);
        }
    }, [initialTab]);

    const handleShowPendingFeedback = (data: any) => {
        console.log('handleShowPendingFeedback called with:', JSON.stringify(data, null, 2));

        // Check if there's pending feedback in various possible structures
        if (data?.data?.pending_feedback || data?.pending_feedback || data?.data?.last_call_data || data?.success === false) {
            setPendingFeedbackData(data);
            setShowPendingSheet(true);
        } else {
            // Only show alert if there's no pending feedback data
            Alert.alert('Error', data.message || 'Unable to initiate call');
        }
    };

    const handleClosePendingSheet = () => {
        setShowPendingSheet(false);
        setPendingFeedbackData(null);
    };

    // Reset filters on tab change
    useEffect(() => {
        setSelectedSource(null);
        setSearchQuery('');
        setDateFilter('all');
        setTotalLeadsCount(0);
        setStatusCounts({});
        setStartRange(null);
        setEndRange(null);
        setLeads([]);
    }, [activeTab]);

    // Search debouncing for Transporter tab
    useEffect(() => {
        if (activeTab === 0) {
            const timer = setTimeout(() => {
                setNextCursor(null);
                setHasMore(true);
                // Clear existing leads ONLY if it's the first search, otherwise keep them to avoid empty screen
                if (searchQuery.trim() !== '') {
                    setIsSearching(true);
                }
                fetchFreshLeads(undefined, searchQuery, dateFilter, !leads.length, selectedStatus);
            }, 600);
            return () => clearTimeout(timer);
        }
    }, [searchQuery, activeTab, dateFilter, selectedStatus]);

    // Handle source filter changes for Social Media tab
    useEffect(() => {
        if (activeTab === 1) {
            setNextCursor(null);
            setHasMore(true);
            fetchFreshLeads(undefined, undefined, undefined, false);
        }
    }, [selectedSource, activeTab]);

    useEffect(() => {
        // Redundant status filtering removed because API handles it
        // Local searching still needed for Tab 1 (Social Media) if not supported by API
        if (activeTab === 0) {
            setFilteredLeads(leads);
        } else {
            // For social media tab, filter locally by search query if needed
            let filtered = leads;
            if (searchQuery.trim() !== '') {
                const query = searchQuery.toLowerCase();
                filtered = filtered.filter(lead =>
                    String(lead.name || '').toLowerCase().includes(query) ||
                    String(lead.tmid || '').toLowerCase().includes(query) ||
                    String(lead.state || '').toLowerCase().includes(query) ||
                    String(lead.mobile || '').includes(query)
                );
            }
            setFilteredLeads(filtered);
        }
    }, [leads, searchQuery, activeTab]);

    const fetchFreshLeads = async (cursor?: number | string, search?: string, filter?: string, showFullLoader: boolean = true, status?: string) => {
        try {
            if (!cursor) {
                if (showFullLoader) {
                    setLoading(true);
                }
            } else {
                setLoadingMore(true);
            }

            let response;
            const currentSearch = search !== undefined ? search : searchQuery;
            const currentStatus = status !== undefined ? status : selectedStatus;

            // Use different API based on active tab
            if (activeTab === 0) {
                // Transporter Leads - use updated API with search and filter support
                const apiFilter = filter === 'weekly' ? 'week' : (filter === 'all' ? undefined : filter);
                response = await matchmakingTelecallingApi.leads.getFreshLeads(cursor as number, currentSearch, apiFilter, currentStatus !== 'all' ? currentStatus : undefined);
            } else {
                // Social Media & TollFree Leads - use existing API
                response = await matchmakingTelecallingApi.leads.getAssignedLeads(cursor as string, selectedSource || undefined, currentStatus !== 'all' ? currentStatus : undefined);
            }

            console.log('Leads Response:', JSON.stringify(response.data, null, 2));

            if (response.data?.status) {
                if (activeTab === 0 && !cursor) {
                    setTotalLeadsCount(response.data.total_leads || 0);
                    setStartRange(response.data.start_range || null);
                    setEndRange(response.data.end_range || null);
                }

                if (!cursor && response.data.status_counts) {
                    setStatusCounts(response.data.status_counts);
                } else if (!cursor && response.data.data?.status_counts) {
                    setStatusCounts(response.data.data.status_counts);
                }

                let newLeads;

                if (activeTab === 0) {
                    // Format transporter leads (existing format)
                    newLeads = response.data.data.map((lead: any) => {
                        const status = lead.status || 'New';
                        const colors = getStatusColors(status);
                        
                        return {
                            id: String(lead.id || ''),
                            name: lead.name || 'Unknown',
                            tmid: String(lead.unique_id || ''),
                            status: status,
                            statusColor: colors.backgroundColor,
                            statusTextColor: colors.textColor,
                            state: lead.state || 'N/A',
                            age: lead.dob ? calculateAge(lead.dob) : 'N/A',
                            exp: lead.year_of_establishment || 'N/A',
                            income: 'N/A',
                            estb: lead.year_of_establishment || 'N/A',
                            fleetSize: lead.fleet_size || 'N/A',
                            avgKm: formatAvgKm(lead.average_km),
                            lastCallTime: lead.last_call || 'Never',
                            feedback: lead.feedback || 'Fresh Lead',
                            registrationDate: lead.registration_date || 'N/A',
                            subscriptionDate: lead.subscription || 'N/A',
                            mobile: String(lead.mobile || ''),
                            images: lead.images,
                            role: lead.role,
                        };
                    });
                } else {
                    // Format social media/tollfree leads (new format)
                    newLeads = response.data.data.map((lead: any) => {
                        const status = lead.status || 'New';
                        const colors = getStatusColors(status);
                        
                        return {
                            id: '',
                            name: lead.name || 'Unknown',
                            tmid: lead.unique_id ? String(lead.unique_id) : 'N/A', // Only use unique_id if available, avoid falling back to numeric ID
                            status: status,
                            statusColor: colors.backgroundColor,
                            statusTextColor: colors.textColor,
                            state: 'N/A',
                            age: 'N/A',
                            exp: 'N/A',
                            income: 'N/A',
                            estb: 'N/A',
                            fleetSize: 'N/A',
                            avgKm: 'N/A',
                            lastCallTime: lead.chat_date_time || 'Never',
                            feedback: lead.remarks || `${lead.source} Lead`,
                            registrationDate: lead.created_at || 'N/A',
                            subscriptionDate: 'N/A',
                            mobile: String(lead.mobile || ''),
                            images: null,
                            role: lead.role || 'driver',
                            source: lead.source,
                        };
                    });
                }

                if (cursor) {
                    // Append to existing leads
                    setLeads(prev => [...prev, ...newLeads]);
                } else {
                    // Replace leads (refresh)
                    setLeads(newLeads);
                }

                // Update pagination info
                if (activeTab === 0) {
                    setNextCursor(response.data.pagination?.next_cursor || null);
                    setHasMore(response.data.pagination?.has_more || false);
                } else {
                    setNextCursor(response.data.next_cursor || null);
                    setHasMore(!!response.data.next_cursor);
                }
            }
        } catch (error) {
            console.error('Error fetching leads:', error);
            Alert.alert('Error', 'Failed to fetch leads');
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
            setIsSearching(false);
        }
    };

    const calculateAge = (dob: string): string => {
        try {
            const birthDate = new Date(dob);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            return String(age);
        } catch {
            return 'N/A';
        }
    };

    const formatAvgKm = (avgKm: string | null): string => {
        if (!avgKm) return 'N/A';
        const kmMap: Record<string, string> = {
            'less_1000': '<1000',
            '1000_3000': '1-3K',
            '3000_5000': '3-5K',
            '5000_10000': '5-10K',
            '10000_plus': '10K+',
        };
        return kmMap[avgKm] || avgKm;
    };

    const PRIMARY_SOURCES = ['TollFree', 'Facebook', 'Instagram', 'WhatsApp', 'OBD'];

    const handleRefresh = () => {
        setRefreshing(true);
        setNextCursor(null);
        setHasMore(true);
        fetchFreshLeads(undefined, searchQuery, activeTab === 0 ? dateFilter : undefined, false, selectedStatus);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && nextCursor) {
            fetchFreshLeads(nextCursor, searchQuery, activeTab === 0 ? dateFilter : undefined, false, selectedStatus);
        }
    };

    const renderLeadCard = ({ item }: { item: any }) => (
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
                            <FontAwesome6
                                name={item.role === 'transporter' ? 'truck-fast' : 'user'}
                                size={20}
                                color="#94A3B8"
                                iconStyle="solid"
                            />
                        )}
                    </View>
                    <View style={styles.leadInfo}>
                        <Text style={styles.leadName}>{item.name}</Text>
                        <View style={styles.leadIdRow}>
                            <Text style={styles.leadId}>{item.tmid}</Text>
                            <TouchableOpacity
                                onPress={() => {
                                    Clipboard.setString(item.tmid);
                                    Alert.alert('Copied', `TMID ${item.tmid} copied to clipboard`);
                                }}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <FontAwesome6 name="copy" size={12} color="#94A3B8" iconStyle="solid" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: item.statusColor }]}>
                    <Text style={[styles.statusBadgeText, { color: item.statusTextColor }]}>{item.status}</Text>
                </View>
            </View>

            <View style={styles.leadStatsGrid}>
                <View style={styles.statGridItem}>
                    <Text style={styles.gridLabel}>STATE</Text>
                    <Text style={styles.gridValue}>{item.state}</Text>
                </View>
                {item.role === 'transporter' ? (
                    <>
                        <View style={styles.statGridItem}>
                            <Text style={styles.gridLabel}>ESTB</Text>
                            <Text style={styles.gridValue}>{item.estb}</Text>
                        </View>
                        <View style={styles.statGridItem}>
                            <Text style={styles.gridLabel}>FLEET</Text>
                            <Text style={styles.gridValue}>{item.fleetSize}</Text>
                        </View>
                        <View style={styles.statGridItem}>
                            <Text style={styles.gridLabel}>AVG KM</Text>
                            <Text style={styles.gridValue}>{item.avgKm}</Text>
                        </View>
                    </>
                ) : (
                    <>
                        <View style={styles.statGridItem}>
                            <Text style={styles.gridLabel}>AGE</Text>
                            <Text style={styles.gridValue}>{item.age}</Text>
                        </View>
                        <View style={styles.statGridItem}>
                            <Text style={styles.gridLabel}>EXP</Text>
                            <Text style={styles.gridValue}>{item.exp}</Text>
                        </View>
                        <View style={styles.statGridItem}>
                            <Text style={styles.gridLabel}>INCOME</Text>
                            <Text style={styles.gridValue}>{item.income}</Text>
                        </View>
                    </>
                )}
            </View>

            <View style={styles.leadMetaContainer}>
                <View style={styles.metaLeft}>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={12} color="#3B82F6" iconStyle="solid" />
                        <Text style={styles.metaText}>Last Call: <Text style={styles.metaBold}>{item.lastCallTime}</Text></Text>
                    </View>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={12} color="#10B981" iconStyle="solid" />
                        <Text style={styles.metaText}>Source: <Text style={styles.metaBold}>{item.feedback}</Text></Text>
                    </View>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={12} color={Colors.secondary} iconStyle="solid" />
                        <Text style={styles.metaText}>Registration: <Text style={styles.metaBold}>{item.registrationDate}</Text></Text>
                    </View>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={12} color="#10B981" iconStyle="solid" />
                        <Text style={styles.metaText}>Subscription: <Text style={styles.metaBold}>{item.subscriptionDate}</Text></Text>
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
                            } else if (activeTab === 1) {
                                // Social Media Lead - use new profile screen
                                navigation.navigate('SocialLeadProfile', { item });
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
                            const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);
                            // Use source for social media leads, otherwise use role-based process
                            const process = item.source || (item.role === 'driver' ? 'Driver Onboarding' : 'Transporter Onboarding');

                            const reqBody = {
                                user_id: String(item.id),
                                user_name: item.name,
                                user_mobile: phoneNumber,
                                user_tm_id: item.tmid === 'N/A' ? '' : item.tmid,
                                assigned_to: String(user?.id || ''),
                                assigned_name: user?.name,
                                assigned_number: user?.mobile,
                                did_number: didNumber,
                                process: process,
                                call_type: 'manual'
                            };

                            console.log('[Manual Call] Request Body:', JSON.stringify(reqBody, null, 2));
                            const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);
                            console.log('[Manual Call] Response:', JSON.stringify(response.data, null, 2));

                            if (response.data?.success === false || response.success === false) {
                                handleShowPendingFeedback(response.data || response);
                                return;
                            }

                            const callHistoryId = response.data?.call_log_id || response.data?.id || response.data?.data?.id;

                            await savePendingFeedback({
                                leadData: item,
                                callType: 'manual',
                                timestamp: Date.now(),
                                callHistoryId: callHistoryId
                            });

                            Linking.openURL(`tel:${phoneNumber}`);
                            navigation.navigate('CallFeedback', {
                                leadData: item,
                                callType: 'manual',
                                callLogId: String(callHistoryId),
                                callHistoryId: String(callHistoryId),
                                returnRoute: 'MatchmakingLeads'
                            });
                        } catch (error: any) {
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
                            const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);
                            const phoneNumber = item.mobile;
                            // Use source for social media leads, otherwise use role-based process
                            const process = item.source || (item.role === 'driver' ? 'Driver Onboarding' : 'Transporter Onboarding');
                            console.log('item', item);
                            const reqBody = {
                                user_id: String(item.id),
                                user_name: item.name,
                                user_mobile: phoneNumber,
                                user_tm_id: item.tmid === 'N/A' ? '' : item.tmid,
                                assigned_to: String(user?.id || ''),
                                assigned_name: user?.name,
                                assigned_number: user?.mobile,
                                did_number: didNumber,
                                process: process,
                                call_type: 'ivr'
                            };

                            console.log('[IVR Call] Request Body:', JSON.stringify(reqBody, null, 2));
                            const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);
                            console.log('[IVR Call] Response:', JSON.stringify(response.data, null, 2));

                            if (response.data?.success === false || response.success === false) {
                                handleShowPendingFeedback(response.data || response);
                                return;
                            }

                            if (response.success || response.data?.success) {
                                const callLogId = response.data?.call_log_id || response.data?.id;
                                const phoneToCall = response.data?.phone;

                                await savePendingFeedback({
                                    leadData: {
                                        id: item.id,
                                        name: item.name,
                                        mobile: item.mobile,
                                        role: item.role,
                                        tmid: item.tmid,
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
                                            name: item.name,
                                            mobile: item.mobile,
                                            role: item.role,
                                            tmid: item.tmid,
                                        },
                                        callType: 'ivr',
                                        callLogId: String(callLogId),
                                        isSocialMedia: true,
                                        returnRoute: 'MatchmakingLeads'
                                    });
                                }, 800);
                            } else {
                                Alert.alert('Error', response.data?.message || response.message || 'Failed to initiate IVR call');
                            }
                        } catch (error) {
                            console.error('Error initiating IVR call:', error);
                            Alert.alert('Error', 'An error occurred while initiating IVR call');
                        }
                    }}
                >
                    <FontAwesome6 name="headset" size={16} color="#3B82F6" iconStyle="solid" />
                    <Text style={styles.ivrCallBtnText}>IVR Call</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={24} color="#0F172A" />
                    </TouchableOpacity>
                    <View style={styles.headerTextContainer}>
                        <Text style={styles.headerTitle}>Fresh Leads</Text>
                        <Text style={styles.headerSubtitle}>NEW MATCHMAKING LEADS</Text>
                    </View>
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Loading fresh leads...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color="#0F172A" />
                </TouchableOpacity>
                <View style={styles.headerTextContainer}>
                    <Text style={styles.headerTitle}>Fresh Leads</Text>
                    <Text style={styles.headerSubtitle}>NEW MATCHMAKING LEADS</Text>
                </View>
                <TouchableOpacity
                    style={styles.headerFilterBtn}
                    onPress={() => setShowFilterModal(true)}
                    activeOpacity={0.7}
                >
                    <Ionicons name="filter" size={24} color="#0F172A" />
                    {(leads.length > 0 || totalLeadsCount > 0) && (
                        <View style={styles.countBadge}>
                            <Text style={styles.countBadgeText}>{activeTab === 0 ? totalLeadsCount : leads.length}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* Tab Pill */}
            <View style={styles.tabContainer}>
                <View style={styles.tabPill}>
                    {TABS.map((t, i) => (
                        <TouchableOpacity
                            key={i}
                            style={[styles.tabBtn, activeTab === i && styles.tabBtnActive]}
                            onPress={() => setActiveTab(i)}
                        >
                            <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>{t}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color="#94A3B8" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search by name, TMID, state, or mobile..."
                        placeholderTextColor="#94A3B8"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery !== '' && (
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            {isSearching && <ActivityIndicator size="small" color={Colors.primary} style={{ marginRight: 8 }} />}
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Ionicons name="close-circle" size={20} color="#94A3B8" />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>

            {/* Status Tabs (Chips) */}
            <View style={styles.statusTabsContainer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.statusTabsScrollContent}
                >
                    {STATUS_TABS.map((tab) => (
                        <TouchableOpacity
                            key={tab.id}
                            style={[
                                styles.tabChip,
                                selectedStatus === tab.id && styles.tabChipActive
                            ]}
                            onPress={() => setSelectedStatus(tab.id)}
                        >
                            <Text
                                style={[
                                    styles.tabChipText,
                                    selectedStatus === tab.id && styles.tabChipTextActive
                                ]}
                            >
                                {tab.label} {tab.id === 'all' ? (totalLeadsCount > 0 || activeTab === 0 ? `(${totalLeadsCount})` : '') : (statusCounts[tab.id] !== undefined ? `(${statusCounts[tab.id]})` : '')}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Range and Count Summary (Only for Fresh Leads tab) */}
            {activeTab === 0 && (startRange || endRange) && (
                <View style={styles.rangeSummaryContainer}>
                    <View style={styles.rangeInfo}>
                        <Ionicons name="calendar-outline" size={14} color="#64748B" />
                        <Text style={styles.rangeText}>
                            {startRange ? startRange.split(' ')[0] : ''} to {endRange ? endRange.split(' ')[0] : ''}
                        </Text>
                    </View>
                    <View style={styles.totalBadge}>
                        <Text style={styles.totalBadgeText}>{totalLeadsCount} Total</Text>
                    </View>
                </View>
            )}

            {/* Source Filter Button - Only show for Social Media & TollFree Leads tab */}
            {/* {activeTab === 1 && (
                <View style={styles.filterButtonContainer}>
                    <TouchableOpacity
                        style={styles.filterOpenBtn}
                        onPress={() => setShowFilterModal(true)}
                    >
                        <FontAwesome6 name="filter" size={16} color="#FFFFFF" iconStyle="solid" />
                        <Text style={styles.filterOpenBtnText}>Filters</Text>
                        {selectedSource && (
                            <View style={styles.filterBadge}>
                                <Text style={styles.filterBadgeText}>1</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            )} */}

            {/* Filter Modal */}
            <Modal
                visible={showFilterModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowFilterModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.filterModal}>
                        {/* Modal Header */}
                        <View style={styles.modalHeader}>
                            <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                                <Ionicons name="chevron-back" size={24} color="#0F172A" />
                            </TouchableOpacity>
                            <Text style={styles.modalTitle}>Filters</Text>
                            <TouchableOpacity onPress={() => setSelectedSource(null)}>
                                <Text style={styles.clearAllBtn}>Clear all</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Filter Content */}
                        <View style={styles.filterContent}>
                            {activeTab === 0 ? (
                                <>
                                    <Text style={styles.filterSectionTitle}>Date Range</Text>
                                    <View style={styles.filterOptionsGrid}>
                                        {['all', 'today', 'yesterday', 'weekly'].map((filter) => (
                                            <TouchableOpacity
                                                key={filter}
                                                style={[
                                                    styles.filterOption,
                                                    dateFilter === filter && styles.filterOptionActive
                                                ]}
                                                onPress={() => setDateFilter(filter)}
                                            >
                                                <Text style={[
                                                    styles.filterOptionText,
                                                    dateFilter === filter && styles.filterOptionTextActive
                                                ]}>
                                                    {filter === 'all' ? 'All Leads' : (filter === 'weekly' ? 'Weekly' : filter.charAt(0).toUpperCase() + filter.slice(1))}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </>
                            ) : (
                                <>
                                    <Text style={styles.filterSectionTitle}>Source</Text>
                                    <View style={styles.filterOptionsGrid}>
                                        <TouchableOpacity
                                            style={[
                                                styles.filterOption,
                                                selectedSource === null && styles.filterOptionActive
                                            ]}
                                            onPress={() => setSelectedSource(null)}
                                        >
                                            <Text style={[
                                                styles.filterOptionText,
                                                selectedSource === null && styles.filterOptionTextActive
                                            ]}>ALL</Text>
                                        </TouchableOpacity>
                                        {PRIMARY_SOURCES.map((source) => (
                                            <TouchableOpacity
                                                key={source}
                                                style={[
                                                    styles.filterOption,
                                                    selectedSource === source && styles.filterOptionActive
                                                ]}
                                                onPress={() => setSelectedSource(source)}
                                            >
                                                <Text style={[
                                                    styles.filterOptionText,
                                                    selectedSource === source && styles.filterOptionTextActive
                                                ]}>{source}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>

                                    {/* Others Section */}
                                    <Text style={styles.filterSubSectionTitle}>Others</Text>
                                    <View style={styles.filterOptionsGrid}>
                                        <TouchableOpacity
                                            style={[
                                                styles.filterOption,
                                                selectedSource === 'others' && styles.filterOptionActive
                                            ]}
                                            onPress={() => setSelectedSource('others')}
                                        >
                                            <Text style={[
                                                styles.filterOptionText,
                                                selectedSource === 'others' && styles.filterOptionTextActive
                                            ]}>All Others</Text>
                                        </TouchableOpacity>
                                    </View>
                                </>
                            )}
                        </View>

                        {/* Apply Button */}
                        <View style={styles.filterFooter}>
                            <TouchableOpacity
                                style={styles.applyFilterBtn}
                                onPress={() => setShowFilterModal(false)}
                            >
                                <Text style={styles.applyFilterBtnText}>Apply Filters</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <FlatList
                data={filteredLeads}
                renderItem={renderLeadCard}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                    loadingMore ? (
                        <View style={styles.loadingMoreContainer}>
                            <ActivityIndicator size="small" color={Colors.primary} />
                            <Text style={styles.loadingMoreText}>Loading more leads...</Text>
                        </View>
                    ) : !hasMore && filteredLeads.length > 0 ? (
                        <View style={styles.endMessageContainer}>
                            <Text style={styles.endMessageText}>No more leads to load</Text>
                        </View>
                    ) : null
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <FontAwesome6 name="inbox" size={48} color="#CBD5E1" iconStyle="solid" />
                        <Text style={styles.emptyText}>
                            {searchQuery ? 'No leads found' : 'No fresh leads available'}
                        </Text>
                        <Text style={styles.emptySubtext}>
                            {searchQuery ? 'Try a different search term' : 'Check back later for new leads'}
                        </Text>
                    </View>
                }
            />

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
                            <Ionicons name="warning" size={24} color="#F59E0B" />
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

                        <TouchableOpacity
                            style={styles.submitNowBtn}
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

                                    const lastCallProcess = pendingFeedbackData.data.last_call_data?.[0]?.process?.toLowerCase() || '';
                                    const isIvrCallResumed = lastCallProcess.includes('ivr') || lastCallProcess.includes('con call');

                                    navigation.navigate('CallFeedback', {
                                        leadData,
                                        callType: isIvrCallResumed ? 'ivr' : 'manual',
                                        callHistoryId,
                                        isIvrCall: isIvrCallResumed,
                                        returnRoute: 'MatchmakingLeads'
                                    });
                                }
                            }}
                        >
                            <Ionicons name="chatbubble-ellipses" size={18} color="#FFFFFF" />
                            <Text style={styles.submitNowText}>Submit Feedback Now</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelPendingBtn}
                            onPress={() => setShowPendingSheet(false)}
                        >
                            <Text style={styles.cancelPendingText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Add Lead Floating Action Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('AddLead')}
                activeOpacity={0.8}
            >
                <View style={styles.fabInner}>
                    <Ionicons name="add" size={30} color="#FFFFFF" />
                </View>
            </TouchableOpacity>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        width: 56,
        height: 56,
        bottom: 110,
        right: 20,
        borderRadius: 28,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
    fabInner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    backButton: {
        marginRight: 12,
    },
    headerTextContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0F172A',
    },
    headerSubtitle: {
        fontSize: 11,
        fontWeight: '700',
        color: '#10B981',
        letterSpacing: 1,
        marginTop: 2,
    },
    headerFilterBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        position: 'relative',
    },
    countBadge: {
        position: 'absolute',
        top: -6,
        right: -6,
        backgroundColor: '#EF4444',
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
        borderWidth: 2,
        borderColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.5,
        elevation: 3,
    },
    countBadgeText: {
        fontSize: 10,
        fontWeight: '900',
        color: '#FFFFFF',
    },
    tabContainer: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    tabPill: {
        flexDirection: 'row',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        padding: 4,
    },
    tabBtn: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
    },
    tabBtnActive: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    tabText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748B',
    },
    tabTextActive: {
        color: '#0F172A',
    },
    searchContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
    },
    rangeSummaryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    rangeInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    rangeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748B',
    },
    totalBadge: {
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    totalBadgeText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3B82F6',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: '#0F172A',
        marginLeft: 8,
    },
    statusTabsContainer: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 12,
        paddingHorizontal: 0,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    statusTabsScrollContent: {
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
    filterButtonContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    filterOpenBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#3B82F6',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        gap: 8,
        position: 'relative',
    },
    filterOpenBtnText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
    filterBadge: {
        position: 'absolute',
        top: -8,
        right: -8,
        backgroundColor: '#3B82F6',
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    filterBadgeText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '700',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    filterModal: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '90%',
        paddingBottom: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
    },
    clearAllBtn: {
        fontSize: 14,
        fontWeight: '700',
        color: 'rgba(0, 0, 0, 0.5)',
    },
    filterContent: {
        paddingHorizontal: 16,
        paddingVertical: 20,
        maxHeight: '70%',
    },
    filterSectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 12,
    },
    filterSubSectionTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: '#64748B',
        marginTop: 16,
        marginBottom: 12,
    },
    filterOptionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    filterOption: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
    },
    filterOptionActive: {
        backgroundColor: '#3B82F6',
        borderColor: '#3B82F6',
    },
    filterOptionText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748B',
    },
    filterOptionTextActive: {
        color: '#FFFFFF',
    },
    filterFooter: {
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    applyFilterBtn: {
        backgroundColor: '#3B82F6',
        paddingVertical: 14,
        borderRadius: 20,
        alignItems: 'center',
    },
    applyFilterBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    listContent: {
        padding: 16,
    },
    leadCard: {
        backgroundColor: '#FFFFFF',
        marginBottom: 16,
        borderRadius: 24,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 2,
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
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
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
        gap: 6,
    },
    leadId: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
    },
    statusBadgeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    leadStatsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#F1F5F9',
        marginBottom: 12,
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
    leadMetaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 12,
    },
    metaLeft: {
        flex: 1,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    dot: {
        marginRight: 8,
    },
    metaText: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '500',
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
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileBtn: {
        backgroundColor: '#EFF6FF',
        borderColor: '#DBEAFE',
    },
    leadActions: {
        flexDirection: 'row',
        gap: 10,
    },
    manualCallBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.primary,
        paddingVertical: 12,
        borderRadius: 14,
        gap: 8,
    },
    manualCallBtnText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
    ivrCallBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EFF6FF',
        paddingVertical: 12,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#DBEAFE',
        gap: 8,
    },
    ivrCallBtnText: {
        color: '#3B82F6',
        fontSize: 14,
        fontWeight: '700',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#64748B',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 13,
        color: '#94A3B8',
        marginTop: 4,
    },
    loadingMoreContainer: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    loadingMoreText: {
        marginTop: 8,
        fontSize: 13,
        color: '#64748B',
        fontWeight: '600',
    },
    endMessageContainer: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    endMessageText: {
        fontSize: 13,
        color: '#94A3B8',
        fontWeight: '600',
    },
    // Pending Feedback Styles
    pendingSheetOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    pendingSheetContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    handleBar: {
        width: 40,
        height: 5,
        backgroundColor: '#E2E8F0',
        borderRadius: 3,
        alignSelf: 'center',
        marginBottom: 24,
    },
    pendingSheetHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    pendingSheetTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0F172A',
    },
    pendingMessage: {
        fontSize: 15,
        color: '#64748B',
        lineHeight: 22,
        marginBottom: 24,
    },
    userInfoCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    roleText: {
        color: '#3B82F6',
    },
    userInfoLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 0.5,
        marginBottom: 12,
        textTransform: 'uppercase',
    },
    userInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    userInfoKey: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
    },
    userInfoValue: {
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '700',
    },
    submitNowBtn: {
        backgroundColor: '#3B82F6',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 20,
        gap: 10,
        marginBottom: 12,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    submitNowText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    cancelPendingBtn: {
        paddingVertical: 12,
        alignItems: 'center',
    },
    cancelPendingText: {
        color: '#94A3B8',
        fontSize: 14,
        fontWeight: '600',
    },
});

export default MatchmakingLeadsScreen;
