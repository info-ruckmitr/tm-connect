import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    StatusBar,
    Image,
    Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { interviewSchedulerApi } from '../../services/api';
import { API_CONFIG } from '../../services/api/config';

interface Transporter {
    id: number;
    name: string;
    mobile: string;
    unique_id: string;
}

interface Hiring {
    drivers_required: number;
    selected: number;
    not_selected: number;
    rejected: number;
    total_applications: number;
    vacancy_remaining: number;
    is_filled: boolean;
}

interface JobDetails {
    job_id: string;
    job_title: string;
    job_location: string;
    salary_range: string;
    experience: string;
    license_type: string;
    transporter: Transporter;
    hiring: Hiring;
}

interface CallSummary {
    total_calls: number;
    unique_callers: number;
    total_talk_time: string;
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
}

interface CallLog {
    id: number;
    call_type: 'ivr' | 'manual';
    call_status: string | null;
    call_feedback: string | null;
    call_remarks: string | null;
    call_duration: string | null;
    process: string;
    call_recording: string | null;
    call_start_time: string;
    created_at: string;
    last_updated: string;
    driver: {
        id: number;
        tm_id: string;
        name: string;
        mobile: string;
        images: string;
        state: string;
        age: number;
        experience: string;
        income: string;
        match_status: string | null;
    };
}

const InterviewSchedulerJobCallLogsScreen = ({ navigation, route }: any) => {
    const { jobId } = route.params;
    const [job, setJob] = useState<JobDetails | null>(null);
    const [summary, setSummary] = useState<CallSummary | null>(null);
    const [logs, setLogs] = useState<CallLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [cursor, setCursor] = useState<number | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    const fetchLogs = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else if (!logs.length) {
                setLoading(true);
            }

            const response = await interviewSchedulerApi.callManagement.getCallHistoryByJob({
                job_id: jobId,
                cursor: isRefresh ? undefined : (cursor || undefined)
            });

            if (response.success && response.data) {
                const newData = response.data.data || [];
                if (isRefresh) {
                    setLogs(newData);
                    setJob(response.data.job);
                    setSummary(response.data.summary);
                } else {
                    setLogs(prev => [...prev, ...newData]);
                }
                setCursor(response.data.pagination?.next_cursor || null);
                setHasMore(response.data.pagination?.has_more || false);
            }
        } catch (error) {
            console.error('Error fetching logs:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [jobId, cursor, logs.length]);

    useEffect(() => {
        fetchLogs();
    }, []);

    const handleRefresh = () => {
        setCursor(null);
        fetchLogs(true);
    };

    const handleLoadMore = () => {
        if (hasMore && !loadingMore && !loading && !refreshing) {
            setLoadingMore(true);
            fetchLogs();
        }
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="#0F172A" />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle} numberOfLines={1}>Job Call History</Text>
                <Text style={styles.headerSubtitle}>{jobId}</Text>
            </View>
        </View>
    );

    const renderJobInfo = () => {
        if (!job) return null;
        return (
            <View style={styles.jobInfoCard}>
                <View style={styles.jobTitleRow}>
                    <Text style={styles.jobTitleText}>{job.job_title}</Text>
                </View>

                <View style={styles.locationBadge}>
                    <Ionicons name="location" size={12} color="#64748B" />
                    <Text style={styles.locationText}>{job.job_location}</Text>
                </View>

                <View style={styles.jobDetailsGrid}>
                    <View style={styles.jobDetailItem}>
                        <Text style={styles.jobDetailLabel}>Salary</Text>
                        <Text style={styles.jobDetailValue}>₹{job.salary_range}</Text>
                    </View>
                    <View style={styles.jobDetailItem}>
                        <Text style={styles.jobDetailLabel}>Exp.</Text>
                        <Text style={styles.jobDetailValue}>{job.experience} Yrs</Text>
                    </View>
                    <View style={styles.jobDetailItem}>
                        <Text style={styles.jobDetailLabel}>License</Text>
                        <Text style={[styles.jobDetailValue, { textTransform: 'uppercase' }]}>{job.license_type}</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.hiringStatsRow}>
                    <View style={styles.hiringStat}>
                        <Text style={styles.hiringStatLabel}>Req</Text>
                        <Text style={styles.hiringStatValue}>{job.hiring.drivers_required}</Text>
                    </View>
                    <View style={styles.hiringStat}>
                        <Text style={styles.hiringStatLabel}>Selected</Text>
                        <Text style={[styles.hiringStatValue, { color: '#10B981' }]}>{job.hiring.selected}</Text>
                    </View>
                    <View style={styles.hiringStat}>
                        <Text style={styles.hiringStatLabel}>Rejected</Text>
                        <Text style={[styles.hiringStatValue, { color: '#EF4444' }]}>{job.hiring.rejected}</Text>
                    </View>
                    <View style={styles.hiringStat}>
                        <Text style={styles.hiringStatLabel}>Vacancy</Text>
                        <Text style={[styles.hiringStatValue, { color: Colors.primary }]}>{job.hiring.vacancy_remaining}</Text>
                    </View>
                </View>
            </View>
        );
    };

    const renderStats = () => {
        if (!summary || !job) return null;
        return (
            <View style={styles.statsScrollContainer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.statsRow}
                >
                    <View style={[styles.statCard, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' }]}>
                        <View style={[styles.statIconBox, { backgroundColor: '#3B82F6' }]}>
                            <Ionicons name="briefcase" size={18} color="#FFF" />
                        </View>
                        <View>
                            <Text style={styles.statValue}>{job.hiring.drivers_required}</Text>
                            <Text style={styles.statLabel}>Drivers Req.</Text>
                        </View>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: '#F0FDF4', borderColor: '#DCFCE7' }]}>
                        <View style={[styles.statIconBox, { backgroundColor: '#10B981' }]}>
                            <Ionicons name="call" size={18} color="#FFF" />
                        </View>
                        <View>
                            <Text style={styles.statValue}>
                                {summary.unique_callers}/{summary.total_calls}
                            </Text>
                            <Text style={styles.statLabel}>Total Calls</Text>
                        </View>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: '#FFFBEB', borderColor: '#FEF3C7' }]}>
                        <View style={[styles.statIconBox, { backgroundColor: '#F59E0B' }]}>
                            <Ionicons name="time" size={18} color="#FFF" />
                        </View>
                        <View>
                            <Text style={[styles.statValue, { fontSize: 18 }]}>{summary.total_talk_time}</Text>
                            <Text style={styles.statLabel}>Talk Time</Text>
                        </View>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                        <View style={[styles.statIconBox, { backgroundColor: '#059669' }]}>
                            <Ionicons name="checkmark-circle" size={18} color="#FFF" />
                        </View>
                        <View>
                            <Text style={styles.statValue}>{summary.call_status_summary.connected}</Text>
                            <Text style={styles.statLabel}>Connected</Text>
                        </View>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE' }]}>
                        <View style={[styles.statIconBox, { backgroundColor: '#6366F1' }]}>
                            <Ionicons name="mic" size={18} color="#FFF" />
                        </View>
                        <View>
                            <Text style={styles.statValue}>{summary.recorded_calls}</Text>
                            <Text style={styles.statLabel}>Recorded</Text>
                        </View>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}>
                        <View style={[styles.statIconBox, { backgroundColor: '#EF4444' }]}>
                            <Ionicons name="close-circle" size={18} color="#FFF" />
                        </View>
                        <View>
                            <Text style={[styles.statValue, { color: '#DC2626' }]}>{summary.call_status_summary.not_connected}</Text>
                            <Text style={styles.statLabel}>Not Conn.</Text>
                        </View>
                    </View>
                </ScrollView>
            </View>
        );
    };

    const renderLogItem = ({ item }: { item: CallLog }) => {
        const getStatusColor = (status: string | null) => {
            if (!status) return '#64748B';
            switch (status.toLowerCase()) {
                case 'connected': return '#10B981';
                case 'not_connected': return '#EF4444';
                case 'callback_later': return '#F59E0B';
                default: return '#64748B';
            }
        };

        return (
            <View style={styles.logCard}>
                <View style={styles.logHeader}>
                    <View style={styles.driverInfo}>
                        <Image
                            source={{ uri: `${API_CONFIG.IMAGE_BASE_URL}${item.driver.images}` }}
                            style={styles.driverImage}
                        />
                        <View style={{ marginLeft: 10 }}>
                            <Text style={styles.driverName}>{item.driver.name}</Text>
                            <Text style={styles.driverTmId}>{item.driver.tm_id}</Text>
                        </View>
                    </View>
                    <View style={[styles.typeBadge, { backgroundColor: item.call_type === 'ivr' ? '#E0E7FF' : '#FEF3C7' }]}>
                        <Text style={[styles.typeText, { color: item.call_type === 'ivr' ? '#4338CA' : '#92400E' }]}>
                            {item.call_type.toUpperCase()}
                        </Text>
                    </View>
                </View>

                <View style={styles.logBody}>
                    <View style={styles.statusRow}>
                        <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(item.call_status) }]} />
                        <Text style={[styles.statusText, { color: getStatusColor(item.call_status) }]}>
                            {(item.call_status || 'Unknown').replace('_', ' ').toUpperCase()}
                        </Text>
                        <Text style={styles.durationText}>• {item.call_duration || '0s'}</Text>
                    </View>

                    <Text style={styles.feedbackText}>{item.call_feedback}</Text>
                    {item.call_remarks && (
                        <View style={styles.remarksBox}>
                            <Text style={styles.remarksText}>{item.call_remarks}</Text>
                        </View>
                    )}

                    <View style={styles.driverMetaRow}>
                        <Text style={styles.metaText}>{item.driver.state} • {item.driver.age} Yrs • {item.driver.experience}</Text>
                        <Text style={styles.metaText}>Income: {item.driver.income}</Text>
                    </View>

                    <View style={styles.logFooter}>
                        <View style={styles.timeInfo}>
                            <Ionicons name="time-outline" size={12} color="#94A3B8" />
                            <Text style={styles.timeText}>{item.call_start_time}</Text>
                        </View>
                        {item.call_recording && (
                            <TouchableOpacity
                                style={styles.recordingButton}
                                onPress={() => Linking.openURL(item.call_recording!)}
                            >
                                <Ionicons name="play-circle" size={18} color={Colors.primary} />
                                <Text style={styles.recordingText}>Play Recording</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>
        );
    };

    const headerComponent = useMemo(() => (
        <View>
            {renderStats()}
            <Text style={styles.listTitle}>Recent Call Logs</Text>
        </View>
    ), [job, summary]);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
            {renderHeader()}

            {loading && !refreshing ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={logs}
                    keyExtractor={item => item.id.toString()}
                    ListHeaderComponent={headerComponent}
                    renderItem={renderLogItem}
                    contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                    onRefresh={handleRefresh}
                    refreshing={refreshing}
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={loadingMore ? <ActivityIndicator size="small" color={Colors.primary} style={{ marginVertical: 20 }} /> : null}
                    ListEmptyComponent={<Text style={styles.emptyText}>No call logs found for this job</Text>}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    backButton: { marginRight: 16 },
    headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
    headerSubtitle: { fontSize: 12, color: '#64748B', fontWeight: '500' },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    // Job Info Card
    jobInfoCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 16, marginBottom: 16, borderLeftWidth: 4, borderLeftColor: Colors.primary, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10 },
    jobTitleRow: { marginBottom: 8 },
    jobTitleText: { fontSize: 15, fontWeight: '700', color: '#1E293B', lineHeight: 22 },
    locationBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginBottom: 12 },
    locationText: { fontSize: 11, color: '#64748B', marginLeft: 4, fontWeight: '600' },
    jobDetailsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
    jobDetailItem: { flex: 1 },
    jobDetailLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '600', marginBottom: 2 },
    jobDetailValue: { fontSize: 13, fontWeight: '700', color: '#334155' },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 12 },
    hiringStatsRow: { flexDirection: 'row', justifyContent: 'space-between' },
    hiringStat: { alignItems: 'center' },
    hiringStatLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '600' },
    hiringStatValue: { fontSize: 14, fontWeight: '800', color: '#1E293B' },

    // Stats Row
    statsScrollContainer: { paddingVertical: 10, backgroundColor: 'transparent' },
    statsRow: { paddingHorizontal: 4, gap: 12 },
    statCard: { width: 140, padding: 16, borderRadius: 20, borderWidth: 1, justifyContent: 'space-between' },
    statIconBox: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    statValue: { fontSize: 22, fontWeight: '800', color: '#1E293B' },
    statLabel: { fontSize: 12, fontWeight: '600', color: '#64748B' },

    listTitle: { fontSize: 16, fontWeight: '800', color: '#1E293B', marginBottom: 12, marginLeft: 4 },

    // Log Card
    logCard: { backgroundColor: '#FFF', borderRadius: 16, marginBottom: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#F1F5F9' },
    logHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, backgroundColor: '#F8FAFC', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    driverInfo: { flexDirection: 'row', alignItems: 'center' },
    driverImage: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#E2E8F0' },
    driverName: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
    driverTmId: { fontSize: 11, color: Colors.primary, fontWeight: '600' },
    typeBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    typeText: { fontSize: 9, fontWeight: '800' },

    logBody: { padding: 12 },
    statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    statusIndicator: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
    statusText: { fontSize: 11, fontWeight: '800' },
    durationText: { fontSize: 11, color: '#64748B', marginLeft: 4 },
    feedbackText: { fontSize: 13, color: '#334155', fontWeight: '500', lineHeight: 18 },
    remarksBox: { backgroundColor: '#F8FAFC', padding: 8, borderRadius: 8, marginTop: 8 },
    remarksText: { fontSize: 11, color: '#64748B', fontStyle: 'italic' },
    driverMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 8 },
    metaText: { fontSize: 10, color: '#94A3B8', fontWeight: '500' },
    logFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
    timeInfo: { flexDirection: 'row', alignItems: 'center' },
    timeText: { fontSize: 10, color: '#94A3B8', marginLeft: 4 },
    recordingButton: { flexDirection: 'row', alignItems: 'center' },
    recordingText: { fontSize: 11, fontWeight: '700', color: Colors.primary, marginLeft: 4 },

    emptyText: { textAlign: 'center', marginTop: 40, color: '#64748B' },
});

export default InterviewSchedulerJobCallLogsScreen;
