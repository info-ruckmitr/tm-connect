import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    StatusBar,
    ActivityIndicator,
    LayoutAnimation,
    Platform,
    UIManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { interviewSchedulerApi } from '../../services/api';

if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

interface CallCountSummary {
    total_jobs: number;
    total_calls: number;
    drivers_required: number;
    call_channels: {
        ivr: number;
        manual: number;
    };
    call_status_summary: {
        connected: number;
        not_connected: number;
        callback_later: number;
        others: number;
    };
    recorded_calls: number;
    driver_status_summary: {
        total_selected: number;
        total_not_selected: number;
        total_rejected: number;
        total_applications: number;
    };
}

interface JobCallData {
    job_id: string;
    job_title: string;
    job_location: string;
    transporter: {
        id: number;
        name: string;
        mobile: string;
        unique_id: string;
    };
    hiring: {
        drivers_required: number;
        selected: number;
        not_selected: number;
        rejected: number;
        total_applications: number;
        vacancy_remaining: number;
        is_filled: boolean;
    };
    total_calls: number;
    unique_callers: number;
    call_channels: {
        ivr: number;
        manual: number;
    };
    call_status_summary: {
        connected: number;
        not_connected: number;
        callback_later: number;
        others: number;
    };
    recorded_calls: number;
    last_call_at: string;
}

const InterviewSchedulerCallHistory = ({ navigation }: any) => {
    const [jobs, setJobs] = useState<JobCallData[]>([]);
    const [summary, setSummary] = useState<CallCountSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
    const [cursor, setCursor] = useState<number | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    const fetchHistory = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else if (!jobs.length) {
                setLoading(true);
            }

            const response = await interviewSchedulerApi.callManagement.getCallsCountByJob({
                cursor: isRefresh ? undefined : (cursor || undefined)
            });

            if (response.success && response.data) {
                const newData = response.data.data || [];
                if (isRefresh) {
                    setJobs(newData);
                } else {
                    setJobs(prev => [...prev, ...newData]);
                }

                // Only update summary on first load or refresh
                if (isRefresh || !summary) {
                    setSummary(response.data.summary || null);
                }

                setCursor(response.data.pagination?.next_cursor || null);
                setHasMore(response.data.pagination?.has_more || false);
            }
        } catch (error) {
            console.error('Error fetching call history:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [cursor, jobs.length, summary]);

    useEffect(() => {
        fetchHistory();
    }, []); // Only on mount

    const handleRefresh = () => {
        setCursor(null);
        fetchHistory(true);
    };

    const handleLoadMore = () => {
        if (hasMore && !loadingMore && !loading && !refreshing) {
            setLoadingMore(true);
            fetchHistory();
        }
    };

    const toggleExpand = (jobId: string) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedJobId(expandedJobId === jobId ? null : jobId);
    };

    const renderKPI = () => {
        if (!summary) return null;

        return (
            <View style={styles.kpiContainer}>
                <View style={styles.kpiRow}>
                    <View style={styles.kpiCard}>
                        <Text style={styles.kpiLabel}>Total Jobs</Text>
                        <Text style={styles.kpiValue}>{summary.total_jobs}</Text>
                    </View>
                    <View style={styles.kpiCard}>
                        <Text style={styles.kpiLabel}>Drivers Required</Text>
                        <Text style={[styles.kpiValue, { color: Colors.primary }]}>{summary.drivers_required}</Text>
                    </View>
                </View>

                <View style={styles.sectionTitleContainer}>
                    <Text style={styles.sectionTitle}>Call Summary</Text>
                    <View style={styles.sectionBadge}>
                        <Text style={styles.sectionBadgeText}>Total: {summary.total_calls}</Text>
                    </View>
                </View>

                <View style={styles.kpiRow}>
                    <View style={styles.kpiCardSmall}>
                        <Text style={styles.kpiLabelSmall}>IVR</Text>
                        <Text style={styles.kpiValueSmall}>{summary.call_channels.ivr}</Text>
                    </View>
                    <View style={styles.kpiCardSmall}>
                        <Text style={styles.kpiLabelSmall}>Manual</Text>
                        <Text style={styles.kpiValueSmall}>{summary.call_channels.manual}</Text>
                    </View>
                    <View style={styles.kpiCardSmall}>
                        <Text style={styles.kpiLabelSmall}>Recorded</Text>
                        <Text style={styles.kpiValueSmall}>{summary.recorded_calls}</Text>
                    </View>
                </View>

                <View style={styles.statusGrid}>
                    <View style={styles.statusItem}>
                        <View style={[styles.statusDot, { backgroundColor: '#10B981' }]} />
                        <Text style={styles.statusLabel}>Connected: {summary.call_status_summary.connected}</Text>
                    </View>
                    <View style={styles.statusItem}>
                        <View style={[styles.statusDot, { backgroundColor: '#EF4444' }]} />
                        <Text style={styles.statusLabel}>Not Connected: {summary.call_status_summary.not_connected}</Text>
                    </View>
                    <View style={styles.statusItem}>
                        <View style={[styles.statusDot, { backgroundColor: '#F59E0B' }]} />
                        <Text style={styles.statusLabel}>Callback: {summary.call_status_summary.callback_later}</Text>
                    </View>
                    <View style={styles.statusItem}>
                        <View style={[styles.statusDot, { backgroundColor: '#64748B' }]} />
                        <Text style={styles.statusLabel}>Others: {summary.call_status_summary.others}</Text>
                    </View>
                </View>

                <View style={[styles.divider, { marginVertical: 16 }]} />

                <View style={styles.sectionTitleContainer}>
                    <Text style={styles.sectionTitle}>Hiring Summary</Text>
                    <View style={[styles.sectionBadge, { backgroundColor: '#E0E7FF' }]}>
                        <Text style={[styles.sectionBadgeText, { color: '#4338CA' }]}>Apps: {summary.driver_status_summary.total_applications}</Text>
                    </View>
                </View>

                <View style={styles.hiringGrid}>
                    <View style={[styles.hiringCard, { backgroundColor: '#ECFDF5' }]}>
                        <Text style={[styles.hiringLabel, { color: '#059669' }]}>Selected</Text>
                        <Text style={[styles.hiringValue, { color: '#047857' }]}>{summary.driver_status_summary.total_selected}</Text>
                    </View>
                    <View style={[styles.hiringCard, { backgroundColor: '#FFF7ED' }]}>
                        <Text style={[styles.hiringLabel, { color: '#D97706' }]}>Not Selected</Text>
                        <Text style={[styles.hiringValue, { color: '#B45309' }]}>{summary.driver_status_summary.total_not_selected}</Text>
                    </View>
                    <View style={[styles.hiringCard, { backgroundColor: '#FEF2F2' }]}>
                        <Text style={[styles.hiringLabel, { color: '#DC2626' }]}>Rejected</Text>
                        <Text style={[styles.hiringValue, { color: '#B91C1C' }]}>{summary.driver_status_summary.total_rejected}</Text>
                    </View>
                </View>
            </View>
        );
    };

    const renderJobItem = ({ item }: { item: JobCallData }) => {
        const isExpanded = expandedJobId === item.job_id;

        return (
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => toggleExpand(item.job_id)}
                style={styles.jobCard}
            >
                <View style={styles.jobHeader}>
                    <View style={{ flex: 1 }}>
                        <View style={styles.jobTitleRow}>
                            <Text style={styles.transporterName}>{item.transporter.name}</Text>
                            {item.hiring.is_filled && (
                                <View style={styles.filledBadge}>
                                    <Text style={styles.filledBadgeText}>Filled</Text>
                                </View>
                            )}
                        </View>
                        <View style={styles.subHeaderRow}>
                            <Text style={styles.transporterId}>{item.transporter.unique_id}</Text>
                            <View style={styles.locationContainer}>
                                <Ionicons name="location-outline" size={10} color="#64748B" />
                                <Text style={styles.locationText}>{item.job_location}</Text>
                            </View>
                        </View>
                        <Text style={styles.jobTitle} numberOfLines={isExpanded ? undefined : 1}>
                            {item.job_title}
                        </Text>
                    </View>
                    <View style={styles.callStatsBadge}>
                        <Text style={styles.callStatsText}>
                            {item.unique_callers}/{item.total_calls}
                        </Text>
                        <Ionicons
                            name={isExpanded ? "chevron-up" : "chevron-down"}
                            size={16}
                            color="#64748B"
                            style={{ marginLeft: 4 }}
                        />
                    </View>
                </View>

                {isExpanded && (
                    <View style={styles.expandedContent}>
                        <View style={styles.divider} />

                        <View style={styles.lastCallContainer}>
                            <Ionicons name="id-card-outline" size={14} color="#5194f2ff" />
                            <Text style={styles.lastCallText}>Job ID: {item.job_id}</Text>
                        </View>
                        <View style={styles.sectionHeader}>
                            <Ionicons name="people-outline" size={14} color={Colors.primary} />
                            <Text style={styles.sectionLabelText}>Hiring Progress</Text>
                        </View>

                        <View style={styles.detailRow}>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Required</Text>
                                <Text style={styles.detailValue}>{item.hiring.drivers_required}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Selected</Text>
                                <Text style={[styles.detailValue, { color: '#10B981' }]}>{item.hiring.selected}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Rejected</Text>
                                <Text style={[styles.detailValue, { color: '#EF4444' }]}>{item.hiring.rejected}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Vacancy</Text>
                                <Text style={[styles.detailValue, { color: Colors.primary }]}>{item.hiring.vacancy_remaining}</Text>
                            </View>
                        </View>

                        <View style={[styles.divider, { marginVertical: 12 }]} />

                        <View style={styles.sectionHeader}>
                            <Ionicons name="call-outline" size={14} color={Colors.primary} />
                            <Text style={styles.sectionLabelText}>Call Details</Text>
                        </View>

                        <View style={styles.detailRow}>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>IVR</Text>
                                <Text style={styles.detailValue}>{item.call_channels.ivr}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Manual</Text>
                                <Text style={styles.detailValue}>{item.call_channels.manual}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Connected</Text>
                                <Text style={[styles.detailValue, { color: '#10B981' }]}>{item.call_status_summary.connected}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Not Conn.</Text>
                                <Text style={[styles.detailValue, { color: '#EF4444' }]}>{item.call_status_summary.not_connected}</Text>
                            </View>
                        </View>

                        <View style={styles.lastCallContainer}>
                            <Ionicons name="time-outline" size={14} color="#64748B" />
                            <Text style={styles.lastCallText}>Last Call: {item.last_call_at}</Text>
                        </View>

                        <View style={styles.actionContainer}>
                            <TouchableOpacity
                                style={styles.viewDetailsButton}
                                onPress={() => navigation.navigate('JobCallLogs', { jobId: item.job_id, jobTitle: item.job_title })}
                            >
                                <Text style={styles.viewDetailsText}>View All Call Logs</Text>
                                <Ionicons name="arrow-forward" size={14} color="#FFF" />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#0F172A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Call History by Job</Text>
            </View>

            {loading && !refreshing ? (
                <View style={styles.centerContainer}><ActivityIndicator size="large" color={Colors.primary} /></View>
            ) : (
                <FlatList
                    data={jobs}
                    keyExtractor={item => item.job_id}
                    ListHeaderComponent={renderKPI}
                    renderItem={renderJobItem}
                    contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                    onRefresh={handleRefresh}
                    refreshing={refreshing}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={loadingMore ? <ActivityIndicator size="small" color={Colors.primary} style={{ marginVertical: 20 }} /> : null}
                    ListEmptyComponent={<Text style={styles.emptyText}>No recent calls</Text>}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9'
    },
    backButton: { marginRight: 12 },
    headerTitle: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    // KPI Styles
    kpiContainer: { backgroundColor: '#FFF', padding: 16, borderRadius: 20, marginBottom: 20, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 15 },
    kpiRow: { flexDirection: 'row', justifyContent: 'space-between' },
    kpiCard: { flex: 0.48, backgroundColor: '#F1F5F9', padding: 12, borderRadius: 12, alignItems: 'center' },
    kpiLabel: { fontSize: 12, color: '#64748B', fontWeight: '600', marginBottom: 4 },
    kpiValue: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
    kpiCardSmall: { flex: 0.3, backgroundColor: '#F8FAFC', padding: 8, borderRadius: 10, alignItems: 'center' },
    kpiLabelSmall: { fontSize: 10, color: '#94A3B8', fontWeight: '600' },
    kpiValueSmall: { fontSize: 14, fontWeight: '700', color: '#334155' },
    statusGrid: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    statusItem: { width: '48%', flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
    statusLabel: { fontSize: 11, color: '#475569', fontWeight: '500' },

    // Section Styles
    sectionTitleContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 12 },
    sectionTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
    sectionBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    sectionBadgeText: { fontSize: 10, fontWeight: '700', color: '#64748B' },

    // Hiring Grid Styles
    hiringGrid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
    hiringCard: { flex: 0.31, padding: 10, borderRadius: 10, alignItems: 'center' },
    hiringLabel: { fontSize: 9, fontWeight: '600', marginBottom: 2 },
    hiringValue: { fontSize: 15, fontWeight: '800' },

    // Job Card Styles
    jobCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0', overflow: 'hidden' },
    jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    jobTitleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
    transporterName: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
    filledBadge: { backgroundColor: '#10B981', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4, marginLeft: 8 },
    filledBadgeText: { fontSize: 9, fontWeight: '800', color: '#FFF', textTransform: 'uppercase' },
    subHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
    transporterId: { fontSize: 11, color: Colors.primary, fontWeight: '600' },
    locationContainer: { flexDirection: 'row', alignItems: 'center', marginLeft: 10 },
    locationText: { fontSize: 10, color: '#64748B', marginLeft: 2, fontWeight: '500' },
    jobTitle: { fontSize: 13, color: '#475569', lineHeight: 18 },
    callStatsBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    callStatsText: { fontSize: 12, fontWeight: '700', color: '#334155' },

    // Expanded Content
    expandedContent: { marginTop: 12 },
    divider: { height: 1, backgroundColor: '#F1F5F9' },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    sectionLabelText: { fontSize: 11, fontWeight: '700', color: '#475569', marginLeft: 6 },
    detailRow: { flexDirection: 'row', justifyContent: 'space-between' },
    detailItem: { flex: 1, alignItems: 'center' },
    detailLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '600', marginBottom: 2 },
    detailValue: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
    lastCallContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 12, backgroundColor: '#F8FAFC', padding: 8, borderRadius: 8 },
    lastCallText: { fontSize: 11, color: '#64748B', marginLeft: 6 },
    transporterContact: { marginTop: 12 },
    actionContainer: { marginTop: 16 },
    viewDetailsButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.primary,
        paddingVertical: 10,
        borderRadius: 10,
        elevation: 2,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4
    },
    viewDetailsText: { fontSize: 13, fontWeight: '700', color: '#FFF', marginRight: 8 },
    contactInfo: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
    contactText: { fontSize: 11, color: '#334155', marginLeft: 6, fontWeight: '600' },

    emptyText: { textAlign: 'center', marginTop: 40, color: '#64748B' },
});

export default InterviewSchedulerCallHistory;
