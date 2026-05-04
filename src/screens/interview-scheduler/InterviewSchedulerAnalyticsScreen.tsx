import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    ActivityIndicator,
    Dimensions,
    Image,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { apiClient } from '../../services/api';
import { INTERVIEW_SCHEDULER_ENDPOINTS } from '../../services/api/config';
import { useResponsiveScale } from '../../hooks/responsive';

const { width } = Dimensions.get('window');

const InterviewSchedulerAnalyticsScreen = ({ navigation }: any) => {
    const { scale } = useResponsiveScale();
    const [period, setPeriod] = useState<'today' | 'weekly' | 'monthly'>('today');
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchAnalytics = useCallback(async () => {
        if (!refreshing) setLoading(true);
        try {
            const response = await apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.ANALYTICS.GET_TELECALLER_ANALYTICS, { period });
            if (response.data?.status) {
                setData(response.data);
            }
        } catch (error) {
            console.error('Error fetching telecaller analytics:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [period, refreshing]);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchAnalytics();
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.userInfo}>
                <View style={styles.profileImageContainer}>
                    <View style={styles.profileImagePlaceholder}>
                        <Ionicons name="person" size={24} color="#FFF" />
                    </View>
                </View>
                <View>
                    <Text style={styles.userName}>Analytics Dashboard</Text>
                    <Text style={styles.userRole}>INTERVIEW SCHEDULER</Text>
                </View>
            </View>
            <TouchableOpacity style={styles.headerBtn}>
                <Ionicons name="leaf" size={14} color="#059669" style={{ marginRight: 4 }} />
                <Text style={[styles.headerTitle, { color: '#059669' }]}>Greenline</Text>
            </TouchableOpacity>
        </View>
    );

    const renderTabs = () => (
        <View style={styles.tabContainer}>
            {(['today', 'weekly', 'monthly'] as const).map((tab) => (
                <TouchableOpacity
                    key={tab}
                    style={[styles.tabItem, period === tab && styles.activeTabItem]}
                    onPress={() => setPeriod(tab)}
                >
                    <Text style={[styles.tabText, period === tab && styles.activeTabText]}>
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );

    const renderOverallStats = () => {
        if (!data?.overall) return null;
        const { overall } = data;
        const connectedRate = Math.round((overall.connected / overall.total_calls) * 100) || 0;

        return (
            <View style={styles.statsSection}>
                <View style={[styles.totalCallsCard, { height: scale(140), borderRadius: scale(24), padding: scale(20) }]}>
                    <View style={styles.cardHeader}>
                        <Text style={[styles.cardLabel, { fontSize: scale(12) }]}>TOTAL CALLS</Text>
                    </View>
                    <View style={styles.cardValueRow}>
                        <Text style={[styles.cardValue, { fontSize: scale(38) }]}>{overall.total_calls}</Text>
                        <View style={[styles.percentageBadge, { paddingHorizontal: scale(8), paddingVertical: scale(4), borderRadius: scale(12) }]}>
                            <Text style={[styles.percentageText, { fontSize: scale(12) }]}>{overall.conversion_rate}</Text>
                        </View>
                    </View>
                    <Text style={[styles.targetText, { fontSize: scale(13) }]}>
                        {overall.unique_drivers} Unique drivers reached
                    </Text>
                    <View style={styles.cardIconBackground}>
                        <Ionicons name="call" size={scale(100)} color="rgba(255,255,255,0.15)" />
                    </View>
                </View>

                <View style={styles.statsGrid}>
                    <View style={styles.statsRow}>
                        <View style={[styles.smallCard, { borderRadius: scale(20), padding: scale(16) }]}>
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(11) }]}>CONNECTED</Text>
                            </View>
                            <Text style={[styles.smallCardValue, { fontSize: scale(20) }]}>{overall.connected}</Text>
                            <View style={[styles.progressBarContainer, { height: scale(6) }]}>
                                <View style={[styles.progressBar, { width: `${connectedRate}%`, backgroundColor: '#10B981' }]} />
                            </View>
                            <Text style={[styles.smallCardSubtext, { fontSize: scale(9), marginTop: scale(8) }]}>{connectedRate}% RATE</Text>
                        </View>

                        <View style={[styles.smallCard, { borderRadius: scale(20), padding: scale(16) }]}>
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="close-circle" size={16} color="#EF4444" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(11) }]}>NOT CONNECTED</Text>
                            </View>
                            <Text style={[styles.smallCardValue, { fontSize: scale(20) }]}>{overall.not_connected}</Text>
                            <View style={[styles.progressBarContainer, { height: scale(6) }]}>
                                <View style={[styles.progressBar, { width: `${100 - connectedRate}%`, backgroundColor: '#EF4444' }]} />
                            </View>
                            <Text style={[styles.smallCardSubtext, { fontSize: scale(9), marginTop: scale(8) }]}>{100 - connectedRate}% RATE</Text>
                        </View>
                    </View>

                    <View style={styles.statsRow}>
                        <View style={[styles.smallCard, { borderRadius: scale(20), padding: scale(16) }]}>
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="mic" size={16} color="#F59E0B" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(11) }]}>IVR CALLS</Text>
                            </View>
                            <Text style={[styles.smallCardValue, { fontSize: scale(20) }]}>{overall.ivr_calls}</Text>
                            <Text style={[styles.smallCardSubtext, { fontSize: scale(9) }]}>{Math.round((overall.ivr_calls / overall.total_calls) * 100)}% OF TOTAL</Text>
                        </View>

                        <View style={[styles.smallCard, { borderRadius: scale(20), padding: scale(16) }]}>
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="hand-right" size={16} color="#3B82F6" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(11) }]}>MANUAL CALLS</Text>
                            </View>
                            <Text style={[styles.smallCardValue, { fontSize: scale(20) }]}>{overall.manual_calls}</Text>
                            <Text style={[styles.smallCardSubtext, { fontSize: scale(9) }]}>{Math.round((overall.manual_calls / overall.total_calls) * 100)}% OF TOTAL</Text>
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    const renderTelecallerPerformance = () => (
        <View style={styles.telecallerSection}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Telecaller Performance</Text>
                <TouchableOpacity>
                    <Text style={styles.viewAllText}>View All</Text>
                </TouchableOpacity>
            </View>

            {data?.telecallers?.map((tc: any) => (
                <View key={tc.telecaller_id} style={[styles.distributionCard, { borderRadius: scale(24), padding: scale(20), marginBottom: scale(16) }]}>
                    <View style={styles.distributionHeader}>
                        <View style={styles.userInfoMini}>
                            <View style={[styles.avatarMini, { backgroundColor: Colors.primary }]}>
                                <Text style={styles.avatarTextMini}>{tc.telecaller_name.charAt(0)}</Text>
                            </View>
                            <View>
                                <Text style={styles.distributionTitle}>{tc.telecaller_name}</Text>
                                <Text style={styles.userEmpId}>ID: {tc.telecaller_id}</Text>
                            </View>
                        </View>
                        <View style={styles.conversionMiniBadge}>
                            <Text style={styles.conversionMiniValue}>{tc.summary.conversion_rate}</Text>
                        </View>
                    </View>

                    <View style={styles.miniStatsGrid}>
                        <View style={styles.miniStatItem}>
                            <Text style={styles.miniStatLabel}>Calls</Text>
                            <Text style={styles.miniStatValue}>{tc.summary.total_calls}</Text>
                        </View>
                        <View style={styles.miniStatItem}>
                            <Text style={styles.miniStatLabel}>Jobs</Text>
                            <Text style={styles.miniStatValue}>{tc.summary.total_jobs}</Text>
                        </View>
                        <View style={styles.miniStatItem}>
                            <Text style={styles.miniStatLabel}>Talk Time</Text>
                            <Text style={styles.miniStatValue}>{tc.summary.total_talk_time}</Text>
                        </View>
                    </View>

                    <View style={styles.callStatusSection}>
                        {[
                            { label: 'Connected', key: 'connected', color: '#10B981' },
                            { label: 'Not Connected', key: 'not_connected', color: '#EF4444' },
                            { label: 'Callback Later', key: 'callback_later', color: '#F59E0B' },
                        ].map((status) => (
                            <View key={status.key} style={styles.statusRow}>
                                <View style={styles.statusLabelRow}>
                                    <Text style={styles.statusLabel}>{status.label}</Text>
                                    <Text style={styles.statusValue}>
                                        {tc.call_status[status.key].count} ({tc.call_status[status.key].percentage}%)
                                    </Text>
                                </View>
                                <View style={[styles.statusProgressBarBg, { height: scale(6) }]}>
                                    <View
                                        style={[
                                            styles.statusProgressBarFill,
                                            {
                                                width: `${tc.call_status[status.key].percentage}%`,
                                                backgroundColor: status.color
                                            }
                                        ]}
                                    />
                                </View>
                            </View>
                        ))}
                    </View>

                    <View style={styles.chartContainer}>
                        <Text style={styles.chartLabel}>Weekly Performance (Calls)</Text>
                        <View style={styles.barChart}>
                            {tc.weekly_performance.map((day: any, idx: number) => {
                                const maxVal = Math.max(...tc.weekly_performance.map((d: any) => d.total), 1);
                                const barHeight = (day.total / maxVal) * scale(40);
                                return (
                                    <View key={idx} style={styles.chartBarCol}>
                                        <View style={[styles.chartBar, { height: barHeight, backgroundColor: day.total > 0 ? Colors.primary : '#E2E8F0' }]} />
                                        <Text style={styles.chartDayText}>{day.day}</Text>
                                    </View>
                                );
                            })}
                        </View>
                    </View>

                    <TouchableOpacity style={[styles.detailButton, { borderRadius: scale(15), paddingVertical: scale(12), marginTop: scale(16) }]}>
                        <Text style={styles.detailButtonText}>View Detailed Report</Text>
                    </TouchableOpacity>
                </View>
            ))}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            {renderHeader()}

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <View style={{ paddingHorizontal: 16 }}>
                    {renderTabs()}
                </View>

                {loading && !data ? (
                    <View style={[styles.centerContainer, { height: 400 }]}>
                        <ActivityIndicator size="large" color={Colors.primary} />
                    </View>
                ) : (
                    <>
                        {renderOverallStats()}
                        {renderTelecallerPerformance()}
                    </>
                )}

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9FAFB' },
    centerContainer: { justifyContent: 'center', alignItems: 'center' },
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
    userInfo: { flexDirection: 'row', alignItems: 'center' },
    profileImageContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#E2E8F0',
        marginRight: 10,
        overflow: 'hidden',
    },
    profileImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#64748B',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userName: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
    userRole: { fontSize: 12, fontWeight: '700', color: '#3B82F6' },
    userEmpId: { fontSize: 11, color: '#64748B' },
    headerBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#D1FAE5',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#A7F3D0',
    },
    headerTitle: { fontSize: 12, fontWeight: '800' },

    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#F1F5F9',
        padding: 4,
        marginTop: 16,
        marginBottom: 12,
        borderRadius: 25,
    },
    tabItem: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 10,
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
    activeTabText: { color: Colors.primary },

    scrollContent: { paddingBottom: 20 },
    statsSection: { paddingHorizontal: 16 },
    totalCallsCard: {
        backgroundColor: Colors.primary,
        overflow: 'hidden',
        position: 'relative',
        marginBottom: 12,
        shadowColor: Colors.primary,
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

    statsGrid: { gap: 12, marginBottom: 20 },
    statsRow: { flexDirection: 'row', gap: 12 },
    smallCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    smallCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    smallCardTitle: { fontWeight: '600', color: '#64748B' },
    smallCardValue: { fontWeight: '800', color: '#1E293B', marginBottom: 12 },
    progressBarContainer: { width: '100%', backgroundColor: '#F1F5F9', borderRadius: 3, overflow: 'hidden' },
    progressBar: { height: '100%', borderRadius: 3 },
    smallCardSubtext: { fontWeight: '700', color: '#94A3B8', letterSpacing: 0.5 },

    telecallerSection: { paddingHorizontal: 16 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    sectionTitle: { fontSize: 18, fontWeight: '800', color: '#1E293B' },
    viewAllText: { fontSize: 13, fontWeight: '700', color: Colors.primary },

    distributionCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    distributionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    userInfoMini: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    avatarMini: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    avatarTextMini: { color: '#FFF', fontSize: 18, fontWeight: '800' },
    distributionTitle: { fontWeight: '800', color: '#1E293B', fontSize: 15 },
    conversionMiniBadge: { backgroundColor: '#F0FDF4', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    conversionMiniValue: { color: '#10B981', fontWeight: '800', fontSize: 12 },

    miniStatsGrid: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, marginBottom: 12 },
    miniStatItem: { alignItems: 'center', flex: 1 },
    miniStatLabel: { fontSize: 10, fontWeight: '600', color: '#94A3B8', marginBottom: 2 },
    miniStatValue: { fontSize: 14, fontWeight: '800', color: '#1E293B' },

    callStatusSection: { gap: 10, marginBottom: 16 },
    statusRow: {},
    statusLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    statusLabel: { fontSize: 11, fontWeight: '700', color: '#64748B' },
    statusValue: { fontSize: 11, fontWeight: '800', color: '#1E293B' },
    statusProgressBarBg: { width: '100%', backgroundColor: '#F1F5F9', borderRadius: 3, overflow: 'hidden' },
    statusProgressBarFill: { height: '100%', borderRadius: 3 },

    chartContainer: { borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 16 },
    chartLabel: { fontSize: 11, fontWeight: '700', color: '#64748B', marginBottom: 12 },
    barChart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 50 },
    chartBarCol: { alignItems: 'center', width: (width - 100) / 7 },
    chartBar: { width: 8, borderRadius: 4 },
    chartDayText: { fontSize: 9, fontWeight: '700', color: '#94A3B8', marginTop: 6 },

    detailButton: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center' },
    detailButtonText: { fontWeight: '700', color: Colors.primary },
});

export default InterviewSchedulerAnalyticsScreen;
