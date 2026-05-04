import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    StatusBar,
    TouchableOpacity,
    Modal,
    Pressable,
    Linking,
    Alert,
    Dimensions,
    ActivityIndicator,
    TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { PostedJobCard } from './components/PostedJobCard';
import { interviewSchedulerApi } from '../../services/api';
import { Colors } from '../../theme/colors';
import { useAppSelector } from '../../store';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { IVR_CONFIG } from '../../services/api/config';

const { width } = Dimensions.get('window');

const CallBottomSheet = ({ visible, onClose, item, navigation, user, onShowPendingFeedback }: { visible: boolean, onClose: () => void, item: any, navigation: any, user: any, onShowPendingFeedback: (data: any) => void }) => {

    const handleManualCall = async () => {
        const phoneNumber = item?.mobile_number || item?.transporter_mobile;

        if (!phoneNumber) {
            Alert.alert('Error', 'Contact number not available');
            return;
        }

        try {
            const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);
            const userId = item?.user_id || item?.id || '';
            const userTmId = item?.tm_user_id || item?.transporter_tm_id || item?.unique_id || item?.tm_id || item?.tmid || '';

            const reqBody = {
                user_id: String(userId),
                user_name: item?.transporter_name || item?.name || '',
                user_mobile: phoneNumber,
                user_tm_id: userTmId,
                job_id: String(item?.job_id || item?.id || ''),
                assigned_to: String(user?.id || ''),
                assigned_name: user?.name || '',
                assigned_number: user?.mobile || '',
                did_number: didNumber,
                process: 'Job Brief - Manual',
                call_type: 'manual'
            };

            console.log('[Interview Scheduler List Manual Call] Payload:', JSON.stringify(reqBody, null, 2));
            const response = await interviewSchedulerApi.jobBrief.initiateIvrCall(reqBody);
            console.log('[Interview Scheduler List Manual Call] Response:', JSON.stringify(response.data, null, 2));

            if (response.data?.success === false || !response.data?.success) {
                if (response.data?.errors) {
                    Alert.alert('Validation Error', response.data.message || 'Check console for details');
                    return;
                }
                onShowPendingFeedback(response.data);
                onClose();
                return;
            }

            const jobBriefId = response.data?.call_log_id ||
                response.data?.data?.job_brief_id ||
                response.data?.id;

            await savePendingFeedback({
                leadData: item,
                callType: 'manual',
                timestamp: Date.now(),
                callHistoryId: String(jobBriefId || ''),
            });

            Linking.openURL(`tel:${phoneNumber}`);
            onClose();
            navigation.navigate('InterviewSchedulerFeedback', {
                leadData: item,
                callType: 'manual',
                callHistoryId: String(jobBriefId || ''),
                jobBriefId: jobBriefId,
                isJobBriefCall: true,
            });
        } catch (error) {
            console.error('Error initiating interview scheduler manual call from list:', error);
            Alert.alert('Error', 'Failed to initiate call. Please try again.');
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable style={styles.modalOverlay} onPress={onClose}>
                <View style={styles.bottomSheetContainer}>
                    <View style={styles.sheetHandle} />
                    <View style={styles.sheetHeader}>
                        <Text style={styles.sheetTitle}>Contact Support</Text>
                        <Text style={styles.sheetSubtitle}>Choose how you want to call for {item?.job_title}</Text>
                    </View>

                    <TouchableOpacity
                        style={styles.callOption}
                        onPress={async () => {
                            try {
                                const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);
                                const userId = item?.user_id || item?.id || '';
                                const userTmId = item?.tm_user_id || item?.transporter_tm_id || item?.tm_id || item?.unique_id || '';

                                const reqBody = {
                                    user_id: String(userId),
                                    user_name: item?.transporter_name || item?.name || '',
                                    user_mobile: item?.transporter_mobile || item?.mobile_number || '',
                                    user_tm_id: userTmId,
                                    job_id: String(item?.job_id || item?.id || ''),
                                    assigned_to: String(user?.id || ''),
                                    assigned_name: user?.name || '',
                                    assigned_number: user?.mobile || '',
                                    did_number: didNumber,
                                    process: 'Job Brief - IVR',
                                    call_type: 'ivr'
                                };

                                console.log('[Interview Scheduler List IVR Call] Payload:', JSON.stringify(reqBody, null, 2));
                                const response = await interviewSchedulerApi.jobBrief.initiateIvrCall(reqBody);
                                console.log('[Interview Scheduler List IVR Call] Response:', JSON.stringify(response.data, null, 2));

                                if (response.data?.success === false || !response.data?.success) {
                                    if (response.data?.errors) {
                                        Alert.alert('Validation Error', response.data.message || 'Check console for details');
                                        return;
                                    }
                                    onShowPendingFeedback(response.data);
                                    onClose();
                                    return;
                                }

                                if (response.success || response.data?.success) {
                                    const callLogId = response.data?.call_log_id || response.data?.id;
                                    const phoneNumber = response.data?.phone;

                                    await savePendingFeedback({
                                        leadData: item,
                                        callType: 'ivr',
                                        timestamp: Date.now(),
                                        callLogId: String(callLogId),
                                        isJobBriefCall: true,
                                    });

                                    if (phoneNumber) {
                                        Linking.openURL(`tel:${phoneNumber}`);
                                    }

                                    onClose();
                                    navigation.navigate('InterviewSchedulerFeedback', {
                                        leadData: item,
                                        callType: 'ivr',
                                        callLogId: String(callLogId),
                                        isJobBriefCall: true,
                                    });
                                } else {
                                    Alert.alert('Error', response.data?.message || 'Failed to initiate IVR call');
                                }
                            } catch (error) {
                                console.error('Error initiating job IVR call:', error);
                                Alert.alert('Error', 'Failed to initiate IVR call');
                            }
                        }}
                    >
                        <View style={[styles.callIconBox, { backgroundColor: '#EFF6FF' }]}>
                            <Ionicons name="headset" size={24} color="#3B82F6" />
                        </View>
                        <View style={styles.callOptionInfo}>
                            <Text style={styles.callOptionTitle}>IVR Call</Text>
                            <Text style={styles.callOptionSub}>Automated connection with priority support</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.callOption} onPress={handleManualCall}>
                        <View style={[styles.callIconBox, { backgroundColor: '#F0FDF4' }]}>
                            <Ionicons name="call" size={24} color="#10B981" />
                        </View>
                        <View style={styles.callOptionInfo}>
                            <Text style={styles.callOptionTitle}>Manual Call</Text>
                            <Text style={styles.callOptionSub}>Directly call the transporter number</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </Pressable>
        </Modal>
    );
};

const InterviewSchedulerJobsListScreen = ({ navigation, route }: any) => {
    const { user } = useAppSelector(state => state.auth);
    const { status, title } = route.params || { status: 'all', title: 'All Jobs' };
    const [selectedJob, setSelectedJob] = useState<any>(null);
    const [isCallSheetVisible, setIsCallSheetVisible] = useState(false);
    const [jobs, setJobs] = useState<any[]>([]);
    const [filteredJobs, setFilteredJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [cursor, setCursor] = useState<number | undefined>(undefined);
    const [hasMore, setHasMore] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchTimeout, setSearchTimeout] = useState<any>(null);
    const [statusFilter, setStatusFilter] = useState<string | null>(null);
    const [showFilterSheet, setShowFilterSheet] = useState(false);

    const [pendingFeedbackData, setPendingFeedbackData] = useState<any>(null);
    const [showPendingSheet, setShowPendingSheet] = useState(false);

    const handleShowPendingFeedback = (data: any) => {
        setPendingFeedbackData(data);
        setShowPendingSheet(true);
    };

    const fetchJobs = useCallback(async (isInitial = true) => {
        try {
            if (isInitial) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }

            let response;
            if (searchQuery.trim() !== '') {
                response = await interviewSchedulerApi.jobs.search(searchQuery, { type: 'regular' });
            } else {
                const params: any = {
                    type: 'regular',
                    limit: 20
                };
                if (statusFilter) {
                    params.status = statusFilter;
                } else if (status && status !== 'all') {
                    params.status = status;
                } else if (status === 'all') {
                    params.section = 'all';
                }
                if (!isInitial && cursor) {
                    params.cursor = cursor;
                }
                response = await interviewSchedulerApi.jobs.getAll(params);
            }

            if (response.success && response.data) {
                const jobsData = response.data.data?.jobs || response.data.jobs || response.data.data || [];
                const pagination = response.data.data?.pagination || response.data.pagination || null;

                if (isInitial) {
                    const filtered = (!statusFilter && (status === 'all' || !status))
                        ? jobsData.filter((j: any) => {
                            const s = String(j.status || '').toUpperCase();
                            return s !== 'VERIFICATION' && s !== 'PENDING' && s !== 'REJECTED';
                        })
                        : jobsData;
                    setJobs(filtered);
                    setFilteredJobs(filtered);
                } else {
                    const filtered = (!statusFilter && (status === 'all' || !status))
                        ? jobsData.filter((j: any) => {
                            const s = String(j.status || '').toUpperCase();
                            return s !== 'VERIFICATION' && s !== 'PENDING' && s !== 'REJECTED';
                        })
                        : jobsData;
                    setJobs(prev => [...prev, ...filtered]);
                    setFilteredJobs(prev => [...prev, ...filtered]);
                }

                if (pagination) {
                    setCursor(pagination.next_cursor);
                    setHasMore(pagination.has_more);
                } else {
                    setHasMore(false);
                }
            }
        } catch (error) {
            console.error('Error fetching jobs:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [status, cursor, searchQuery, statusFilter]);

    useEffect(() => {
        fetchJobs(true);
    }, [status]);

    useEffect(() => {
        if (searchTimeout) clearTimeout(searchTimeout);
        const timeout = setTimeout(() => {
            fetchJobs(true);
        }, 600);
        setSearchTimeout(timeout);
        return () => clearTimeout(timeout);
    }, [searchQuery]);

    useEffect(() => {
        fetchJobs(true);
    }, [statusFilter]);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchJobs(true);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && cursor) {
            fetchJobs(false);
        }
    };

    const handleCallPress = (item: any) => {
        setSelectedJob(item);
        setIsCallSheetVisible(true);
    };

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
                    <Text style={styles.headerTitle}>{title}</Text>
                    <Text style={styles.headerSubtitle}>{filteredJobs.length} Jobs Found</Text>
                </View>
                <TouchableOpacity 
                    style={styles.filterBtn}
                    onPress={() => setShowFilterSheet(true)}
                >
                    <Ionicons name="filter" size={24} color="#1E293B" />
                </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color="#94A3B8" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search by job title, location..."
                        placeholderTextColor="#94A3B8"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery !== '' && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={20} color="#94A3B8" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {loading ? (
                <View style={styles.centerLoadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Fetching jobs...</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredJobs}
                    keyExtractor={item => item.id.toString()}
                    renderItem={({ item }) => (
                        <PostedJobCard
                            item={item}
                            navigation={navigation}
                            onCallPress={handleCallPress}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={renderFooter}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="documents-outline" size={64} color="#CBD5E1" />
                            <Text style={styles.emptyText}>{searchQuery ? 'No jobs match your search' : `No ${status} jobs found`}</Text>
                        </View>
                    }
                />
            )}

            <CallBottomSheet
                visible={isCallSheetVisible}
                onClose={() => setIsCallSheetVisible(false)}
                item={selectedJob}
                navigation={navigation}
                user={user}
                onShowPendingFeedback={handleShowPendingFeedback}
            />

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
                            {pendingFeedbackData?.message || 'Please submit feedback for the previous call.'}
                        </Text>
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
                                    
                                    const lastCall = pendingFeedbackData.data.last_call_data?.[0];
                                    const lastCallProcess = lastCall?.process?.toLowerCase() || '';
                                    const isIvrCallResumed = lastCallProcess.includes('ivr') || 
                                                           lastCallProcess.includes('con call') || 
                                                           lastCallProcess.includes('onboarding') ||
                                                           lastCall?.call_type === 'ivr';
                                    
                                    const targetScreen = userData.role?.toLowerCase() === 'driver' ? 'InterviewSchedulerApplicantFeedback' : 'InterviewSchedulerFeedback';
                                    
                                    navigation.navigate(targetScreen as any, { 
                                        leadData, 
                                        callType: isIvrCallResumed ? 'ivr' : 'manual', 
                                        callHistoryId,
                                        isIvrCall: isIvrCallResumed,
                                        isJobBriefCall: true
                                    });
                                }
                            }}
                        >
                            <Ionicons name="chatbubble-ellipses" size={18} color="#FFFFFF" />
                            <Text style={styles.submitNowText}>Submit Feedback Now</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.cancelPendingBtn} onPress={() => setShowPendingSheet(false)}>
                            <Text style={styles.cancelPendingText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            <Modal
                visible={showFilterSheet}
                transparent
                animationType="slide"
                onRequestClose={() => setShowFilterSheet(false)}
            >
                <Pressable style={styles.modalOverlay} onPress={() => setShowFilterSheet(false)}>
                    <View style={styles.bottomSheetContainer} onStartShouldSetResponder={() => true}>
                        <View style={styles.sheetHandle} />
                        <View style={styles.sheetHeader}><Text style={styles.sheetTitle}>Filter Jobs</Text></View>
                        {['open', 'pending', 'closed', 'expired'].map(f => (
                            <TouchableOpacity
                                key={f}
                                style={[styles.filterButton, statusFilter === f && styles.filterButtonActive]}
                                onPress={() => { setStatusFilter(f); setCursor(undefined); setHasMore(false); setShowFilterSheet(false); }}
                            >
                                <Text style={[styles.filterButtonText, statusFilter === f && styles.filterButtonTextActive]}>{f.toUpperCase()}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </Pressable>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    headerTitleContainer: { flex: 1 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
    headerSubtitle: { fontSize: 11, fontWeight: '700', color: '#3B82F6', letterSpacing: 0.5 },
    searchContainer: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    searchBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#F8FAFC', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', gap: 8 },
    searchInput: { flex: 1, fontSize: 14, color: '#0F172A', fontWeight: '500' },
    listContent: { paddingVertical: 16 },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 },
    emptyText: { fontSize: 16, fontWeight: '600', color: '#64748B', marginTop: 16 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' },
    bottomSheetContainer: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 },
    sheetHandle: { width: 40, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
    sheetTitle: { fontSize: 20, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
    filterButton: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#F8FAFC', borderRadius: 16, marginBottom: 12 },
    filterButtonActive: { backgroundColor: '#3B82F6' },
    filterButtonText: { fontSize: 16, fontWeight: '600', color: '#1E293B' },
    filterButtonTextActive: { color: '#FFFFFF' },
    centerLoadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    loadingText: { marginTop: 12, fontSize: 14, color: '#64748B' },
    footerLoader: { paddingVertical: 20, alignItems: 'center' },
    pendingSheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    pendingSheetContent: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 20, paddingBottom: 40 },
    handleBar: { width: 40, height: 5, backgroundColor: '#E2E8F0', borderRadius: 3, alignSelf: 'center', marginBottom: 20 },
    pendingSheetHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 15 },
    pendingSheetTitle: { fontSize: 20, fontWeight: '800', color: '#1E293B' },
    pendingMessage: { fontSize: 15, color: '#64748B', marginBottom: 20 },
    submitNowBtn: { backgroundColor: '#2563EB', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 15, gap: 10, marginBottom: 15 },
    submitNowText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
    cancelPendingBtn: { alignItems: 'center', paddingVertical: 10 },
    cancelPendingText: { color: '#64748B', fontSize: 15, fontWeight: '600' },
    sheetHeader: { marginBottom: 20 },
    sheetSubtitle: { fontSize: 14, color: '#64748B', marginTop: 4 },
    callOption: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#F8FAFC', borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#F1F5F9' },
    callIconBox: { width: 50, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    callOptionInfo: { flex: 1, marginLeft: 16 },
    callOptionTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
    callOptionSub: { fontSize: 13, color: '#64748B', marginTop: 2 },
    cancelBtn: { paddingVertical: 16, alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: 16, marginTop: 8 },
    cancelBtnText: { fontSize: 16, fontWeight: '700', color: '#64748B' },
    filterBtn: { padding: 8 },
});

export default InterviewSchedulerJobsListScreen;
