import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useIsFocused } from '@react-navigation/native';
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
    InteractionManager,
    Clipboard,
    ScrollView,
    Dimensions,
    Animated,
    LayoutAnimation,
    UIManager,
    Platform,
} from 'react-native';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchDashboard } from '../../store/actions/dashboardActions';
import { fetchLeads, fetchMoreLeads, refreshLeads } from '../../store/actions/leadsActions';
import { resetLeads, setActiveTab, setSearchQuery } from '../../store/slices/leadsSlice';
import { getUserPhotoUrl } from '../../utils/imageHelper';
import { formatLeadForDisplay, formatDate } from '../../utils/leadHelper';
import { LeadCardSkeleton } from '../../components/skeletons';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { api, welcomeTelecallingApi, matchmakingTelecallingApi, IVR_CONFIG } from '../../services/api';



const { width } = Dimensions.get('window');

const LeadCard = React.memo(({ item, navigation, currentUser, onShowPendingFeedback }: { item: any, navigation: any, currentUser: any, onShowPendingFeedback: (data: any) => void }) => (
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
                            <FontAwesome6 name="copy" size={12} color="#94A3B8" />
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
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color="#3B82F6" />
                    <Text style={styles.metaText}>Last Call: <Text style={styles.metaBold}>{item.lastCallTime}</Text></Text>
                </View>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color={item.id === '1' ? '#F59E0B' : '#10B981'} />
                    <Text style={styles.metaText}>Feedback: <Text style={styles.metaBold}>{item.feedback}</Text></Text>
                </View>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color={Colors.secondary} />
                    <Text style={styles.metaText}>Registration: <Text style={styles.metaBold}>{item.registrationDate}</Text></Text>
                </View>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={12} color="#10B981" />
                    <Text style={styles.metaText}>Subscription: <Text style={styles.metaBold}>{item.subscriptionDate}</Text></Text>
                </View>
                {item.isSurvey && (
                    <View style={[styles.metaRow, { alignItems: 'flex-start' }]}>
                        <FontAwesome6 style={[styles.dot, { marginTop: 4 }]} name="circle" size={12} color="#6366F1" />
                        <View>
                            <Text style={styles.metaText}>Survey: <Text style={styles.metaBold}>{item.survey_title}</Text></Text>
                            {item.survey_submitted_at && (
                                <Text style={[styles.metaText, { marginLeft: 0, marginTop: 2, fontSize: 9, color: '#94A3B8' }]}>Submitted: {item.survey_submitted_at}</Text>
                            )}
                        </View>
                    </View>
                )}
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
                    if (phoneNumber) {
                        try {
                            const process = item.isSurvey ? 'Greenline Survey Follow-Up' : (item.role === 'driver' ? 'Driver Onboarding' : 'Transporter Onboarding');
                            const didNumber = IVR_CONFIG.getDidNumber(currentUser?.emp_for);
                            const response = await api.leads.initiateIvrCall({
                                user_id: String(item.id),
                                user_name: item.name,
                                user_mobile: phoneNumber,
                                user_tm_id: item.tmid,
                                assigned_to: String(currentUser?.id || ''),
                                assigned_name: currentUser?.name,
                                assigned_number: currentUser?.mobile,
                                did_number: didNumber,
                                process: process,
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
                                callHistoryId: callHistoryId
                            });
                            Linking.openURL(`tel:${phoneNumber}`);
                            navigation.navigate('CallFeedback', { leadData: item, callType: 'manual', callHistoryId });
                        } catch (error) {
                            console.error('Error initiating manual call:', error);
                            Alert.alert('Error', 'Failed to initiate call. Please try again.');
                        }
                    } else {
                        Alert.alert('Error', 'Phone number not available for this lead.');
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
                        const process = item.isSurvey ? 'Greenline Follow-Up' : (item.role === 'driver' ? 'Driver Onboarding' : 'Transporter Onboarding');

                        const reqBody = {
                            "user_id": String(item.id),
                            "user_name": item.name,
                            "user_mobile": item.mobile || item.phone,
                            "user_tm_id": item.tmid,
                            "assigned_to": String(currentUser?.id || ''),
                            "assigned_name": currentUser?.name,
                            "assigned_number": currentUser?.mobile,
                            "did_number": didNumber,
                            "process": process,
                            "call_type": 'ivr'
                        };

                        const response = await api.leads.initiateIvrCall(reqBody);
                        console.log('IVR Call Response:', response);

                        if (response.data?.success === false) {
                            // Show pending feedback modal
                            onShowPendingFeedback?.(response.data);
                            return;
                        }

                        if (response.success || response.data?.success) {
                            const callLogId = response.data?.call_log_id || response.data?.id;
                            const phoneToCall = response.data?.phone;

                            console.log('IVR Call Log ID:', callLogId);
                            console.log('Phone to dial:', phoneToCall);

                            await savePendingFeedback({
                                leadData: item,
                                callType: 'ivr',
                                timestamp: Date.now(),
                                callLogId: String(callLogId)
                            });

                            if (phoneToCall) {
                                // Remove any non-numeric characters except + for the dialer
                                const dialerNumber = String(phoneToCall).replace(/[^\d+]/g, '');
                                const telUrl = `tel:${dialerNumber}`;

                                console.log('Attempting to open dialer with URL:', telUrl);

                                try {
                                    // Make sure we await the dialer opening
                                    Linking.openURL(telUrl);
                                    console.log('Dialer opened successfully');
                                } catch (err) {
                                    console.error('Failed to open dialer:', err);
                                    Alert.alert('Dialer Error', `Could not open dialer pad for number: ${dialerNumber}`);
                                }
                            } else {
                                console.error('IVR API Success but no phone number provided in response.data.phone');
                                Alert.alert('Error', 'Call log recorded, but no phone number was returned to dial.');
                            }

                            // Small delay before navigation to allow dialer to trigger
                            setTimeout(() => {
                                navigation.navigate('CallFeedback', {
                                    leadData: item,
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
                }}
            >
                <FontAwesome6 name="headset" size={16} color="#3B82F6" iconStyle="solid" />
                <Text style={styles.ivrCallBtnText}>IVR Call</Text>
            </TouchableOpacity>
        </View>
    </View>
));

// Each tab screen — only renders the lead list. No outer ScrollView nesting.
const LeadsTabList = React.memo(({ status, navigation, searchQuery: parentSearchQuery, currentUser, onShowPendingFeedback, headerComponent }: { status: string | null, navigation: any, searchQuery: string, currentUser: any, onShowPendingFeedback: (data: any) => void, headerComponent?: React.ReactNode }) => {
    const dispatch = useAppDispatch();
    const { leads, loading, loadingMore, hasMore } = useAppSelector(state => state.leads);

    const [showFilterModal, setShowFilterModal] = useState(false);
    const [startDate, setStartDate] = useState('14-09-2024');
    const [endDate, setEndDate] = useState('31-09-2024');
    const [minSalary, setMinSalary] = useState('10');
    const [maxSalary, setMaxSalary] = useState('100');

    // API expects: 'all', 'new', 'pending', 'connected', 'not_interested'
    const getFilterValue = (tabStatus: string | null): string => {
        if (!tabStatus || tabStatus === 'All') return 'All';

        const statusMap: Record<string, string> = {
            'New': 'new',                           // New leads with no call history
            'Pending': 'pending',                   // Leads with pending status
            'Connected': 'connected',               // Leads with connected call status
            'NotConnected': 'not_interested',         // Leads marked as not connected
            'Callbacklater': 'callback_later',       // Callback later
            'Agree-Subscription': 'agree_for_subscription', // Agree subscription
        };

        return statusMap[tabStatus] || tabStatus;
    };

    const isFocused = useIsFocused();

    const lastFetchParams = React.useRef({ status: '', search: '' });

    const [surveyLeads, setSurveyLeads] = useState<any[]>([]);
    const [surveyLoading, setSurveyLoading] = useState(false);
    const [surveyNextCursor, setSurveyNextCursor] = useState<number | undefined>(undefined);
    const [surveyHasMore, setSurveyHasMore] = useState(false);

    // Optimized: Fetch leads when tab changes or search query updates
    // Removing isFocused from dependency to prevent re-fetching when returning to screen
    useEffect(() => {
        if (status === 'GreenlineSurvey') {
            fetchSurveyLeads();
            return;
        }

        const filterValue = getFilterValue(status);
        const searchQueryValue = parentSearchQuery || '';

        // Check if filter or search actually changed
        const hasChanged = lastFetchParams.current.status !== filterValue ||
            lastFetchParams.current.search !== searchQueryValue;

        // Use a short debounce for search but immediate fetch for tab switching
        const delay = parentSearchQuery ? 400 : 0;

        const timer = setTimeout(() => {
            const interactionTask = InteractionManager.runAfterInteractions(() => {
                console.log(`[Fetch Leads] Tab: "${status}" → Filter: "${filterValue}" (Changed: ${hasChanged})`);

                if (hasChanged) {
                    // Only reset if filter/search changed to avoid showing skeleton on every mount
                    dispatch(resetLeads());
                    lastFetchParams.current = { status: filterValue, search: searchQueryValue };
                }

                dispatch(fetchLeads({
                    filter: filterValue,
                    search: parentSearchQuery || undefined
                }));
            });
            return () => interactionTask.cancel();
        }, delay);

        return () => clearTimeout(timer);
    }, [dispatch, status, parentSearchQuery]);

    const fetchSurveyLeads = async (isInitial = true) => {
        if (isInitial) {
            setSurveyLoading(true);
        }
        try {
            const params: any = {};
            if (!isInitial && surveyNextCursor) params.cursor = surveyNextCursor;
            if (parentSearchQuery) params.search = parentSearchQuery;

            const response = await matchmakingTelecallingApi.surveys.getGreenline(params);
            if (response.success && response.data) {
                const responseData = response.data.data || response.data || [];
                const surveys = Array.isArray(responseData) ? responseData : responseData.data || [];
                const pagination = response.data.pagination || responseData.pagination || null;

                const mappedSurveys = surveys.map((s: any) => ({
                    ...s,
                    id: String(s.id),
                    name: s.name,
                    role: s.role || 'driver',
                    tmid: s.unique_id,
                    state: s.state || 'N/A',
                    age: s.age ? (new Date().getFullYear() - Number(s.age.split('-')[0])) + ' Yrs' : 'N/A',
                    exp: s.experience || 'N/A',
                    income: s.income || 'N/A',
                    lastCall: s.last_call || 'Never',
                    lastCallTime: s.last_call_time || 'Never',
                    feedback: s.feedback || 'New Lead',
                    status: s.status || 'Pending',
                    statusColor: '#FFEDD5',
                    statusTextColor: '#9A3412',
                    registrationDate: s.registration_date || 'N/A',
                    subscriptionDate: s.subscription || 'N/A',
                    isSurvey: true,
                    survey_title: s.survey_title,
                    survey_submitted_at: s.survey_submitted_at
                }));

                if (isInitial) {
                    setSurveyLeads(mappedSurveys);
                } else {
                    setSurveyLeads(prev => [...prev, ...mappedSurveys]);
                }

                if (pagination) {
                    setSurveyNextCursor(pagination.next_cursor);
                    setSurveyHasMore(pagination.has_more);
                } else {
                    setSurveyHasMore(false);
                }
            }
        } catch (error) {
            console.error('Error fetching survey leads:', error);
        } finally {
            setSurveyLoading(false);
        }
    };

    // Format leads for display
    const formattedLeads = useMemo(() => {
        if (status === 'GreenlineSurvey') return surveyLeads;
        return leads.map(formatLeadForDisplay);
    }, [leads, surveyLeads, status]);

    // Handle infinite scroll - load more when reaching end
    const handleLoadMore = () => {
        if (status === 'GreenlineSurvey') {
            if (!surveyLoading && surveyHasMore && surveyNextCursor) {
                fetchSurveyLeads(false);
            }
            return;
        }
        if (!loadingMore && hasMore && !loading) {
            console.log('Loading more leads... Current count:', leads.length);
            const filterValue = getFilterValue(status);
            dispatch(fetchMoreLeads({
                filter: filterValue,
                search: parentSearchQuery || undefined
            }));
        }
    };

    // Handle pull to refresh
    const handleRefresh = () => {
        if (status === 'GreenlineSurvey') {
            fetchSurveyLeads(true);
            return;
        }
        console.log('Refreshing leads...');
        const filterValue = getFilterValue(status);
        dispatch(refreshLeads({
            filter: filterValue,
            search: parentSearchQuery || undefined
        }));
    };

    const handleReset = () => {
        setStartDate('14-09-2024');
        setEndDate('31-09-2024');
        setMinSalary('10');
        setMaxSalary('100');
    };

    const handleClearAll = () => {
        setStartDate('');
        setEndDate('');
        setMinSalary('');
        setMaxSalary('');
        // TODO: Uncomment when leads API is ready
        // dispatch(clearFilters());
    };

    const handleApplyFilters = () => {
        // TODO: Implement filter logic with static data or uncomment when API is ready
        // dispatch(setFilters({
        //     startDate,
        //     endDate,
        //     minSalary,
        //     maxSalary,
        // }));
        // dispatch(applyFilters());
        setShowFilterModal(false);
    };

    // TODO: Uncomment when leads API is ready
    // Show loading indicator
    // if (loading && tabFilteredLeads.length === 0) {
    //     return (
    //         <View style={styles.centerContainer}>
    //             <ActivityIndicator size="large" color={Colors.primary} />
    //             <Text style={styles.loadingText}>Loading leads...</Text>
    //         </View>
    //     );
    // }

    // Show error message
    // if (error && tabFilteredLeads.length === 0) {
    //     return (
    //         <View style={styles.centerContainer}>
    //             <FontAwesome6 name="circle-exclamation" iconStyle="solid" size={48} color="#EF4444" />
    //             <Text style={styles.errorText}>{error}</Text>
    //             <TouchableOpacity 
    //                 style={styles.retryBtn}
    //                 onPress={() => dispatch(fetchLeads())}
    //             >
    //                 <Text style={styles.retryBtnText}>Retry</Text>
    //             </TouchableOpacity>
    //         </View>
    //     );
    // }


    return (
        <>
            {(loading || surveyLoading) && formattedLeads.length === 0 ? (
                // Show skeleton on initial load
                <View style={styles.tabFlatListContent}>
                    <View style={styles.listHeaderTab}>
                        <Text style={styles.listTitle}>
                            {status === 'GreenlineSurvey' ? 'GREENLINE SURVEY LEADS' : (status ? `${status} LEADS` : 'ALL LEADS')}
                        </Text>
                        <TouchableOpacity onPress={() => setShowFilterModal(true)}>
                            <FontAwesome6 name="sliders" size={18} color="#94A3B8" iconStyle="solid" />
                        </TouchableOpacity>
                    </View>
                    <LeadCardSkeleton count={5} />
                </View>
            ) : (
                <FlatList
                    data={formattedLeads}
                    renderItem={({ item }) => <LeadCard item={item} navigation={navigation} currentUser={currentUser} onShowPendingFeedback={onShowPendingFeedback} />}
                    keyExtractor={(item) => item.id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.tabFlatListContent}
                    // Optimized infinite scroll - trigger earlier for smoother experience
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.3} // Reduced from 0.5 to trigger earlier
                    // Optimized pull to refresh
                    refreshing={(loading || surveyLoading) && formattedLeads.length > 0}
                    onRefresh={handleRefresh}
                    // Performance optimizations
                    removeClippedSubviews={true} // Unmount off-screen items
                    maxToRenderPerBatch={10} // Render 10 items per batch
                    updateCellsBatchingPeriod={50} // Update every 50ms
                    initialNumToRender={10} // Render 10 items initially
                    windowSize={10} // Keep 10 screens worth of items in memory
                    ListHeaderComponent={
                        <>
                            {headerComponent}
                            <View style={styles.listHeaderTab}>
                                <Text style={styles.listTitle}>
                                    {status === 'GreenlineSurvey' ? 'Greenline Survey Leads' : (status ? `${status} Leads` : 'ALL LEADS')}
                                </Text>
                                <TouchableOpacity onPress={() => setShowFilterModal(true)}>
                                    <FontAwesome6 name="sliders" size={18} color="#94A3B8" iconStyle="solid" />
                                </TouchableOpacity>
                            </View>
                        </>
                    }
                    ListFooterComponent={
                        <>
                            {(loadingMore || surveyLoading && formattedLeads.length > 0) && (
                                <View style={styles.loadingMoreContainer}>
                                    <ActivityIndicator size="small" color={Colors.primary} />
                                    <Text style={styles.loadingMoreText}>Loading more...</Text>
                                </View>
                            )}
                            <View style={styles.footerSpacing} />
                        </>
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <FontAwesome6 name="inbox" iconStyle="solid" size={48} color="#94A3B8" />
                            <Text style={styles.emptyText}>No leads found</Text>
                            {parentSearchQuery && (
                                <Text style={styles.emptySubtext}>Try a different search term</Text>
                            )}
                        </View>
                    }
                />
            )}

            {/* Filter Bottom Sheet */}
            <Modal
                visible={showFilterModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowFilterModal(false)}
            >
                <TouchableOpacity
                    style={styles.bottomSheetOverlay}
                    activeOpacity={1}
                    onPress={() => setShowFilterModal(false)}
                >
                    <View style={styles.bottomSheetContent} onStartShouldSetResponder={() => true}>
                        {/* Handle Bar */}
                        <View style={styles.handleBar} />

                        {/* Header */}
                        <View style={styles.bottomSheetHeader}>
                            <TouchableOpacity onPress={handleReset}>
                                <Text style={styles.resetText}>Reset</Text>
                            </TouchableOpacity>
                            <Text style={styles.bottomSheetTitle}>Filters</Text>
                            <View style={styles.headerRightSpacing} />
                        </View>

                        {/* Date Range Section */}
                        <View style={styles.filterSection}>
                            <Text style={styles.sectionTitle}>Date range</Text>
                            <View style={styles.dateRangeRow}>
                                <View style={styles.dateInputContainer}>
                                    <Ionicons name="calendar-outline" size={18} color="#64748B" />
                                    <TextInput
                                        style={styles.dateInput}
                                        value={startDate}
                                        onChangeText={setStartDate}
                                        placeholder="DD-MM-YYYY"
                                        placeholderTextColor="#94A3B8"
                                    />
                                    <Ionicons name="chevron-down" size={16} color="#94A3B8" />
                                </View>
                                <View style={styles.dateInputContainer}>
                                    <Ionicons name="calendar-outline" size={20} color="#64748B" />
                                    <TextInput
                                        style={styles.dateInput}
                                        value={endDate}
                                        onChangeText={setEndDate}
                                        placeholder="DD-MM-YYYY"
                                        placeholderTextColor="#94A3B8"
                                    />
                                    <Ionicons name="chevron-down" size={16} color="#94A3B8" />
                                </View>
                            </View>
                        </View>

                        {/* Salary Range Section */}
                        <View style={styles.filterSection}>
                            <Text style={styles.sectionTitle}>Salary range</Text>
                            <View style={styles.salaryRangeRow}>
                                <View style={styles.salaryInputContainer}>
                                    <Text style={styles.currencySymbol}>₹</Text>
                                    <TextInput
                                        style={styles.salaryInput}
                                        value={minSalary}
                                        onChangeText={setMinSalary}
                                        placeholder="Min"
                                        placeholderTextColor="#94A3B8"
                                        keyboardType="numeric"
                                    />
                                </View>
                                <View style={styles.salaryInputContainer}>
                                    <Text style={styles.currencySymbol}>₹</Text>
                                    <TextInput
                                        style={styles.salaryInput}
                                        value={maxSalary}
                                        onChangeText={setMaxSalary}
                                        placeholder="Max"
                                        placeholderTextColor="#94A3B8"
                                        keyboardType="numeric"
                                    />
                                </View>
                            </View>
                        </View>

                        {/* Clear All Button */}
                        <TouchableOpacity style={styles.clearAllBtn} onPress={handleClearAll}>
                            <Text style={styles.clearAllText}>Clear all</Text>
                        </TouchableOpacity>

                        {/* Apply Button */}
                        <TouchableOpacity
                            style={styles.applyBottomBtn}
                            onPress={handleApplyFilters}
                        >
                            <Text style={styles.applyBottomBtnText}>Apply</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </>
    );
});

// StatRow defined OUTSIDE WelcomeStats so React.memo actually works
const StatRow = React.memo(({ icon, iconBg, label, value, valueColor }: any) => (
    <View style={styles.collapsibleStatRow}>
        <View style={styles.collapsibleStatLeft}>
            <View style={styles.collapsibleStatIcon}>
                <Ionicons name={icon} size={14} color={valueColor || '#878787'} />
            </View>
            <Text style={styles.collapsibleStatLabel}>{label}</Text>
        </View>
        <View style={styles.collapsibleStatRight}>
            <Text style={[styles.collapsibleStatValue, { color: valueColor || '#212121' }]}>{value}</Text>
        </View>
    </View>
));

const WelcomeStats = React.memo(({ navigation, stats, loading, counts }: { navigation: any; stats: any; loading: boolean; counts: any }) => {
    const [expandedSection, setExpandedSection] = useState<string | null>('registration');

    // Debug logs
    console.log('WelcomeStats - stats:', stats);
    console.log('WelcomeStats - registration_stats:', stats?.registration_stats);
    console.log('WelcomeStats - social_media_stats:', stats?.social_media_stats);
    console.log('WelcomeStats - agree_for_subscription:', stats?.agree_for_subscription);

    if (loading) {
        return (
            <View style={{ justifyContent: 'center', alignItems: 'center', height: 120, paddingHorizontal: 16 }}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    const { calls_pending, subscriptions, leads_distribution, registration_stats, social_media_stats, agree_for_subscription } = stats || {};

    const toggleSection = (section: string) => {
        setExpandedSection(prev => prev === section ? null : section);
    };

    return (
        <View style={styles.collapsibleStatsContainer}>
            {/* Registration Data Section */}
            <View style={styles.collapsibleSection}>
                <TouchableOpacity 
                    style={styles.collapsibleHeader}
                    onPress={() => toggleSection('registration')}
                    activeOpacity={0.7}
                >
                    <View style={styles.collapsibleHeaderLeft}>
                        <View style={styles.collapsibleHeaderIcon}>
                            <Ionicons name="clipboard-outline" size={16} color="#212121" />
                        </View>
                        <Text style={styles.collapsibleHeaderTitle}>Registration Data</Text>
                    </View>
                    <View style={styles.collapsibleHeaderRight}>
                        <Text style={styles.collapsibleViewDetails}>View Details</Text>
                        <Ionicons 
                            name={expandedSection === 'registration' ? 'chevron-up' : 'chevron-down'} 
                            size={16} 
                            color="#878787" 
                        />
                    </View>
                </TouchableOpacity>

                <View style={{ display: expandedSection === 'registration' ? 'flex' : 'none' }}>
                    <View style={styles.collapsibleContent}>
                        <StatRow icon="person-add" iconBg="transparent" label="Today's Fresh" value={registration_stats?.total_leads || 0} valueColor="#3B82F6" />
                        <StatRow icon="checkmark-circle" iconBg="transparent" label="Today's Connected" value={registration_stats?.connected || 0} valueColor="#10B981" />
                        <StatRow icon="close-circle" iconBg="transparent" label="Today's Not Connected" value={registration_stats?.not_connected || 0} valueColor="#EF4444" />
                        <StatRow icon="time" iconBg="transparent" label="Today's Callback Later" value={registration_stats?.callback_later || 0} valueColor="#F59E0B" />
                        <StatRow icon="moon" iconBg="transparent" label="Today's Pending" value={registration_stats?.pending || 0} valueColor="#A855F7" />
                        
                        <View style={styles.collapsibleFooter}>
                            <View>
                                <Text style={styles.collapsibleFooterLabel}>Total Pending Registrations</Text>
                                <Text style={styles.collapsibleFooterSubtext}>All pending follow-ups</Text>
                            </View>
                            <Text style={[styles.collapsibleFooterValue, { color: '#3B82F6' }]}>
                                {registration_stats?.total_pending || 0}
                            </Text>
                        </View>
                        
                    </View>
                </View>
            </View>

            {/* Social Media Leads Section */}
            <View style={styles.collapsibleSection}>
                <TouchableOpacity 
                    style={styles.collapsibleHeader}
                    onPress={() => toggleSection('social')}
                    activeOpacity={0.7}
                >
                    <View style={styles.collapsibleHeaderLeft}>
                        <View style={styles.collapsibleHeaderIcon}>
                            <Ionicons name="share-social" size={16} color="#212121" />
                        </View>
                        <Text style={styles.collapsibleHeaderTitle}>Social Media Leads</Text>
                    </View>
                    <View style={styles.collapsibleHeaderRight}>
                        <Text style={styles.collapsibleViewDetails}>View Details</Text>
                        <Ionicons 
                            name={expandedSection === 'social' ? 'chevron-up' : 'chevron-down'} 
                            size={16} 
                            color="#878787" 
                        />
                    </View>
                </TouchableOpacity>

                <View style={{ display: expandedSection === 'social' ? 'flex' : 'none' }}>
                    <View style={styles.collapsibleContent}>
                        <StatRow icon="person-add" iconBg="transparent" label="Today's Fresh" value={social_media_stats?.total_leads || 0} valueColor="#3B82F6" />
                        <StatRow icon="checkmark-circle" iconBg="transparent" label="Today's Connected" value={social_media_stats?.connected || 0} valueColor="#10B981" />
                        <StatRow icon="close-circle" iconBg="transparent" label="Today's Not Connected" value={social_media_stats?.not_connected || 0} valueColor="#EF4444" />
                        <StatRow icon="time" iconBg="transparent" label="Today's Callback Later" value={social_media_stats?.callback_later || 0} valueColor="#F59E0B" />
                        <StatRow icon="moon" iconBg="transparent" label="Today's Pending" value={social_media_stats?.pending || 0} valueColor="#A855F7" />
                        
                        <View style={styles.collapsibleFooter}>
                            <View>
                                <Text style={styles.collapsibleFooterLabel}>Total Pending Social Media</Text>
                                <Text style={styles.collapsibleFooterSubtext}>All pending follow-ups</Text>
                            </View>
                            <Text style={[styles.collapsibleFooterValue, { color: '#0D9488' }]}>
                                {social_media_stats?.total_pending || 0}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Agree for Subscription Section */}
            <View style={styles.collapsibleSection}>
                <TouchableOpacity 
                    style={styles.collapsibleHeader}
                    onPress={() => toggleSection('subscription')}
                    activeOpacity={0.7}
                >
                    <View style={styles.collapsibleHeaderLeft}>
                        <View style={styles.collapsibleHeaderIcon}>
                            <FontAwesome6 name="indian-rupee-sign" size={14} color="#212121" iconStyle="solid" />
                        </View>
                        <Text style={styles.collapsibleHeaderTitle}>Agree for Subscription</Text>
                    </View>
                    <View style={styles.collapsibleHeaderRight}>
                        <TouchableOpacity 
                            onPress={(e) => {
                                e.stopPropagation();
                                navigation.navigate('SelfSubscriptions');
                            }}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            activeOpacity={0.6}
                        >
                            <Text style={styles.collapsibleViewDetails}>View Details</Text>
                        </TouchableOpacity>
                        <Ionicons 
                            name={expandedSection === 'subscription' ? 'chevron-up' : 'chevron-down'} 
                            size={16} 
                            color="#878787" 
                        />
                    </View>
                </TouchableOpacity>

                <View style={{ display: expandedSection === 'subscription' ? 'flex' : 'none' }}>
                    <View style={styles.collapsibleContent}>
                        <StatRow icon="checkmark-done" iconBg="transparent" label="Today's Agree for Subscription" value={agree_for_subscription?.today || 0} valueColor="#10B981" />
                        <StatRow icon="checkmark-circle" iconBg="transparent" label="Total Agree for Subscription" value={agree_for_subscription?.total || 0} valueColor="#10B981" />
                    </View>
                </View>
            </View>
        </View>
    );
});



const WelcomeHomeScreenComponent = ({ navigation }: any) => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector(state => state.auth);
    const { loading, callsPending, feedbackMissing, subscriptions, callTime, idleTime, navTime, leadsDistribution, registrationStats, socialMediaStats, agreeForSubscription } = useAppSelector(state => state.dashboard);
    const { activeTab: activeStatusTab, searchQuery, counts } = useAppSelector(state => state.leads);
    const telecallerId = String(user?.id || '');
    const [pendingFeedbackData, setPendingFeedbackData] = useState<any>(null);
    const [showPendingSheet, setShowPendingSheet] = useState(false);
    const [pendingSocialLeads, setPendingSocialLeads] = useState<any[]>([]);
    const [showSocialModal, setShowSocialModal] = useState(false);

    // Memoize stats object to prevent WelcomeStats re-renders on every parent render
    const memoizedStats = useMemo(() => ({
        calls_pending: callsPending,
        feedback_missing: feedbackMissing,
        subscriptions: agreeForSubscription?.total || subscriptions,
        call_time: callTime,
        idle_time: idleTime,
        nav_time: navTime,
        leads_distribution: leadsDistribution,
        registration_stats: registrationStats,
        social_media_stats: socialMediaStats,
        agree_for_subscription: agreeForSubscription,
    }), [callsPending, feedbackMissing, subscriptions, callTime, idleTime, navTime, leadsDistribution, registrationStats, socialMediaStats, agreeForSubscription]);

    const statusTabs = [
        { id: 'All', label: `All${counts?.all !== undefined ? ` (${counts.all})` : ''}` },
        { id: 'New', label: `New${counts?.new !== undefined ? ` (${counts.new})` : ''}` },
        { id: 'Pending', label: `Pending${counts?.pending !== undefined ? ` (${counts.pending})` : ''}` },
        { id: 'Connected', label: `Connected${counts?.connected !== undefined ? ` (${counts.connected})` : ''}` },
        { id: 'NotConnected', label: `Not Connected${counts?.not_interested !== undefined ? ` (${counts.not_interested})` : ''}` },
        { id: 'Callbacklater', label: `Callback later${counts?.callback_later !== undefined ? ` (${counts.callback_later})` : ''}` },
        { id: 'Agree-Subscription', label: `Agree Subscription${counts?.agree_for_subscription !== undefined ? ` (${counts.agree_for_subscription})` : ''}` },
        { id: 'GreenlineSurvey', label: 'Greenline Survey Users' },
    ];

    const handleShowPendingFeedback = (data: any) => {
        setPendingFeedbackData(data);
        setShowPendingSheet(true);
    };

    const handleClosePendingSheet = () => {
        setShowPendingSheet(false);
        setPendingFeedbackData(null);
    };

    const fetchPendingSocialLeads = async () => {
        try {
            const response = await welcomeTelecallingApi.leads.getTodayPendingSocial();
            if (response.success && response.data?.data && response.data.data.length > 0) {
                setPendingSocialLeads(response.data.data);
                setShowSocialModal(true);
            } else if (response.success) {
                // Only close if API explicitly returns 0 leads
                setPendingSocialLeads([]);
                setShowSocialModal(false);
            }
        } catch (error) {
            console.error('Error fetching today pending social leads:', error);
            // Don't close the modal on error if it's already showing
        }
    };

    const isFocused = useIsFocused();

    useEffect(() => {
        if (isFocused) {
            fetchPendingSocialLeads();
        }
    }, [isFocused]);

    // Parallel API calls on mount - fetch dashboard and leads simultaneously
    useEffect(() => {
        const initializeData = async () => {
            // Fire both requests in parallel without waiting
            Promise.all([
                dispatch(fetchDashboard()),
                fetchPendingSocialLeads(),
            ]);
        };

        initializeData();

        // Background refresh dashboard every 60 seconds (silent, non-blocking)
        const interval = setInterval(() => {
            dispatch(fetchDashboard());
            // Also refresh pending social leads in background
            fetchPendingSocialLeads();
        }, 60000);

        return () => clearInterval(interval);
    }, [dispatch]);

    // Get user photo URL
    const userPhotoUrl = getUserPhotoUrl(user);
    const userName = user?.name || 'User';
    const userRole = user?.emp_for === 'welcome-call' ? 'DRIVER CARE MITR' : user?.employee_details?.designation || 'Telecalling';
    const userEmpId = user?.employee_details?.emp_id || 'N/A';

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* ── Fixed Header ── */}
            <View style={styles.header}>
                <View style={styles.userInfo}>
                    <TouchableOpacity
                        style={styles.profileImageContainer}
                        onPress={() => navigation.navigate('Profile')}
                    >
                        {userPhotoUrl ? (
                            <Image
                                source={{ uri: userPhotoUrl }}
                                style={styles.profileImage}
                            />
                        ) : (
                            <View style={styles.profileImagePlaceholder}>
                                <FontAwesome6 name="user" size={24} color="#FFFFFF" />
                            </View>
                        )}
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.userName}>{userName}</Text>
                        <Text style={styles.userRole}>{userRole}</Text>
                        <Text style={styles.userEmpId}>{userEmpId}</Text>
                    </View>
                </View>
                <TouchableOpacity style={styles.notificationBtn}>
                    <Ionicons name="calendar" size={20} color="#64748B" />
                </TouchableOpacity>
            </View>

            {/* ── Single FlatList as main scroll — no nested ScrollView ── */}
                <LeadsTabList
                    status={activeStatusTab}
                    navigation={navigation}
                    searchQuery={searchQuery}
                    currentUser={user}
                    onShowPendingFeedback={handleShowPendingFeedback}
                    headerComponent={
                        <>
                            {/* ── Dashboard Stats (Collapsible Sections) ── */}
                            <WelcomeStats
                                navigation={navigation}
                                loading={loading}
                                stats={memoizedStats}
                                counts={counts}
                            />

                            {/* ── Search Bar ── */}
                            <View style={styles.stickySearchWrapper}>
                                <View style={styles.searchContainer}>
                                    <Ionicons name="search" size={20} color="#94A3B8" />
                                    <TextInput
                                        placeholder="Search by name, mobile, or TM ID..."
                                        style={styles.searchInput}
                                        placeholderTextColor="#94A3B8"
                                        value={searchQuery}
                                        onChangeText={(text) => dispatch(setSearchQuery(text))}
                                    />
                                    {searchQuery.length > 0 && (
                                        <TouchableOpacity onPress={() => dispatch(setSearchQuery(''))}>
                                            <Ionicons name="close-circle" size={20} color="#94A3B8" />
                                        </TouchableOpacity>
                                    )}
                                </View>

                                {/* ── Status Tabs (Chips) ── */}
                                <View style={styles.tabsContainer}>
                                    <ScrollView
                                        horizontal
                                        showsHorizontalScrollIndicator={false}
                                        contentContainerStyle={styles.tabsScrollContent}
                                    >
                                        {statusTabs.map((tab) => (
                                            <TouchableOpacity
                                                key={tab.id}
                                                style={[
                                                    styles.tabChip,
                                                    activeStatusTab === tab.id && styles.tabChipActive
                                                ]}
                                                onPress={() => dispatch(setActiveTab(tab.id))}
                                            >
                                                <Text
                                                    style={[
                                                        styles.tabChipText,
                                                        activeStatusTab === tab.id && styles.tabChipTextActive
                                                    ]}
                                                >
                                                    {tab.label}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            </View>
                        </>
                    }
                />

            {/* Pending Feedback Bottom Sheet */}
            <Modal
                visible={showPendingSheet}
                transparent={true}
                animationType="slide"
                onRequestClose={handleClosePendingSheet}
            >
                <TouchableOpacity
                    style={styles.pendingSheetOverlay}
                    activeOpacity={1}
                    onPress={handleClosePendingSheet}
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
                                handleClosePendingSheet();

                                setTimeout(() => {
                                    const userData = pendingFeedbackData?.data?.user_data;
                                    const lastCall = pendingFeedbackData?.data?.last_call_data?.[0];
                                    const callHistoryId = pendingFeedbackData?.data?.pending_call_history_id;

                                    // Construct robust leadData using user_data if available, otherwise fallback to last_call_data
                                    const leadData = userData ? {
                                        id: userData.id,
                                        name: userData.name,
                                        mobile: userData.mobile,
                                        role: userData.role,
                                        tmid: userData.unique_id,
                                    } : (lastCall ? {
                                        id: lastCall.user_id || 0,
                                        name: lastCall.user_name || 'Unknown',
                                        mobile: lastCall.user_mobile || lastCall.phone || '',
                                        role: lastCall.role || 'driver',
                                        tmid: lastCall.user_tm_id || '',
                                    } : null);

                                    if (!leadData) {
                                        console.warn('[PendingFeedback] No lead data found for redirection');
                                        return;
                                    }

                                    const lastCallProcess = lastCall?.process?.toLowerCase() || '';

                                    // Robust feature detection based on process name
                                    const isIvrCallResumed = lastCallProcess.includes('ivr') ||
                                        lastCallProcess.includes('con call') ||
                                        lastCallProcess.includes('onboarding') ||
                                        lastCall?.call_type === 'ivr';

                                    const isSocialMedia = lastCallProcess.includes('social') ||
                                        lastCallProcess.includes('facebook') ||
                                        lastCallProcess.includes('instagram') ||
                                        lastCallProcess.includes('whatsapp');

                                    const isJobBrief = lastCallProcess.includes('job brief') ||
                                        lastCallProcess.includes('briefing');

                                    const callId = lastCall?.id || callHistoryId;

                                    console.log('[WelcomeHome] Redirecting to feedback', {
                                        leadData,
                                        callId,
                                        isIvrCallResumed,
                                        isSocialMedia
                                    });

                                    // Target screen selection
                                    const targetScreen = isSocialMedia ? 'CallFeedback' :
                                        (leadData.role?.toLowerCase() === 'driver' ? 'ApplicantFeedback' : 'MatchmakingFeedback');

                                    navigation.navigate(targetScreen as any, {
                                        leadData,
                                        callType: isIvrCallResumed ? 'ivr' : 'manual',
                                        callHistoryId: String(callId || ''),
                                        callLogId: String(callId || ''),
                                        isIvrCall: isIvrCallResumed,
                                        isSocialMedia,
                                        isJobBriefCall: isJobBrief,
                                        isJobMatching: !isSocialMedia && !isJobBrief,
                                        returnRoute: isSocialMedia ? 'social_modal' : undefined
                                    });
                                }, 300);
                            }}
                        >
                            <FontAwesome6 name="comment-dots" size={16} color="#FFFFFF" iconStyle="solid" />
                            <Text style={styles.submitFeedbackBtnText}>Submit Feedback Now</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={handleClosePendingSheet}
                        >
                            <Text style={styles.cancelBtnText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            <Modal
                visible={showSocialModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => { }}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.socialModalContent}>
                        <View style={styles.socialModalHeader}>
                            <View>
                                <Text style={styles.socialModalTitle}>Today's Pending Calls</Text>
                                <Text style={styles.socialModalSubtitle}>SOCIAL MEDIA LEADS</Text>
                            </View>
                        </View>

                        <View style={styles.socialModalBody}>
                            <View style={styles.alertBox}>
                                <Ionicons name="alert-circle" size={20} color="#F59E0B" />
                                <Text style={styles.alertText}>
                                    You have {pendingSocialLeads.length} pending social media {pendingSocialLeads.length === 1 ? 'call' : 'calls'} for today.
                                </Text>
                            </View>

                            <ScrollView
                                style={styles.leadsList}
                                showsVerticalScrollIndicator={true}
                                contentContainerStyle={{ paddingBottom: 10 }}
                            >
                                {pendingSocialLeads.map((lead, index) => (
                                    <View key={lead.id || index} style={styles.simpleLeadCard}>
                                        <View style={styles.simpleLeadInfo}>
                                            <TouchableOpacity
                                                onPress={() => {
                                                    setShowSocialModal(false);
                                                    setTimeout(() => {
                                                        navigation.navigate('SocialLeadProfile', { item: lead });
                                                    }, 300);
                                                }}
                                                style={styles.nameRow}>
                                                <Text style={styles.simpleLeadName}>{lead.name}</Text>
                                                <View style={[styles.sourceTag, { backgroundColor: lead.source === 'Instagram' ? '#FDF2F8' : '#EFF6FF' }]}>
                                                    <Text style={[styles.sourceTagText, { color: lead.source === 'Instagram' ? '#DB2777' : '#2563EB' }]}>
                                                        {lead.source}
                                                    </Text>
                                                </View>
                                            </TouchableOpacity>
                                            <Text style={styles.simpleLeadMobile}>{lead.mobile}</Text>
                                            <View style={styles.timeRow}>
                                                <Ionicons name="time-outline" size={14} color="#94A3B8" />
                                                <Text style={styles.simpleLeadTime}>{lead.chat_date_time}</Text>
                                            </View>
                                        </View>
                                        <View style={styles.simpleLeadActions}>
                                            <TouchableOpacity
                                                style={[styles.smallSocialCallBtn, { backgroundColor: '#22C55E' }]}
                                                onPress={async () => {
                                                    const phoneNumber = lead.mobile;
                                                    if (phoneNumber) {
                                                        try {
                                                            const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);
                                                            const process = lead.source || 'Social Media';
                                                            const reqBody = {
                                                                // In PendingCallsScreen, user_id is omitted for social media leads
                                                                user_name: lead.name,
                                                                user_mobile: phoneNumber,
                                                                user_tm_id: lead.unique_id || lead.tmid || '',
                                                                assigned_to: String(user?.id || ''),
                                                                assigned_name: user?.name,
                                                                assigned_number: user?.mobile,
                                                                did_number: didNumber,
                                                                process: process,
                                                                call_type: 'manual'
                                                            };

                                                            const response = await api.leads.initiateIvrCall(reqBody);

                                                            if (response.data?.success === false) {
                                                                setShowSocialModal(false);
                                                                handleShowPendingFeedback(response.data);
                                                                return;
                                                            }

                                                            const callHistoryId = response.data?.call_log_id || response.data?.id || response.data?.data?.id;

                                                            await savePendingFeedback({
                                                                leadData: { ...lead, id: String(lead.id), lead_type: 'social_media' },
                                                                callType: 'manual',
                                                                timestamp: Date.now(),
                                                                callHistoryId: callHistoryId
                                                            });

                                                            setShowSocialModal(false);
                                                            Linking.openURL(`tel:${phoneNumber}`);
                                                            navigation.navigate('CallFeedback', {
                                                                leadData: { ...lead, id: String(lead.id), lead_type: 'social_media' },
                                                                callType: 'manual',
                                                                callHistoryId,
                                                                isSocialMedia: true,
                                                                returnRoute: 'social_modal'
                                                            });
                                                        } catch (error) {
                                                            console.error('Error initiating manual call:', error);
                                                            Alert.alert('Error', 'Failed to initiate call.');
                                                        }
                                                    }
                                                }}
                                            >
                                                <Ionicons name="call" size={16} color="#FFFFFF" />
                                            </TouchableOpacity>

                                            <TouchableOpacity
                                                style={[styles.smallSocialCallBtn, { backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#3B82F6' }]}
                                                onPress={async () => {
                                                    try {
                                                        const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);
                                                        const process = lead.source || 'Social Media';
                                                        const reqBody = {
                                                            // Omit user_id for social media leads as per PendingCallsScreen
                                                            "user_name": lead.name,
                                                            "user_mobile": lead.mobile,
                                                            "user_tm_id": lead.unique_id || lead.tmid || '',
                                                            "assigned_to": String(user?.id || ''),
                                                            "assigned_name": user?.name,
                                                            "assigned_number": user?.mobile,
                                                            "did_number": didNumber,
                                                            "process": process,
                                                            "call_type": 'ivr'
                                                        };

                                                        const response = await api.leads.initiateIvrCall(reqBody);

                                                        if (response.data?.success === false) {
                                                            setShowSocialModal(false);
                                                            handleShowPendingFeedback?.(response.data);
                                                            return;
                                                        }

                                                        if (response.success || response.data?.success) {
                                                            const callLogId = response.data?.call_log_id || response.data?.id;
                                                            const phoneToCall = response.data?.phone;

                                                            await savePendingFeedback({
                                                                leadData: { ...lead, id: String(lead.id), lead_type: 'social_media' },
                                                                callType: 'ivr',
                                                                timestamp: Date.now(),
                                                                callLogId: String(callLogId)
                                                            });

                                                            if (phoneToCall) {
                                                                const dialerNumber = String(phoneToCall).replace(/[^\d+]/g, '');
                                                                Linking.openURL(`tel:${dialerNumber}`);
                                                            }

                                                            setShowSocialModal(false);
                                                            setTimeout(() => {
                                                                navigation.navigate('CallFeedback', {
                                                                    leadData: { ...lead, id: String(lead.id), lead_type: 'social_media' },
                                                                    callType: 'ivr',
                                                                    isIvrCall: true,
                                                                    isSocialMedia: true,
                                                                    callLogId: String(callLogId),
                                                                    returnRoute: 'social_modal'
                                                                });
                                                            }, 800);
                                                        } else {
                                                            Alert.alert('Error', 'Failed to initiate IVR call');
                                                        }
                                                    } catch (error) {
                                                        console.error('Error initiating IVR call:', error);
                                                        Alert.alert('Error', 'An error occurred');
                                                    }
                                                }}
                                            >
                                                <Ionicons name="headset" size={16} color="#3B82F6" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                ))}
                            </ScrollView>

                            <TouchableOpacity
                                style={styles.viewAllBtn}
                                onPress={() => {
                                    setShowSocialModal(false);
                                    setTimeout(() => {
                                        navigation.navigate('pending_call', { initialLeadType: 'social_media' });
                                    }, 300);
                                }}
                            >
                                <Text style={styles.viewAllBtnText}>View All Social Leads</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    profileImageContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#E2E8F0',
        marginRight: 10,
        overflow: 'hidden',
    },
    profileImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    profileImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#64748B',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
    },
    userRole: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3B82F6',
    },
    userEmpId: {
        fontSize: 11,
        color: '#64748B',
    },
    notificationBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    notificationDot: {
        position: 'absolute',
        top: 12,
        right: 14,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#F43F5E',
        borderWidth: 1.5,
        borderColor: '#FFFFFF',
    },
    topStatsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 15,
        marginTop: 15,
        gap: 12,
    },
    topStatCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 1,
    },
    activeTopStatCard: {
        backgroundColor: '#3B82F6',
        borderColor: '#3B82F6',
    },
    topStatLabel: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '600',
        textAlign: 'center',
    },
    topStatLabelWhite: {
        fontSize: 11,
        color: '#FFFFFF',
        fontWeight: '600',
        textAlign: 'center',
        opacity: 1,
    },
    topStatValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
    },
    topStatValue: {
        fontSize: 22,
        fontWeight: '700',
        color: '#0F172A',
        margin: 5,
    },
    topStatValueWhite: {
        fontSize: 22,
        fontWeight: '700',
        color: '#FFFFFF',
        margin: 5,
    },
    // New Matchmaking-style Stats Card Styles
    statsScrollContainer: {
        marginTop: 15,
        marginBottom: 8,
    },
    statsRow: {
        paddingHorizontal: 15,
        paddingBottom: 4,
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
    statTrend: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
        position: 'absolute',
        top: 16,
        right: 16,
    },
    trendText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#10B981',
    },
    timeStatsContainer: {
        flexDirection: 'row',
        marginHorizontal: 15,
        marginTop: 15,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingVertical: 12,
    },
    timeStatItem: {
        flex: 1,
        alignItems: 'center',
    },
    timeStatDivider: {
        width: 1,
        height: '100%',
        backgroundColor: '#E2E8F0',
    },
    timeStatLabel: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '700',
    },
    timeStatValue: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0F172A',
        marginTop: 2,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        marginHorizontal: 15,
        marginTop: 8,
        marginBottom: 8,
        borderRadius: 12,
        paddingHorizontal: 15,
        height: 50,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#0F172A',
        marginLeft: 8,
    },
    tabFlatListContent: {
        paddingHorizontal: 15,
        backgroundColor: '#FFFFFF',
    },
    listHeaderTab: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
    },
    listTitle: {
        fontSize: 13,
        fontWeight: '800',
        color: '#64748B',
        letterSpacing: 0.5,
    },
    leadCard: {
        backgroundColor: '#FFFFFF',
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
        backgroundColor: '#FFFFFF',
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
        backgroundColor: '#FFFFFF',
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
    metaBtnText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#64748B',
    },
    leadActions: {
        flexDirection: 'row',
        marginTop: 0,
        gap: 12,
    },
    ivrCallBtn: {
        flex: 1,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#FFFFFF',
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
    manualCallBtn: {
        flex: 1.2,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    manualCallBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
        marginLeft: 6,
    },
    // Bottom Sheet Styles
    bottomSheetOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    bottomSheetContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 20,
        paddingBottom: 20,
        paddingTop: 8,
    },
    handleBar: {
        width: 40,
        height: 4,
        backgroundColor: '#E2E8F0',
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 16,
    },
    bottomSheetHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    resetText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#EF4444',
    },
    bottomSheetTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0F172A',
    },
    filterSection: {
        marginBottom: 18,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 12,
    },
    dateRangeRow: {
        flexDirection: 'row',
        gap: 12,
    },
    dateInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    dateInput: {
        flex: 1,
        fontSize: 11,
        color: '#0F172A',
        marginLeft: 8,
        fontWeight: '500',
    },
    salaryRangeRow: {
        flexDirection: 'row',
        gap: 12,
    },
    salaryInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    currencySymbol: {
        fontSize: 16,
        fontWeight: '600',
        color: '#64748B',
        marginRight: 8,
    },
    salaryInput: {
        flex: 1,
        fontSize: 15,
        color: '#0F172A',
        fontWeight: '500',
    },
    clearAllBtn: {
        paddingVertical: 16,
        alignItems: 'center',
        marginBottom: 8,
    },
    clearAllText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#64748B',
    },
    applyBottomBtn: {
        height: 54,
        backgroundColor: Colors.primary,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    applyBottomBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    // Loading, Error, Empty States
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    loadingText: {
        fontSize: 16,
        color: '#64748B',
        marginTop: 12,
        fontWeight: '600',
    },
    errorText: {
        fontSize: 16,
        color: '#EF4444',
        marginTop: 12,
        fontWeight: '600',
        textAlign: 'center',
        paddingHorizontal: 40,
    },
    retryBtn: {
        marginTop: 16,
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: Colors.primary,
        borderRadius: 12,
    },
    retryBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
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
    emptySubtext: {
        fontSize: 14,
        color: '#CBD5E1',
        marginTop: 8,
        fontWeight: '500',
    },
    loadingMoreContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 20,
    },
    loadingMoreText: {
        fontSize: 14,
        color: '#64748B',
        marginLeft: 8,
        fontWeight: '600',
    },
    footerSpacing: {
        height: 180,
    },
    headerRightSpacing: {
        width: 60,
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
        backgroundColor: '#FFFFFF',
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
        backgroundColor: '#FFFFFF',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    cancelBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#64748B',
    },
    tabsContainer: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 12,
        paddingHorizontal: 0,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        marginBottom: 0,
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    socialModalContent: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        width: '100%',
        maxHeight: '70%',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    socialModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    socialModalTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
    },
    socialModalSubtitle: {
        fontSize: 10,
        fontWeight: '700',
        color: '#3B82F6',
        letterSpacing: 1,
        marginTop: 2,
    },
    closeModalBtn: {
        padding: 4,
    },
    socialModalBody: {
        padding: 20,
        flexShrink: 1, // Allow body to shrink so ScrollView takes priority
    },
    alertBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFBEB',
        padding: 12,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#FEF3C7',
    },
    alertText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#92400E',
        marginLeft: 8,
        flex: 1,
    },
    leadsList: {
        marginBottom: 20,
    },
    simpleLeadCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 15,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    simpleLeadInfo: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    simpleLeadName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
        marginRight: 8,
    },
    sourceTag: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    sourceTagText: {
        fontSize: 10,
        fontWeight: '700',
    },
    simpleLeadMobile: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '500',
        marginBottom: 6,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    simpleLeadTime: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '600',
        marginLeft: 4,
    },
    callNowBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#22C55E',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#22C55E',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    viewAllBtn: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    viewAllBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#475569',
    },
    simpleLeadActions: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
    },
    smallSocialCallBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Collapsible Stats Styles
    collapsibleStatsContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 10,
        backgroundColor: '#FFFFFF',
    },
    collapsibleSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 4,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        overflow: 'hidden',
    },
    collapsibleHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        minHeight: 48,
    },
    collapsibleHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 10,
    },
    collapsibleHeaderIcon: {
        width: 20,
        height: 20,
        borderRadius: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    collapsibleHeaderTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#212121',
        flex: 1,
    },
    collapsibleHeaderRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    collapsibleViewDetails: {
        fontSize: 12,
        fontWeight: '400',
        color: '#878787',
    },
    collapsibleContent: {
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
        backgroundColor: '#FFFFFF',
    },
    collapsibleStatRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    collapsibleStatLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 10,
    },
    collapsibleStatIcon: {
        width: 18,
        height: 18,
        borderRadius: 0,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    collapsibleStatLabel: {
        fontSize: 13,
        fontWeight: '400',
        color: '#212121',
        flex: 1,
    },
    collapsibleStatRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    collapsibleStatValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#212121',
    },
    collapsibleFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
    },
    collapsibleFooterLabel: {
        fontSize: 13,
        fontWeight: '500',
        color: '#212121',
    },
    collapsibleFooterSubtext: {
        fontSize: 11,
        fontWeight: '400',
        color: '#878787',
        marginTop: 2,
    },
    collapsibleFooterValue: {
        fontSize: 20,
        fontWeight: '600',
        color: '#212121',
    },
    // Scrollable Section Styles
    scrollableSection: {
        flex: 1,
    },
    stickySearchWrapper: {
        backgroundColor: '#FFFFFF',
        paddingTop: 0,
    },
    leadsListContainer: {
        flex: 1,
        minHeight: 600,
    },
});

export default WelcomeHomeScreenComponent;