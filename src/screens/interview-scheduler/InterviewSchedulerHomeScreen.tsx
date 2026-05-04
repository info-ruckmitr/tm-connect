import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
    Dimensions,
    Modal,
    Pressable,
    Linking,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import RegularJobsTab from './tabs/RegularJobsTab';
import GreenlineJobsTab from './tabs/GreenlineJobsTab';
import { interviewSchedulerApi } from '../../services/api';
import { useAppSelector } from '../../store';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { getUserPhotoUrl } from '../../utils/imageHelper';
import { IVR_CONFIG } from '../../services/api/config';

const { width } = Dimensions.get('window');

const CallBottomSheet = ({ visible, onClose, item, navigation, user, onShowPendingFeedback }: { visible: boolean, onClose: () => void, item: any, navigation: any, user: any, onShowPendingFeedback: (data: any) => void }) => {

    const handleManualCall = async () => {
        const phoneNumber = item?.transporter_mobile || item?.mobile_number;
        const userId = item?.user_id || item?.tm_user_id || item?.id;

        if (!phoneNumber) {
            Alert.alert('Error', 'Contact number not available');
            return;
        }

        try {
            const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);

            const reqBody = {
                user_id: String(userId || ''),
                user_name: item?.transporter_name || item?.name || '',
                user_mobile: phoneNumber,
                user_tm_id: item?.tm_user_id || item?.transporter_tm_id || item?.unique_id || '',
                assigned_to: String(user?.id || ''),
                assigned_name: user?.name || '',
                assigned_number: user?.mobile || '',
                did_number: didNumber,
                process: 'Job Brief - Manual',
                call_type: 'manual',
                job_id: String(item?.job_id || item?.tm_job_id || item?.id || '')
            };

            console.log('[Interview Scheduler Manual Call] Payload:', JSON.stringify(reqBody, null, 2));
            const response = await interviewSchedulerApi.jobBrief.initiateIvrCall(reqBody);
            console.log('[Interview Scheduler Manual Call] Response:', JSON.stringify(response.data, null, 2));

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
                response.data?.data?.id ||
                response.data?.id;

            await savePendingFeedback({
                leadData: item,
                callType: 'manual',
                timestamp: Date.now(),
                callHistoryId: String(jobBriefId || ''),
                jobBriefId: jobBriefId,
                isJobBriefCall: true,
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
            console.error('Error initiating interview scheduler manual call:', error);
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
                                const userId = item?.user_id || item?.tm_user_id || item?.id;

                                const reqBody = {
                                    user_id: String(userId || ''),
                                    user_name: item?.transporter_name || item?.name || '',
                                    user_mobile: item?.transporter_mobile || item?.mobile_number || '',
                                    user_tm_id: item?.tm_user_id || item?.transporter_tm_id || item?.unique_id || '',
                                    assigned_to: String(user?.id || ''),
                                    assigned_name: user?.name || '',
                                    assigned_number: user?.mobile || '',
                                    did_number: didNumber,
                                    process: 'Job Brief - IVR',
                                    call_type: 'ivr',
                                    job_id: String(item?.job_id || item?.tm_job_id || item?.id || '')
                                };

                                console.log('[Interview Scheduler IVR Call] Payload:', JSON.stringify(reqBody, null, 2));
                                const response = await interviewSchedulerApi.jobBrief.initiateIvrCall(reqBody);
                                console.log('[Interview Scheduler IVR Call] Response:', JSON.stringify(response.data, null, 2));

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

                    <TouchableOpacity
                        style={styles.callOption}
                        onPress={async () => {
                            try {
                                console.log('--- STARTING VIDEO CALL LOG ---');
                                Alert.alert('Video Call', 'Video call invitation sent to the driver.');
                                onClose();
                            } catch (error) {
                                Alert.alert('Error', 'Failed to initiate video call.');
                            }
                        }}
                    >
                        <View style={[styles.callIconBox, { backgroundColor: '#F5F3FF' }]}>
                            <Ionicons name="videocam" size={24} color="#8B5CF6" />
                        </View>
                        <View style={styles.callOptionInfo}>
                            <Text style={styles.callOptionTitle}>Video Call</Text>
                            <Text style={styles.callOptionSub}>Face-to-face video interview</Text>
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

const Header = ({ userName, userRole, userPhotoUrl }: { userName: string; userRole: string; userPhotoUrl: string | null }) => {
    return (
        <View style={styles.header}>
            <View style={styles.headerLeft}>
                {userPhotoUrl ? (
                    <Image
                        source={{ uri: userPhotoUrl }}
                        style={styles.headerAvatar}
                    />
                ) : (
                    <View style={[styles.headerAvatar, { justifyContent: 'center', alignItems: 'center' }]}>
                        <Ionicons name="person" size={24} color="#94A3B8" />
                    </View>
                )}
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>{userName}</Text>
                    <Text style={styles.headerSubtitle}>{userRole}</Text>
                </View>
            </View>
            <TouchableOpacity style={styles.headerNotification}>
                <Ionicons name="notifications" size={24} color="#475569" />
                <View style={styles.notificationDot} />
            </TouchableOpacity>
        </View>
    );
};

const InterviewSchedulerStats = ({ navigation, stats, loading }: { navigation: any; stats: any; loading: boolean }) => {
    if (loading) {
        return (
            <View style={[styles.statsScrollContainer, { justifyContent: 'center', alignItems: 'center', height: 120 }]}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.statsScrollContainer}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.statsRow}
            >
                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' }]}
                    onPress={() => navigation.navigate('MatchmakingJobsList', { status: 'all', title: 'Total Jobs' })}
                >
                    <View style={[styles.statIconBox, { backgroundColor: '#3B82F6' }]}>
                        <Ionicons name="briefcase" size={18} color="#FFF" />
                    </View>
                    <View>
                        <Text style={styles.statValue}>{stats?.total_jobs?.count || 0}</Text>
                        <Text style={styles.statLabel}>Total Jobs</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#F0FDF4', borderColor: '#DCFCE7' }]}
                    onPress={() => navigation.navigate('MatchmakingJobsList', { status: 'open', title: 'Active Jobs' })}
                >
                    <View style={[styles.statIconBox, { backgroundColor: '#10B981' }]}>
                        <Ionicons name="people" size={18} color="#FFF" />
                    </View>
                    <View>
                        <Text style={styles.statValue}>{stats?.approved_jobs?.count || 0}</Text>
                        <Text style={styles.statLabel}>Active Jobs</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#FFFBEB', borderColor: '#FEF3C7' }]}
                    onPress={() => navigation.navigate('AdminApproval')}
                >
                    <View style={[styles.statIconBox, { backgroundColor: '#F59E0B' }]}>
                        <Ionicons name="flash" size={18} color="#FFF" />
                    </View>
                    <View>
                        <Text style={styles.statValue}>{stats?.pending_jobs?.count || 0}</Text>
                        <Text style={styles.statLabel}>Pending Jobs</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#FFF1F2', borderColor: '#FFE4E6' }]}
                    onPress={() => navigation.navigate('MatchmakingJobsList', { status: 'closed', title: 'Closed Jobs' })}
                >
                    <View style={[styles.statIconBox, { backgroundColor: '#F43F5E' }]}>
                        <Ionicons name="close-circle" size={18} color="#FFF" />
                    </View>
                    <View>
                        <Text style={[styles.statValue, { color: '#E11D48' }]}>{stats?.closed_jobs?.count || 0}</Text>
                        <Text style={styles.statLabel}>Closed Jobs</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#000000b7', borderColor: '#FEF3C7' }]}
                    onPress={() => navigation.navigate('MatchmakingJobsList', { status: 'expired', title: 'Expired Jobs' })}
                >
                    <View style={[styles.statIconBox, { backgroundColor: '#fff' }]}>
                        <Ionicons name="time" size={18} color="#000" />
                    </View>
                    <View>
                        <Text style={[styles.statValue, { color: '#fff' }]}>{stats?.expired_jobs?.count || 0}</Text>
                        <Text style={[styles.statLabel, { color: '#fff' }]}>Expired Jobs</Text>
                    </View>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
};

const TabSwitcher = ({ activeTab, onTabChange }: { activeTab: string, onTabChange: (tab: string) => void }) => (
    <View style={styles.tabSwitcher}>
        <TouchableOpacity
            style={[styles.tabButton, activeTab === 'Regular' && styles.tabButtonActive]}
            onPress={() => onTabChange('Regular')}
        >
            <Text style={[styles.tabButtonText, activeTab === 'Regular' && styles.tabButtonTextActive]}>Regular Jobs</Text>
            {activeTab === 'Regular' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
        <TouchableOpacity
            style={[styles.tabButton, activeTab === 'Greenline' && styles.tabButtonActive]}
            onPress={() => onTabChange('Greenline')}
        >
            <Text style={[styles.tabButtonText, activeTab === 'Greenline' && styles.tabButtonTextActive]}>Greenline Jobs</Text>
            {activeTab === 'Greenline' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
    </View>
);

const InterviewSchedulerHomeScreen = ({ navigation }: { navigation: any }) => {
    const { user } = useAppSelector(state => state.auth);
    const userPhotoUrl = getUserPhotoUrl(user);
    const userName = user?.name || 'Agent';
    const userRole = user?.emp_for === 'interview-scheduler' ? 'INTERVIEW SCHEDULER' : user?.employee_details?.designation || 'Interview Expert';

    const [isCallSheetVisible, setIsCallSheetVisible] = useState(false);
    const [selectedJob, setSelectedJob] = useState<any>(null);
    const [activeTab, setActiveTab] = useState('Regular');

    const [pendingFeedbackData, setPendingFeedbackData] = useState<any>(null);
    const [showPendingSheet, setShowPendingSheet] = useState(false);

    const handleShowPendingFeedback = (data: any) => {
        setPendingFeedbackData(data);
        setShowPendingSheet(true);
    };

    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchDashboardStats = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }
        setError(null);

        try {
            const response = await interviewSchedulerApi.home.getStats();

            if (response.success && response.data) {
                const statsData = response.data.stats || response.data.data?.stats;
                if (statsData) {
                    setStats(statsData);
                } else {
                    setError('Invalid response format');
                }
            } else {
                setError('Failed to load dashboard stats');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to load dashboard stats');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardStats();
    }, [fetchDashboardStats]);

    const handleCallPress = (item: any) => {
        setSelectedJob(item);
        setIsCallSheetVisible(true);
    };

    const handleRefresh = () => {
        fetchDashboardStats(true);
    };

    return (
        <SafeAreaView style={styles.container}>
            <Header userName={userName} userRole={userRole} userPhotoUrl={userPhotoUrl} />

            {error && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity onPress={() => fetchDashboardStats()} style={styles.retryButton}>
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            )}

            <InterviewSchedulerStats navigation={navigation} stats={stats} loading={loading} />
            <TabSwitcher activeTab={activeTab} onTabChange={setActiveTab} />

            {activeTab === 'Regular' ? (
                <RegularJobsTab
                    navigation={navigation}
                    onCallPress={handleCallPress}
                    onRefreshStats={handleRefresh}
                    refreshing={refreshing}
                />
            ) : (
                <GreenlineJobsTab
                    navigation={navigation}
                    onCallPress={handleCallPress}
                    onRefreshStats={handleRefresh}
                    refreshing={refreshing}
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

                        {pendingFeedbackData?.data?.last_call_data?.[0] && (
                            <View style={styles.callInfoCard}>
                                <Text style={styles.callInfoLabel}>Last Call Details</Text>
                                <View style={styles.callInfoRow}>
                                    <Text style={styles.callInfoKey}>Call ID:</Text>
                                    <Text style={styles.callInfoValue}>#{pendingFeedbackData.data.last_call_data[0].id}</Text>
                                </View>
                                <View style={styles.callInfoRow}>
                                    <Text style={styles.callInfoKey}>Process:</Text>
                                    <Text style={styles.callInfoValue}>{pendingFeedbackData.data.last_call_data[0].process}</Text>
                                </View>
                                <View style={styles.callInfoRow}>
                                    <Text style={styles.callInfoKey}>Job ID:</Text>
                                    <Text style={styles.callInfoValue}>{pendingFeedbackData.data.last_call_data[0].job_id || 'N/A'}</Text>
                                </View>
                                <View style={styles.callInfoRow}>
                                    <Text style={styles.callInfoKey}>Created:</Text>
                                    <Text style={styles.callInfoValue}>{pendingFeedbackData.data.last_call_data[0].created_at}</Text>
                                </View>
                            </View>
                        )}

                        <TouchableOpacity
                            style={styles.submitNowBtn}
                            onPress={() => {
                                const userData = pendingFeedbackData?.data?.user_data;
                                const lastCall = pendingFeedbackData?.data?.last_call_data?.[0];
                                const callHistoryId = pendingFeedbackData?.data?.pending_call_history_id || lastCall?.id;

                                if (!userData && !lastCall) {
                                    Alert.alert('Error', 'Unable to retrieve pending call information.');
                                    setShowPendingSheet(false);
                                    return;
                                }

                                console.log('[PendingFeedback] Submit Now Pressed');
                                setShowPendingSheet(false);

                                setTimeout(() => {
                                    const processName = lastCall?.process?.toLowerCase() || '';
                                    const isIvrCallResumed = processName.includes('ivr') ||
                                        processName.includes('con call') ||
                                        processName.includes('onboarding') ||
                                        lastCall?.call_type === 'ivr';

                                    const leadData = {
                                        id: userData?.id || lastCall?.user_id,
                                        name: userData?.name || lastCall?.user_name || 'User',
                                        mobile: userData?.mobile || lastCall?.user_mobile || '',
                                        role: userData?.role || (processName.includes('driver') ? 'driver' : 'transporter'),
                                        unique_id: userData?.unique_id || lastCall?.user_tm_id || lastCall?.tmid || '',
                                        tmid: userData?.unique_id || lastCall?.user_tm_id || lastCall?.tmid || '',
                                    };

                                    const targetScreen = leadData.role?.toLowerCase() === 'driver' ? 'InterviewSchedulerApplicantFeedback' : 'InterviewSchedulerFeedback';

                                    navigation.navigate(targetScreen as any, {
                                        leadData,
                                        callType: isIvrCallResumed ? 'ivr' : 'manual',
                                        callHistoryId: callHistoryId ? String(callHistoryId) : undefined,
                                        isIvrCall: isIvrCallResumed,
                                        isJobBriefCall: true,
                                    });
                                }, 300);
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
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    headerLeft: { flexDirection: 'row', alignItems: 'center' },
    headerAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#E2E8F0' },
    headerTitleContainer: { marginLeft: 12 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
    headerSubtitle: { fontSize: 11, fontWeight: '700', color: '#3B82F6', letterSpacing: 0.5 },
    headerNotification: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
    notificationDot: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444', borderWidth: 1.5, borderColor: '#F1F5F9' },
    statsScrollContainer: { paddingVertical: 15, backgroundColor: '#FFFFFF' },
    statsRow: { paddingHorizontal: 15, gap: 12 },
    statCard: { width: 140, padding: 16, borderRadius: 20, borderWidth: 1, justifyContent: 'space-between' },
    statIconBox: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    statValue: { fontSize: 24, fontWeight: '800', color: '#1E293B' },
    statLabel: { fontSize: 12, fontWeight: '600', color: '#64748B' },
    tabSwitcher: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    tabButton: { flex: 1, alignItems: 'center', paddingVertical: 14 },
    tabButtonActive: {},
    tabIndicator: { position: 'absolute', bottom: 0, height: 3, width: '100%', backgroundColor: '#3B82F6', borderRadius: 3 },
    tabButtonText: { fontSize: 15, fontWeight: '600', color: '#64748B' },
    tabButtonTextActive: { color: '#3B82F6' },
    errorContainer: { padding: 16, alignItems: 'center' },
    errorText: { color: '#EF4444', marginBottom: 8 },
    retryButton: { backgroundColor: '#3B82F6', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
    retryButtonText: { color: '#FFFFFF', fontWeight: '600' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    bottomSheetContainer: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 40 },
    sheetHandle: { width: 40, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
    sheetHeader: { marginBottom: 20 },
    sheetTitle: { fontSize: 20, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
    sheetSubtitle: { fontSize: 14, color: '#64748B' },
    callOption: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#F8FAFC', borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#F1F5F9' },
    callIconBox: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
    callOptionInfo: { flex: 1 },
    callOptionTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 2 },
    callOptionSub: { fontSize: 12, color: '#64748B' },
    cancelBtn: { paddingVertical: 16, alignItems: 'center' },
    cancelBtnText: { fontSize: 16, fontWeight: '600', color: '#64748B' },
    pendingSheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    pendingSheetContent: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingTop: 12, paddingBottom: 40, minHeight: 400 },
    handleBar: { width: 40, height: 5, backgroundColor: '#E2E8F0', borderRadius: 10, alignSelf: 'center', marginBottom: 24 },
    pendingSheetHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
    pendingSheetTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
    pendingMessage: { fontSize: 15, color: '#64748B', lineHeight: 22, marginBottom: 24 },
    userInfoCard: { backgroundColor: '#F8FAFC', borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0' },
    userInfoLabel: { fontSize: 12, fontWeight: '800', color: '#94A3B8', letterSpacing: 1, marginBottom: 12, textTransform: 'uppercase' },
    userInfoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    userInfoKey: { fontSize: 14, color: '#64748B', fontWeight: '600' },
    userInfoValue: { fontSize: 14, color: '#0F172A', fontWeight: '700' },
    roleText: { color: '#3B82F6' },
    callInfoCard: { backgroundColor: '#FFF7ED', borderRadius: 20, padding: 16, marginBottom: 24, borderWidth: 1, borderColor: '#FED7AA' },
    callInfoLabel: { fontSize: 12, fontWeight: '800', color: '#F97316', letterSpacing: 1, marginBottom: 12, textTransform: 'uppercase' },
    callInfoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    callInfoKey: { fontSize: 14, color: '#64748B', fontWeight: '600' },
    callInfoValue: { fontSize: 14, color: '#0F172A', fontWeight: '700' },
    submitNowBtn: { backgroundColor: Colors.primary, borderRadius: 18, height: 56, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginBottom: 12 },
    submitNowText: { color: '#FFFFFF', fontWeight: '800', fontSize: 16 },
    cancelPendingBtn: { height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F1F5F9' },
    cancelPendingText: { fontSize: 16, fontWeight: '700', color: '#475569' },
});

export default InterviewSchedulerHomeScreen;
