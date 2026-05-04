import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useIsFocused } from '@react-navigation/native';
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
import { matchmakingTelecallingApi, welcomeTelecallingApi, api } from '../../services/api';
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

            console.log('[Job Brief Manual Call] Payload:', JSON.stringify(reqBody, null, 2));
            const response = await matchmakingTelecallingApi.jobBrief.initiateIvrCall(reqBody);
            console.log('[Job Brief Manual Call] Response:', JSON.stringify(response.data, null, 2));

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

            navigation.navigate('MatchmakingFeedback', {
                leadData: item,
                callType: 'manual',
                callHistoryId: String(jobBriefId || ''),
                jobBriefId: jobBriefId,
                isJobBriefCall: true,
            });
        } catch (error) {
            console.error('Error initiating job brief manual call:', error);
            Alert.alert('Error', 'Failed to initiate call. Please try again.');
        }
    };

    return (
        <>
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

                                    console.log('[Job Brief IVR Call] Payload:', JSON.stringify(reqBody, null, 2));
                                    const response = await matchmakingTelecallingApi.jobBrief.initiateIvrCall(reqBody);
                                    console.log('[Job Brief IVR Call] Response:', JSON.stringify(response.data, null, 2));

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
                                        navigation.navigate('MatchmakingFeedback', {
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
                                // Logic from documentation for starting a video call log
                                try {
                                    console.log('--- STARTING VIDEO CALL LOG ---');
                                    // This would normally call an API endpoint: END_POINTS.VIDEO_CALL_TRANSPORTER
                                    // alerting for demo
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

        </>
    );
};

// Components
const Header = ({ userName, userRole, userPhotoUrl, navigation }: { userName: string; userRole: string; userPhotoUrl: string | null; navigation: any }) => {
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
            <TouchableOpacity
                style={styles.headerNotification}
                onPress={() => navigation.navigate('LeadsSearch')}
            >
                <Ionicons name="search" size={24} color="#475569" />
                <View style={styles.notificationDot} />
            </TouchableOpacity>
        </View>
    );
};

const MatchmakingStats = ({ navigation, stats, loading }: { navigation: any; stats: any; loading: boolean }) => {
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
                    style={[styles.statCard, { backgroundColor: '#0c46dab7', borderColor: '#FEF3C7' }]}
                    onPress={() => navigation.navigate('SelfSubscriptions', { status: 'expired', title: 'Subscription' })}
                >
                    <View style={[styles.statIconBox, { backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' }]}>
                        <Text style={{ fontSize: 18, color: '#000' }}>₹</Text>
                    </View>
                    <View>
                        <Text style={[styles.statValue, { color: '#fff' }]}>{stats?.subscriptions?.count || 0}</Text>
                        <Text style={[styles.statLabel, { color: '#fff' }]}>Subscription</Text>
                    </View>Expired
                    <View style={[styles.statTrend, { backgroundColor: '#fff' }]}>
                        <Text style={[styles.trendText, { color: '#000000ff' }]}>Today</Text>
                    </View>
                </TouchableOpacity>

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
                    {stats?.total_jobs?.change && (
                        <View style={styles.statTrend}>
                            <Ionicons name="trending-up" size={12} color="#10B981" />
                            <Text style={styles.trendText}>{stats.total_jobs.change}</Text>
                        </View>
                    )}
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
                    {stats?.approved_jobs?.change && (
                        <View style={styles.statTrend}>
                            <Ionicons name="trending-up" size={12} color="#10B981" />
                            <Text style={styles.trendText}>{stats.approved_jobs.change}</Text>
                        </View>
                    )}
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
                    <View style={[styles.statTrend, { backgroundColor: '#FEF3C7' }]}>
                        <Text style={[styles.trendText, { color: '#D97706' }]}>Pending</Text>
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
                    <View style={[styles.statTrend, { backgroundColor: '#FFE4E6' }]}>
                        <Text style={[styles.trendText, { color: '#E11D48' }]}>Closed</Text>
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
                    <View style={[styles.statTrend, { backgroundColor: '#fff' }]}>
                        <Text style={[styles.trendText, { color: '#000000ff' }]}>Expired</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#fe5454ff', borderColor: '#fe5454ff' }]}
                    onPress={() => navigation.navigate('NotConnectedLeads')}
                >
                    <View style={[styles.statIconBox, { backgroundColor: '#fff' }]}>
                        <Ionicons name="call" size={18} color="#fe5454ff" />
                    </View>
                    <View>
                        <Text style={[styles.statValue, { color: '#fff' }]}>{stats?.not_connected_leads?.count || 0}</Text>
                        <Text style={[styles.statLabel, { color: '#fff' }]}>Not Connected</Text>
                    </View>
                    <View style={[styles.statTrend, { backgroundColor: '#fe5454ff' }]}>
                        <Text style={[styles.trendText, { color: '#fff' }]}>Total</Text>
                    </View>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#3B82F6', borderColor: '#3B82F6' }]}
                    onPress={() => navigation.navigate('CallbackRequests')}
                >
                    <View style={[styles.statIconBox, { backgroundColor: '#fff' }]}>
                        <Ionicons name="refresh-circle" size={18} color="#3B82F6" />
                    </View>
                    <View>
                        <Text style={[styles.statValue, { color: '#fff' }]}>{stats?.total_callback_requests?.count || 0}</Text>
                        <Text style={[styles.statLabel, { color: '#fff' }]}>Callback Request</Text>
                    </View>
                    <View style={[styles.statTrend, { backgroundColor: '#3B82F6' }]}>
                        <Text style={[styles.trendText, { color: '#fff' }]}>Total</Text>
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

const MatchmakingHomeScreen = ({ navigation }: { navigation: any }) => {
    const { user } = useAppSelector(state => state.auth);
    const userPhotoUrl = getUserPhotoUrl(user);
    const userName = user?.name || 'Agent';
    const userRole = user?.emp_for === 'match-making' ? 'MATCHMAKING EXPERT' : user?.employee_details?.designation || 'Telecalling Expert';

    const [isCallSheetVisible, setIsCallSheetVisible] = useState(false);
    const [selectedJob, setSelectedJob] = useState<any>(null);
    const [activeTab, setActiveTab] = useState('Regular');

    const [pendingFeedbackData, setPendingFeedbackData] = useState<any>(null);
    const [showPendingSheet, setShowPendingSheet] = useState(false);

    // Social Modal State
    const [showSocialModal, setShowSocialModal] = useState(false);
    const [pendingSocialLeads, setPendingSocialLeads] = useState<any[]>([]);

    const fetchPendingSocialLeads = async () => {
        try {
            const response = await welcomeTelecallingApi.leads.getTodayPendingSocial();
            if (response.success && response.data?.data && response.data.data.length > 0) {
                setPendingSocialLeads(response.data.data);
                setShowSocialModal(true);
            } else if (response.success) {
                setPendingSocialLeads([]);
                setShowSocialModal(false);
            }
        } catch (error) {
            console.error('Error fetching today pending social leads:', error);
        }
    };

    const isFocused = useIsFocused();

    useEffect(() => {
        if (isFocused) {
            fetchPendingSocialLeads();
        }
    }, [isFocused]);

    const handleShowPendingFeedback = (data: any) => {
        setPendingFeedbackData(data);
        setShowPendingSheet(true);
    };

    // API state
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch dashboard stats
    const fetchDashboardStats = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }
        setError(null);

        try {
            const response = await matchmakingTelecallingApi.home.getStats();

            if (response.success && response.data) {
                // Handle both possible response structures
                const statsData = response.data.stats || response.data.data?.stats;

                if (statsData) {
                    setStats(statsData);
                } else {
                    console.warn('Stats not found in response:', response);
                    setError('Invalid response format');
                }
            } else {
                setError('Failed to load dashboard stats');
            }
        } catch (err: any) {
            console.error('Error fetching dashboard stats:', err);
            setError(err.message || 'Failed to load dashboard stats');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // Initial load
    useEffect(() => {
        fetchDashboardStats();
    }, [fetchDashboardStats]);

    // Auto-refresh every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            fetchDashboardStats(true);
            fetchPendingSocialLeads();
        }, 30000);

        return () => clearInterval(interval);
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
            <Header userName={userName} userRole={userRole} userPhotoUrl={userPhotoUrl} navigation={navigation} />

            {error && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity onPress={() => fetchDashboardStats()} style={styles.retryButton}>
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            )}

            <MatchmakingStats navigation={navigation} stats={stats} loading={loading} />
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
                    onShowPendingFeedback={handleShowPendingFeedback}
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
                                console.log('[PendingFeedback] Data:', JSON.stringify(pendingFeedbackData, null, 2));

                                setShowPendingSheet(false);

                                // Use a timeout to ensure modal closing doesn't interrupt navigation
                                setTimeout(() => {
                                    const processName = lastCall?.process?.toLowerCase() || '';

                                    // Detect call category
                                    const isSocialMedia = processName.includes('social') ||
                                        processName.includes('instagram') ||
                                        processName.includes('facebook') ||
                                        processName.includes('whatsapp');

                                    const isJobBrief = processName.includes('job brief') ||
                                        processName.includes('briefing');

                                    const isIvrCallResumed = processName.includes('ivr') ||
                                        processName.includes('con call') ||
                                        processName.includes('onboarding') ||
                                        lastCall?.call_type === 'ivr';

                                    // Construct robust leadData
                                    const leadData = {
                                        id: userData?.id || lastCall?.user_id,
                                        name: userData?.name || lastCall?.user_name || 'User',
                                        mobile: userData?.mobile || lastCall?.user_mobile || '',
                                        role: userData?.role || (processName.includes('driver') ? 'driver' : 'transporter'),
                                        unique_id: userData?.unique_id || lastCall?.user_tm_id || lastCall?.tmid || '',
                                        tm_user_id: userData?.unique_id || lastCall?.user_tm_id || lastCall?.tmid || '',
                                        transporter_tm_id: userData?.unique_id || lastCall?.user_tm_id || lastCall?.tmid || '',
                                        tmid: userData?.unique_id || lastCall?.user_tm_id || lastCall?.tmid || '',
                                        job_id: lastCall?.job_id,
                                        tm_job_id: lastCall?.job_id,
                                        lead_type: isSocialMedia ? 'social_media' : undefined,
                                        transporter_name: userData?.name || lastCall?.user_name || 'User',
                                        transporter_mobile: userData?.mobile || lastCall?.user_mobile || '',
                                    };

                                    // Determine the correct target screen
                                    let targetScreen = leadData.role?.toLowerCase() === 'driver' ? 'ApplicantFeedback' : 'MatchmakingFeedback';

                                    if (isSocialMedia) {
                                        targetScreen = 'CallFeedback';
                                    }

                                    const navParams = {
                                        leadData,
                                        callType: isIvrCallResumed ? 'ivr' : 'manual',
                                        callHistoryId: callHistoryId ? String(callHistoryId) : undefined,
                                        callLogId: isIvrCallResumed ? String(callHistoryId) : undefined,
                                        jobBriefId: lastCall?.job_id,
                                        isIvrCall: isIvrCallResumed,
                                        isJobBriefCall: isJobBrief,
                                        isJobMatching: !isSocialMedia && !isJobBrief,
                                        isSocialMedia: isSocialMedia,
                                        returnRoute: isSocialMedia ? 'social_modal' : undefined
                                    };

                                    console.log(`[PendingFeedback] Navigating to ${targetScreen} with:`, navParams);
                                    navigation.navigate(targetScreen as any, navParams);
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

            {/* Forced Social Leads Modal */}
            <Modal
                visible={showSocialModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => { }}
            >
                <View style={styles.socialModalOverlay}>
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
                                                                leadData: { ...lead, id: String(lead.id), lead_type: 'social_media', transporter_name: lead.name, transporter_mobile: lead.mobile },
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
                                                                    leadData: { ...lead, id: String(lead.id), lead_type: 'social_media', transporter_name: lead.name, transporter_mobile: lead.mobile },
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
                                style={styles.viewAllSocialBtn}
                                onPress={() => {
                                    setShowSocialModal(false);
                                    setTimeout(() => {
                                        navigation.navigate('MatchmakingLeads', { initialTab: 1 });
                                    }, 300);
                                }}
                            >
                                <Text style={styles.viewAllSocialBtnText}>View All Social Leads</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#E2E8F0',
    },
    headerTitleContainer: {
        marginLeft: 12,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
    },
    headerSubtitle: {
        fontSize: 11,
        fontWeight: '700',
        color: '#3B82F6',
        letterSpacing: 0.5,
    },
    headerNotification: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    notificationDot: {
        position: 'absolute',
        top: 10,
        right: 12,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#EF4444',
        borderWidth: 1.5,
        borderColor: '#F1F5F9',
    },
    tabSwitcher: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    tabButton: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 14,
    },
    tabButtonActive: {
        // Active state placeholder
    },
    tabIndicator: {
        position: 'absolute',
        bottom: 0,
        height: 3,
        width: '100%',
        backgroundColor: '#3B82F6',
        borderRadius: 3,
    },
    tabButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#64748B',
    },
    tabButtonTextActive: {
        color: '#3B82F6',
    },
    subTabContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 10,
    },
    subTabItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    subTabActive: {
        borderColor: '#3B82F6',
        backgroundColor: '#FFFFFF',
    },
    subTabDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#94A3B8',
        marginRight: 8,
    },
    subTabDotActive: {
        backgroundColor: '#3B82F6',
    },
    subTabText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
    },
    subTabTextActive: {
        color: '#3B82F6',
    },
    scrollContent: {
        backgroundColor: '#F8FAFC',
    },
    contentHeader: {
        backgroundColor: '#FFFFFF',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 12,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0F172A',
    },
    viewAll: {
        fontSize: 14,
        fontWeight: '600',
        color: '#3B82F6',
    },
    jobCard: {
        width: width * 0.85,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    horizontalJobList: {
        paddingHorizontal: 15,
        gap: 16,
    },
    jobCardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    jobCardBadges: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    badgeStandard: {
        // This style was empty and incorrectly contained other styles.
        // If it needs properties, add them here. Otherwise, it can remain empty or be removed.
    },
    viewDetailsBtn: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    bottomSheetContainer: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 40,
        minHeight: 320,
    },
    sheetHandle: {
        width: 40,
        height: 5,
        backgroundColor: '#E2E8F0',
        borderRadius: 10,
        alignSelf: 'center',
        marginBottom: 20,
    },
    sheetHeader: {
        marginBottom: 24,
    },
    sheetTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 4,
    },
    sheetSubtitle: {
        fontSize: 13,
        color: '#64748B',
    },
    callOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    callIconBox: {
        width: 50,
        height: 50,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    callOptionInfo: {
        flex: 1,
        marginLeft: 16,
    },
    callOptionTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 2,
    },
    callOptionSub: {
        fontSize: 12,
        color: '#64748B',
    },
    cancelBtn: {
        marginTop: 12,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
    },
    cancelBtnText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#475569',
    },
    statsScrollContainer: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 16,
    },
    statsRow: {
        paddingHorizontal: 16,
        gap: 12,
    },
    statCard: {
        width: 140,
        padding: 12,
        borderRadius: 20,
        borderWidth: 1,
        position: 'relative',
        overflow: 'hidden',
    },
    statIconBox: {
        width: 32,
        height: 32,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    statValue: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 2,
    },
    statLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#64748B',
    },
    statTrend: {
        position: 'absolute',
        top: 12,
        right: 12,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        gap: 2,
    },
    trendText: {
        fontSize: 9,
        fontWeight: '700',
        color: '#10B981',
    },
    errorContainer: {
        backgroundColor: '#FEE2E2',
        padding: 12,
        marginHorizontal: 16,
        marginVertical: 8,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    errorText: {
        flex: 1,
        fontSize: 13,
        color: '#991B1B',
        fontWeight: '600',
    },
    retryButton: {
        backgroundColor: '#DC2626',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
    },
    retryButtonText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    pendingSheetOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'flex-end',
    },
    pendingSheetContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 40,
        minHeight: 400,
    },
    handleBar: {
        width: 40,
        height: 5,
        backgroundColor: '#E2E8F0',
        borderRadius: 10,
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
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    userInfoLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 1,
        marginBottom: 12,
        textTransform: 'uppercase',
    },
    userInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    userInfoKey: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    userInfoValue: {
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '700',
    },
    roleText: {
        color: '#3B82F6',
    },
    callInfoCard: {
        backgroundColor: '#FFF7ED',
        borderRadius: 20,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#FED7AA',
    },
    callInfoLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#F97316',
        letterSpacing: 1,
        marginBottom: 12,
        textTransform: 'uppercase',
    },
    callInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    callInfoKey: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    callInfoValue: {
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '700',
    },
    submitNowBtn: {
        backgroundColor: Colors.primary,
        borderRadius: 18,
        height: 56,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        marginBottom: 12,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    submitNowText: {
        color: '#FFFFFF',
        fontWeight: '800',
        fontSize: 16,
    },
    cancelPendingBtn: {
        height: 56,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
    },
    cancelPendingText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#475569',
    },
    // Social Modal Styles
    socialModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        padding: 20,
    },
    socialModalContent: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        maxHeight: '70%',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    socialModalHeader: {
        padding: 20,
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
    socialModalBody: {
        padding: 20,
        flexShrink: 1,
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
        backgroundColor: '#F8FAFC',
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
    viewAllSocialBtn: {
        backgroundColor: '#F1F5F9',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 5,
    },
    viewAllSocialBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#475569',
    },
});

export default MatchmakingHomeScreen;
