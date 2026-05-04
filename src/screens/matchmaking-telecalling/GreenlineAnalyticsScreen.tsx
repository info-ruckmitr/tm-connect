import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    ActivityIndicator,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { matchmakingTelecallingApi } from '../../services/api';
import { useResponsiveScale } from '../../hooks/responsive';
import { useAppSelector } from '../../store';
import { getUserPhotoUrl } from '../../utils/imageHelper';

const GreenlineAnalyticsScreen = ({ navigation }: any) => {
    const { scale } = useResponsiveScale();
    const { user } = useAppSelector((state: any) => state.auth);
    const [activeTab, setActiveTab] = useState<'today' | 'week' | 'month' | 'all'>('all');
    const [performanceData, setPerformanceData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const tabs: { id: 'today' | 'week' | 'month' | 'all', label: string }[] = [
        { id: 'today', label: 'Today' },
        { id: 'week', label: 'Week' },
        { id: 'month', label: 'Month' },
        { id: 'all', label: 'All' }
    ];

    // Get user details
    const userPhotoUrl = getUserPhotoUrl(user);
    const userName = user?.name || 'User';
    const userRole = 'GREENLINE EXPERT';

    const fetchPerformance = useCallback(async () => {
        try {
            setLoading(true);
            const response = await matchmakingTelecallingApi.analytics.getAnalytics({
                type: 'greenline',
                period: activeTab
            });
            if (response.success && response.data) {
                setPerformanceData(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching greenline performance:', error);
        } finally {
            setLoading(false);
        }
    }, [activeTab]);

    useEffect(() => {
        fetchPerformance();
    }, [fetchPerformance]);

    const { summary, applicants_breakdown, screening, online_interview, physical_interview, job_breakdown, weekly_performance } = performanceData || {};

    if (loading && !performanceData) {
        return (
            <SafeAreaView style={[styles.container, styles.centerContainer]}>
                <ActivityIndicator size="large" color="#10B981" />
                <Text style={{ marginTop: scale(12), color: '#64748B', fontSize: scale(14) }}>Loading Greenline Performance...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header with Profile Info */}
            <View style={styles.header}>
                <View style={styles.userInfo}>
                    <View style={styles.profileImageContainer}>
                        {userPhotoUrl ? (
                            <Image source={{ uri: userPhotoUrl }} style={styles.profileImage} />
                        ) : (
                            <View style={[styles.profileImagePlaceholder, { backgroundColor: '#10B981' }]}>
                                <FontAwesome6 name="user" size={scale(24)} color="#FFFFFF" />
                            </View>
                        )}
                    </View>
                    <View>
                        <Text style={styles.userName}>{userName}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(4) }}>
                            <Text style={[styles.userRole, { color: '#10B981' }]}>{userRole}</Text>
                        </View>
                    </View>
                </View>
                <TouchableOpacity
                    style={[styles.headerBtn, { backgroundColor: '#3B82F6', borderColor: '#3B82F6' }]}
                    onPress={() => navigation.navigate('MainTabs', { screen: 'Analytics' })}
                >
                    <Ionicons name="stats-chart" size={scale(20)} color="#FFF" />
                    <Text style={[styles.headerTitle, { color: '#FFF', marginLeft: scale(4) }]}>General</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Tab Container */}
                <View style={[styles.tabContainer, { marginHorizontal: scale(16), borderRadius: scale(28), height: scale(48) }]}>
                    {tabs.map((tab) => (
                        <TouchableOpacity
                            key={tab.id}
                            style={[
                                styles.tabItem,
                                activeTab === tab.id && styles.activeTabItem,
                                { height: '100%' }
                            ]}
                            onPress={() => setActiveTab(tab.id)}
                        >
                            <Text style={[
                                styles.tabText,
                                activeTab === tab.id && { color: '#10B981' },
                                { fontSize: scale(13) }
                            ]}>
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Total Calls Card (Primary Green) */}
                <TouchableOpacity
                    style={[styles.totalCallsCard, { backgroundColor: '#10B981', shadowColor: '#10B981', marginHorizontal: scale(16), padding: scale(16), borderRadius: scale(24) }]}
                    onPress={() => navigation.navigate('CallHistoryList', { filter: activeTab, type: 'greenline' })}
                >
                    <View style={[styles.cardHeader, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(12) }]}>
                        <View>
                            <Text style={[styles.cardLabel, { fontSize: scale(12) }]}>TOTAL GREENLINE CALLS</Text>
                            <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: scale(10), fontWeight: '600' }}>{performanceData?.date_range?.start} - {performanceData?.date_range?.end}</Text>
                        </View>

                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            backgroundColor: 'rgba(255,255,255,0.2)',
                            paddingHorizontal: scale(10),
                            paddingVertical: scale(4),
                            borderRadius: scale(10),
                            borderWidth: 1,
                            borderColor: 'rgba(255,255,255,0.05)'
                        }}>
                            <Ionicons name="people" size={scale(14)} color="#FFFFFF" />
                            <Text style={{ color: '#FFFFFF', fontSize: scale(11), fontWeight: '700', marginLeft: scale(5) }}>
                                Applicants: {summary?.total_applicants || 0}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.cardValueRow}>
                        <Text style={[styles.cardValue, { fontSize: scale(38) }]}>{summary?.unique_called_drivers || 0}/{summary?.total_calls || 0}</Text>
                        <View style={[styles.percentageBadge, { paddingHorizontal: scale(8), paddingVertical: scale(4), borderRadius: scale(12) }]}>
                            <Text style={[styles.percentageText, { fontSize: scale(12) }]}>{summary?.conversion_rate || '0%'}</Text>
                        </View>
                    </View>

                    <Text style={[styles.targetText, { fontSize: scale(14), marginTop: scale(4) }]}>
                        Connected: {summary?.connected_unique || 0}/{summary?.connected_total_calls || 0} calls
                    </Text>

                    <View style={styles.cardIconBackground}>
                        <Ionicons name="leaf" size={scale(100)} color="rgba(255,255,255,0.1)" />
                    </View>
                </TouchableOpacity>

                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    {/* Call Outcomes Section */}
                    <View style={styles.statsRow}>
                        <View style={[styles.smallCard, { padding: scale(12), borderRadius: scale(20) }]}>
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="checkmark-circle" size={scale(18)} color="#10B981" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(14) }]}>Unique Connected</Text>
                            </View>
                            <Text style={[styles.smallCardValue, { fontSize: scale(20) }]}>{summary?.connected_unique || 0}/{summary?.connected_total_calls || 0}</Text>
                            <View style={[styles.progressBarContainer, { height: scale(6) }]}>
                                <View style={[styles.progressBar, { width: `${(summary?.connected_unique / (summary?.unique_called_drivers || 1)) * 100}%`, backgroundColor: '#10B981' }]} />
                            </View>
                            <Text style={{ fontSize: scale(10), color: '#94A3B8', marginTop: scale(4), fontWeight: '600' }}>
                                {((summary?.connected_unique / (summary?.unique_called_drivers || 1)) * 100).toFixed(1)}% of unique called
                            </Text>
                        </View>

                        <View style={[styles.smallCard, { padding: scale(12), borderRadius: scale(20) }]}>
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="alert-circle" size={scale(18)} color="#EF4444" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(14) }]}>Not Connected</Text>
                            </View>
                            <View style={{ gap: scale(4) }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                    <Text style={{ fontSize: scale(10), color: '#64748B' }}>Call Back Later:</Text>
                                    <Text style={{ fontSize: scale(11), fontWeight: '800', color: '#F59E0B' }}>{summary?.callback_later_unique || 0}/{summary?.callback_later_total_calls || 0}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                    <Text style={{ fontSize: scale(10), color: '#64748B' }}>No Answer:</Text>
                                    <Text style={{ fontSize: scale(11), fontWeight: '800', color: '#EF4444' }}>{summary?.no_answer_unique || 0}/{summary?.no_answer_total_calls || 0}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                    <Text style={{ fontSize: scale(10), color: '#64748B' }}>Not Connected:</Text>
                                    <Text style={{ fontSize: scale(11), fontWeight: '800', color: '#64748B' }}>{summary?.not_connected_unique || 0}/{summary?.not_connected_total_calls || 0}</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Hiring Pipeline Section */}
                    <View style={styles.statsRow}>
                        {/* Screening Card */}
                        <View style={[styles.smallCard, { padding: scale(12), borderRadius: scale(20) }]}>
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="search" size={scale(18)} color="#10B981" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(14) }]}>Screening</Text>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                <Text style={[styles.smallCardValue, { fontSize: scale(24), marginBottom: 0 }]}>{screening?.total_done || 0}</Text>
                                <Text style={{ fontSize: scale(11), color: '#64748B', fontWeight: '600' }}>{screening?.pending || 0} Pending</Text>
                            </View>
                            <View style={{ flexDirection: 'row', gap: scale(12), marginTop: scale(12) }}>
                                <View>
                                    <Text style={{ fontSize: scale(8), color: '#94A3B8', fontWeight: '800' }}>SHORTLISTED</Text>
                                    <Text style={{ fontSize: scale(13), fontWeight: '800', color: '#10B981' }}>{screening?.shortlisted || 0}</Text>
                                </View>
                                <View>
                                    <Text style={{ fontSize: scale(8), color: '#94A3B8', fontWeight: '800' }}>REJECTED</Text>
                                    <Text style={{ fontSize: scale(13), fontWeight: '800', color: '#EF4444' }}>{screening?.rejected || 0}</Text>
                                </View>
                            </View>
                        </View>

                        {/* Interview Card */}
                        <View style={[styles.smallCard, { padding: scale(12), borderRadius: scale(20) }]}>
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="calendar-outline" size={scale(18)} color="#6366F1" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(14) }]}>Interviews</Text>
                            </View>
                            <View style={{ gap: scale(10) }}>
                                <View>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
                                        <Text style={{ fontSize: scale(11), color: '#64748B' }}>Online:</Text>
                                        <Text style={{ fontSize: scale(12), fontWeight: '800', color: '#6366F1' }}>{online_interview?.total_scheduled || 0}</Text>
                                    </View>
                                    <View style={[styles.progressBarContainer, { height: scale(4) }]}>
                                        <View style={[styles.progressBar, { width: `${online_interview?.total_scheduled ? 100 : 0}%`, backgroundColor: '#6366F1' }]} />
                                    </View>
                                </View>
                                <View>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
                                        <Text style={{ fontSize: scale(11), color: '#64748B' }}>Physical:</Text>
                                        <Text style={{ fontSize: scale(12), fontWeight: '800', color: '#F59E0B' }}>{physical_interview?.total_scheduled || 0}</Text>
                                    </View>
                                    <View style={[styles.progressBarContainer, { height: scale(4) }]}>
                                        <View style={[styles.progressBar, { width: `${physical_interview?.reached ? (physical_interview.reached / physical_interview.total_scheduled) * 100 : 0}%`, backgroundColor: '#F59E0B' }]} />
                                    </View>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Weekly Performance Graph Placeholder */}
                    {weekly_performance && weekly_performance.length > 0 && (
                        <View style={[styles.distributionCard, { padding: scale(16), borderRadius: scale(24) }]}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(12) }}>
                                <Text style={[styles.distributionTitle, { fontSize: scale(16) }]}>Weekly Insights</Text>
                                <TouchableOpacity onPress={fetchPerformance}>
                                    <Ionicons name="refresh" size={scale(18)} color="#94A3B8" />
                                </TouchableOpacity>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: scale(100), paddingHorizontal: scale(8) }}>
                                {weekly_performance.map((day: any, i: number) => {
                                    const maxCalls = Math.max(...weekly_performance.map((d: any) => d.calls), 1);
                                    const height = (day.calls / maxCalls) * 80;
                                    return (
                                        <View key={i} style={{ alignItems: 'center', gap: scale(4) }}>
                                            <View style={{
                                                width: scale(18),
                                                height: scale(Math.max(height, 5)),
                                                backgroundColor: i === weekly_performance.length - 1 ? '#10B981' : '#BBF7D0',
                                                borderRadius: scale(4),
                                                position: 'relative'
                                            }}>
                                                {day.connected > 0 && (
                                                    <View style={{
                                                        position: 'absolute',
                                                        bottom: 0,
                                                        left: 0,
                                                        right: 0,
                                                        height: `${(day.connected / (day.calls || 1)) * 100}%`,
                                                        backgroundColor: '#059669',
                                                        borderRadius: scale(4)
                                                    }} />
                                                )}
                                            </View>
                                            <Text style={{ fontSize: scale(10), color: '#94A3B8', fontWeight: '700' }}>{day.day}</Text>
                                        </View>
                                    );
                                })}
                            </View>
                        </View>
                    )}

                    {/* Applicants Breakdown Section */}
                    {applicants_breakdown && (
                        <View style={[styles.distributionCard, { padding: scale(16), borderRadius: scale(24), marginBottom: scale(12) }]}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(16) }}>
                                <View>
                                    <Text style={[styles.distributionTitle, { fontSize: scale(16) }]}>Applicants Breakdown</Text>
                                    <Text style={{ fontSize: scale(11), color: '#64748B', fontWeight: '600' }}>Overall funnel performance</Text>
                                </View>
                                <View style={{ backgroundColor: '#ECFDF5', padding: scale(8), borderRadius: scale(12) }}>
                                    <Ionicons name="people" size={scale(20)} color="#10B981" />
                                </View>
                            </View>

                            <View style={{ gap: scale(10) }}>
                                {/* Main Funnel Row */}
                                <View style={{ flexDirection: 'row', gap: scale(8) }}>
                                    <View style={[styles.breakdownPill, { flex: 1, backgroundColor: '#F0F9FF', height: scale(55) }]}>
                                        <Text style={[styles.breakdownPillLabel, { color: '#0EA5E9' }]}>TOTAL</Text>
                                        <Text style={[styles.breakdownPillValue, { color: '#0369A1', fontSize: scale(18) }]}>{applicants_breakdown.total_applicants || 0}</Text>
                                    </View>
                                    <View style={[styles.breakdownPill, { flex: 1, backgroundColor: '#F0FDF4', height: scale(55) }]}>
                                        <Text style={[styles.breakdownPillLabel, { color: '#10B981' }]}>CALLED</Text>
                                        <Text style={[styles.breakdownPillValue, { color: '#166534', fontSize: scale(18) }]}>{applicants_breakdown.called || 0}</Text>
                                    </View>
                                    <View style={[styles.breakdownPill, { flex: 1, backgroundColor: '#FFF1F2', height: scale(55) }]}>
                                        <Text style={[styles.breakdownPillLabel, { color: '#F43F5E' }]}>NOT CALLED</Text>
                                        <Text style={[styles.breakdownPillValue, { color: '#9F1239', fontSize: scale(18) }]}>{applicants_breakdown.not_called || 0}</Text>
                                    </View>
                                </View>

                                {/* Connection Success Row */}
                                <View style={{ flexDirection: 'row', gap: scale(8) }}>
                                    <View style={[styles.breakdownPill, { flex: 1.2, backgroundColor: '#ECFDF5', height: scale(50) }]}>
                                        <Text style={[styles.breakdownPillLabel, { color: '#059669' }]}>CONNECTED</Text>
                                        <Text style={[styles.breakdownPillValue, { color: '#064E3B' }]}>{applicants_breakdown.connected || 0}</Text>
                                    </View>
                                    <View style={[styles.breakdownPill, { flex: 1, backgroundColor: '#FEF2F2', height: scale(50) }]}>
                                        <Text style={[styles.breakdownPillLabel, { color: '#EF4444' }]}>NOT CONNECTED</Text>
                                        <Text style={[styles.breakdownPillValue, { color: '#991B1B' }]}>{applicants_breakdown.not_connected || 0}</Text>
                                    </View>
                                </View>

                                {/* Detailed Call Status */}
                                <View style={{ flexDirection: 'row', gap: scale(8) }}>
                                    <View style={[styles.breakdownPill, { flex: 1, backgroundColor: '#FFFBEB' }]}>
                                        <Text style={[styles.breakdownPillLabel, { color: '#F59E0B' }]}>CALLBACK</Text>
                                        <Text style={[styles.breakdownPillValue, { color: '#92400E' }]}>{applicants_breakdown.callback_later || 0}</Text>
                                    </View>
                                </View>

                                {/* Screening Status */}
                                <View style={{ backgroundColor: '#F8FAFC', borderRadius: scale(20), padding: scale(12), marginTop: scale(4), borderWidth: 1, borderColor: '#F1F5F9' }}>
                                    <Text style={{ fontSize: scale(10), fontWeight: '800', color: '#64748B', marginBottom: scale(10), letterSpacing: 0.5 }}>SCREENING FUNNEL</Text>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }}>
                                        <View style={{ alignItems: 'center' }}>
                                            <Text style={{ fontSize: scale(20), fontWeight: '800', color: '#10B981' }}>{applicants_breakdown.screening_done || 0}</Text>
                                            <Text style={{ fontSize: scale(9), color: '#94A3B8', fontWeight: '800', marginTop: 2 }}>DONE</Text>
                                        </View>
                                        <View style={{ height: scale(30), width: 1, backgroundColor: '#E2E8F0' }} />
                                        <TouchableOpacity 
                                            style={{ alignItems: 'center' }}
                                            onPress={() => navigation.navigate('GreenlinePending', { period: activeTab })}
                                        >
                                            <Text style={{ fontSize: scale(20), fontWeight: '800', color: '#F59E0B' }}>{applicants_breakdown.screening_pending || 0}</Text>
                                            <Text style={{ fontSize: scale(9), color: '#94A3B8', fontWeight: '800', marginTop: 2 }}>PENDING</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                {/* Telecaller Status Feedback */}
                                {applicants_breakdown.telecaller_status && (
                                    <View style={{ backgroundColor: '#F1F5F9', borderRadius: scale(20), padding: scale(12), marginTop: scale(4) }}>
                                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(12) }}>
                                            <Text style={{ fontSize: scale(10), fontWeight: '800', color: '#475569', letterSpacing: 0.5 }}>TELECALLER FEEDBACK</Text>
                                            <Ionicons name="chatbubbles-outline" size={scale(14)} color="#64748B" />
                                        </View>
                                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: scale(8) }}>
                                            <View style={styles.statusPill}>
                                                <Text style={styles.statusLabel}>ACCEPTED</Text>
                                                <Text style={[styles.statusValue, { color: '#10B981' }]}>{applicants_breakdown.telecaller_status.accepted || 0}</Text>
                                            </View>
                                            <View style={styles.statusPill}>
                                                <Text style={styles.statusLabel}>SHORTLISTED</Text>
                                                <Text style={[styles.statusValue, { color: '#6366F1' }]}>{applicants_breakdown.telecaller_status.shortlisted || 0}</Text>
                                            </View>
                                            <View style={styles.statusPill}>
                                                <Text style={styles.statusLabel}>REJECTED</Text>
                                                <Text style={[styles.statusValue, { color: '#EF4444' }]}>{applicants_breakdown.telecaller_status.rejected || 0}</Text>
                                            </View>
                                            <View style={styles.statusPill}>
                                                <Text style={styles.statusLabel}>SCR. DONE</Text>
                                                <Text style={[styles.statusValue, { color: '#0EA5E9' }]}>{applicants_breakdown.telecaller_status.screening_done || 0}</Text>
                                            </View>
                                            <View style={styles.statusPill}>
                                                <Text style={styles.statusLabel}>COMPLETED</Text>
                                                <Text style={[styles.statusValue, { color: '#8B5CF6' }]}>{applicants_breakdown.telecaller_status.completed || 0}</Text>
                                            </View>
                                            <View style={styles.statusPill}>
                                                <Text style={styles.statusLabel}>IN PROGRESS</Text>
                                                <Text style={[styles.statusValue, { color: '#64748B' }]}>{applicants_breakdown.telecaller_status.in_progress || 0}</Text>
                                            </View>
                                        </View>
                                    </View>
                                )}
                            </View>
                        </View>
                    )}

                    {/* Job Breakdown Section */}
                    {job_breakdown && job_breakdown.length > 0 && (
                        <View style={[styles.distributionCard, { padding: scale(16), borderRadius: scale(24) }]}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(16) }}>
                                <Text style={[styles.distributionTitle, { fontSize: scale(16) }]}>Job Breakdown</Text>
                                <View style={{ backgroundColor: '#F1F5F9', paddingHorizontal: scale(8), paddingVertical: scale(4), borderRadius: scale(8) }}>
                                    <Text style={{ fontSize: scale(10), fontWeight: '700', color: '#64748B' }}>{job_breakdown.length} Jobs Total</Text>
                                </View>
                            </View>

                            {job_breakdown.map((job: any, index: number) => (
                                <View key={job.job_id} style={{
                                    marginBottom: index === job_breakdown.length - 1 ? 0 : scale(20),
                                    borderBottomWidth: index === job_breakdown.length - 1 ? 0 : 1,
                                    borderBottomColor: '#F1F5F9',
                                    paddingBottom: scale(20)
                                }}>
                                    {/* Job Title & ID */}
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: scale(12) }}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ fontSize: scale(13), fontWeight: '800', color: '#0F172A', marginBottom: 3 }} numberOfLines={2}>
                                                {job.job_title}
                                            </Text>
                                            <Text style={{ fontSize: scale(11), fontWeight: '700', color: '#10B981', letterSpacing: 0.5 }}>
                                                {job.job_id}
                                            </Text>
                                        </View>
                                        <TouchableOpacity
                                            style={{ backgroundColor: '#F8FAFC', padding: scale(6), borderRadius: scale(8), borderWidth: 1, borderColor: '#F1F5F9', marginLeft: scale(8) }}
                                            onPress={() => navigation.navigate('JobApplicants', { jobId: job.job_id })}
                                        >
                                            <Ionicons name="chevron-forward" size={16} color="#64748B" />
                                        </TouchableOpacity>
                                    </View>

                                    {/* Row 1: Applicants + Not Called (highlighted) + Total Calls */}
                                    <View style={{ flexDirection: 'row', gap: scale(8), marginBottom: scale(8) }}>
                                        <View style={[styles.breakdownPill, { flex: 1 }]}>
                                            <Text style={styles.breakdownPillLabel}>APPLICANTS</Text>
                                            <Text style={styles.breakdownPillValue}>{job.total_applicants || 0}</Text>
                                        </View>
                                        <View style={[styles.breakdownPill, { flex: 1, backgroundColor: '#FFF1F2', borderWidth: 1.5, borderColor: '#FECDD3' }]}>
                                            <Text style={[styles.breakdownPillLabel, { color: '#EF4444' }]}>⚠️ NOT CALLED</Text>
                                            <Text style={[styles.breakdownPillValue, { color: '#DC2626', fontSize: scale(16) }]}>{job.not_called || 0}</Text>
                                        </View>
                                        <View style={[styles.breakdownPill, { flex: 1, backgroundColor: '#F0F9FF' }]}>
                                            <Text style={[styles.breakdownPillLabel, { color: '#0EA5E9' }]}>TOTAL CALLS</Text>
                                            <Text style={[styles.breakdownPillValue, { color: '#0369A1' }]}>{job.total_calls || 0}</Text>
                                        </View>
                                    </View>

                                    {/* Row 2: Connected / Not Connected (unique/total format) */}
                                    <View style={{ flexDirection: 'row', gap: scale(8), marginBottom: scale(8) }}>
                                        <View style={[styles.breakdownPill, { flex: 1, backgroundColor: '#F0FDF4' }]}>
                                            <Text style={[styles.breakdownPillLabel, { color: '#10B981' }]}>✅ CONNECTED</Text>
                                            <Text style={[styles.breakdownPillValue, { color: '#166534' }]}>{job.connected || 0}/{job.connected_total_calls || 0}</Text>
                                        </View>
                                        <View style={[styles.breakdownPill, { flex: 1, backgroundColor: '#FEF2F2' }]}>
                                            <Text style={[styles.breakdownPillLabel, { color: '#EF4444' }]}>❌ NOT CONNECTED</Text>
                                            <Text style={[styles.breakdownPillValue, { color: '#991B1B' }]}>{job.not_connected || 0}/{job.not_connected_total_calls || 0}</Text>
                                        </View>
                                    </View>

                                    {/* Row 3: Callback Later / No Answer (only if > 0) */}
                                    {(job.callback_later > 0 || job.no_answer > 0) && (
                                        <View style={{ flexDirection: 'row', gap: scale(8), marginBottom: scale(8) }}>
                                            <View style={[styles.breakdownPill, { flex: 1, backgroundColor: '#FFFBEB' }]}>
                                                <Text style={[styles.breakdownPillLabel, { color: '#F59E0B' }]}>🕐 CALLBACK</Text>
                                                <Text style={[styles.breakdownPillValue, { color: '#92400E' }]}>{job.callback_later || 0}/{job.callback_later_total_calls || 0}</Text>
                                            </View>
                                            <View style={[styles.breakdownPill, { flex: 1, backgroundColor: '#FFF1F2' }]}>
                                                <Text style={[styles.breakdownPillLabel, { color: '#F43F5E' }]}>📵 NO ANSWER</Text>
                                                <Text style={[styles.breakdownPillValue, { color: '#9F1239' }]}>{job.no_answer || 0}/{job.no_answer_total_calls || 0}</Text>
                                            </View>
                                        </View>
                                    )}

                                    {/* Screening Section */}
                                    <View style={{ backgroundColor: '#F8FAFC', borderRadius: scale(12), padding: scale(10), marginBottom: scale(8) }}>
                                        <Text style={{ fontSize: scale(10), fontWeight: '800', color: '#64748B', marginBottom: scale(8), letterSpacing: 0.5 }}>📋 SCREENING</Text>
                                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: scale(6) }}>
                                            <View style={[styles.breakdownPill, { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0' }]}>
                                                <Text style={styles.breakdownPillLabel}>DONE</Text>
                                                <Text style={styles.breakdownPillValue}>{job?.screening?.total_done || 0}</Text>
                                            </View>
                                            <View style={[styles.breakdownPill, { backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A' }]}>
                                                <Text style={[styles.breakdownPillLabel, { color: '#F59E0B' }]}>PENDING</Text>
                                                <Text style={[styles.breakdownPillValue, { color: '#92400E' }]}>{job?.screening?.pending || 0}</Text>
                                            </View>
                                            <View style={[styles.breakdownPill, { backgroundColor: '#F0FDF4', borderWidth: 1, borderColor: '#BBF7D0' }]}>
                                                <Text style={[styles.breakdownPillLabel, { color: '#10B981' }]}>SHORTLISTED</Text>
                                                <Text style={[styles.breakdownPillValue, { color: '#166534' }]}>{job?.screening?.shortlisted || 0}</Text>
                                            </View>
                                            <View style={[styles.breakdownPill, { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' }]}>
                                                <Text style={[styles.breakdownPillLabel, { color: '#EF4444' }]}>REJECTED</Text>
                                                <Text style={[styles.breakdownPillValue, { color: '#991B1B' }]}>{job?.screening?.rejected || 0}</Text>
                                            </View>
                                        </View>
                                    </View>

                                    {/* Connected Breakdown Sub-section */}
                                    {/* {job.connected_breakdown && (
                                        <View style={{ backgroundColor: '#F0FDF4', borderRadius: scale(12), padding: scale(10), marginBottom: scale(8) }}>
                                            <Text style={{ fontSize: scale(10), fontWeight: '800', color: '#059669', marginBottom: scale(8), letterSpacing: 0.5 }}>🔗 CONNECTED BREAKDOWN</Text>
                                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: scale(6) }}>
                                                <View style={[styles.breakdownPill, { backgroundColor: '#FFFFFF' }]}>
                                                    <Text style={styles.breakdownPillLabel}>SCR. DONE</Text>
                                                    <Text style={styles.breakdownPillValue}>{job.connected_breakdown?.screening_done || 0}</Text>
                                                </View>
                                                <View style={[styles.breakdownPill, { backgroundColor: '#FFFBEB' }]}>
                                                    <Text style={[styles.breakdownPillLabel, { color: '#F59E0B' }]}>SCR. PENDING</Text>
                                                    <Text style={[styles.breakdownPillValue, { color: '#92400E' }]}>{job.connected_breakdown?.screening_pending || 0}</Text>
                                                </View>
                                                <View style={[styles.breakdownPill, { backgroundColor: '#EEF2FF' }]}>
                                                    <Text style={[styles.breakdownPillLabel, { color: '#6366F1' }]}>SHORTLISTED</Text>
                                                    <Text style={[styles.breakdownPillValue, { color: '#3730A3' }]}>{job.connected_breakdown?.screening_shortlisted || 0}</Text>
                                                </View>
                                                <View style={[styles.breakdownPill, { backgroundColor: '#FEF2F2' }]}>
                                                    <Text style={[styles.breakdownPillLabel, { color: '#EF4444' }]}>REJECTED</Text>
                                                    <Text style={[styles.breakdownPillValue, { color: '#991B1B' }]}>{job.connected_breakdown?.screening_rejected || 0}</Text>
                                                </View>
                                            </View>
                                        </View>
                                    )} */}

                                    {/* Interviews Row */}
                                    <View style={{ flexDirection: 'row', gap: scale(8) }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(4), backgroundColor: '#EEF2FF', paddingHorizontal: scale(10), paddingVertical: scale(6), borderRadius: scale(10) }}>
                                            <Ionicons name="videocam-outline" size={scale(12)} color="#6366F1" />
                                            <Text style={{ fontSize: scale(11), color: '#6366F1', fontWeight: '700' }}>Online: {job.online_scheduled || 0}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(4), backgroundColor: '#FFFBEB', paddingHorizontal: scale(10), paddingVertical: scale(6), borderRadius: scale(10) }}>
                                            <Ionicons name="location-outline" size={scale(12)} color="#F59E0B" />
                                            <Text style={{ fontSize: scale(11), color: '#F59E0B', fontWeight: '700' }}>Physical: {job.physical_scheduled || 0}</Text>
                                        </View>
                                        {job.selected > 0 && (
                                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(4), backgroundColor: '#F0FDF4', paddingHorizontal: scale(10), paddingVertical: scale(6), borderRadius: scale(10) }}>
                                                <Ionicons name="trophy-outline" size={scale(12)} color="#10B981" />
                                                <Text style={{ fontSize: scale(11), color: '#10B981', fontWeight: '700' }}>Selected: {job.selected}</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}
                </View>

                <View style={{ height: scale(100) }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    centerContainer: {
        justifyContent: 'center',
        alignItems: 'center',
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
    profileImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    profileImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#64748B',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userName: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
    userRole: { fontSize: 12, fontWeight: '700', color: '#3B82F6' },
    headerBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0bf58486',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#0bf5847d',
    },
    headerTitle: { fontSize: 12, fontWeight: '800' },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#F1F5F9',
        padding: 4,
        marginTop: 16,
        marginBottom: 12,
    },
    tabItem: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 23,
    },
    activeTabItem: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    tabText: { fontWeight: '600', color: '#64748B' },
    scrollContent: { paddingBottom: 20 },
    totalCallsCard: {
        backgroundColor: '#10B981',
        overflow: 'hidden',
        position: 'relative',
        marginBottom: 12,
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 8,
    },
    cardHeader: { marginBottom: 8 },
    cardLabel: { color: 'rgba(255,255,255,0.7)', fontWeight: '700', letterSpacing: 1 },
    cardValueRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
    cardValue: { color: '#FFFFFF', fontWeight: '800' },
    percentageBadge: { backgroundColor: 'rgba(255,255,255,0.2)' },
    percentageText: { color: '#FFFFFF', fontWeight: '700' },
    targetText: { color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
    cardIconBackground: { position: 'absolute', bottom: -20, right: -10, opacity: 0.5 },
    statsGrid: { paddingHorizontal: 16, gap: 12, marginBottom: 20 },
    statsRow: { flexDirection: 'row', gap: 14 },
    smallCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 1,
    },
    smallCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    smallCardTitle: { fontWeight: '700', color: '#64748B', letterSpacing: 0.3 },
    smallCardValue: { fontWeight: '800', color: '#1E293B', marginBottom: 8 },
    progressBarContainer: { width: '100%', backgroundColor: '#F1F5F9', borderRadius: 4, overflow: 'hidden' },
    progressBar: { height: '100%', borderRadius: 4 },
    distributionCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    distributionTitle: { fontWeight: '800', color: '#1E293B' },
    breakdownPill: {
        backgroundColor: '#F8FAFC',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 70,
    },
    breakdownPillLabel: { fontSize: 8, fontWeight: '800', color: '#94A3B8', marginBottom: 2 },
    breakdownPillValue: { fontSize: 13, fontWeight: '800', color: '#1E293B' },
    statusPill: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 12,
        minWidth: '30%',
        flexGrow: 1,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    statusLabel: {
        fontSize: 8,
        fontWeight: '800',
        color: '#94A3B8',
        marginBottom: 2,
    },
    statusValue: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1E293B',
    },
});

export default GreenlineAnalyticsScreen;
