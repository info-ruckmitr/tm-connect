import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { matchmakingTelecallingApi } from '../../services/api';

interface CallLog {
    id: string;
    job_id: string;
    user_id: string;
    unique_id: string;
    call_status: string;
    call_feedback: string;
    call_remarks: string | null;
    call_recording: string | null;
    call_duration: number;
    closed_job: string;
    assigned_to: string;
    assigned_admin_name: string;
    assigned_admin_email: string;
    transporter_name: string;
    transporter_tm_id: string;
    transporter_mobile: string;
    created_at: string;
    updated_at: string;
    source_type: string;
}

interface JobCallLogsScreenProps {
    navigation: any;
    route: any;
}

const JobCallLogsScreen: React.FC<JobCallLogsScreenProps> = ({ navigation, route }) => {
    const { jobId, jobTitle } = route.params || {};
    const [callLogs, setCallLogs] = useState<CallLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [jobInfo, setJobInfo] = useState<any>(null);
    const [cardHeights, setCardHeights] = useState<{ [key: string]: number }>({});

    useEffect(() => {
        fetchCallLogs();
    }, [jobId]);

    const fetchCallLogs = async () => {
        if (!jobId) return;
        try {
            setLoading(true);
            const response = await matchmakingTelecallingApi.jobs.getCallLogs(jobId);
            console.log('Call logs response:', JSON.stringify(response, null, 2));

            if (response.success) {
                // Handle both possible response structures
                const data = response.data?.data || response.data;
                const logs = data?.call_logs || [];
                const info = data?.job_info || null;

                console.log('Extracted call logs:', logs);
                console.log('Extracted job info:', info);

                setCallLogs(logs);
                setJobInfo(info);
            } else {
                console.error('API returned error:', response);
            }
        } catch (error) {
            console.error('Error fetching call logs:', error);
            Alert.alert('Error', 'Failed to fetch call logs');
        } finally {
            setLoading(false);
        }
    };

    const playRecording = async (url: string) => {
        try {
            console.log('Opening recording URL:', url);
            await Linking.openURL(url);
        } catch (error) {
            console.error('Error opening URL:', error);
            Alert.alert('Error', 'Failed to play recording. Please ensure a browser is installed.');
        }
    };

    const getStatusColor = (status: string) => {
        if (!status) return '#64748B';
        const s = status.toLowerCase();
        if (s.includes('connected')) return '#10B981';
        if (s.includes('not_connected') || s.includes('no answer')) return '#EF4444';
        if (s.includes('callback') || s.includes('ringing')) return '#F59E0B';
        return '#64748B';
    };

    const formatDuration = (seconds: number) => {
        if (seconds === 0) return '0s';
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
    };

    const formatDateTime = (dateString: string) => {
        try {
            const date = new Date(dateString);
            const dateStr = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
            const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
            return { date: dateStr, time: timeStr };
        } catch (e) {
            return { date: dateString, time: '' };
        }
    };

    const renderCallLog = (log: CallLog, index: number, total: number) => {
        const statusColor = getStatusColor(log.call_status);
        const isLastItem = index === total - 1;
        const cardHeight = cardHeights[log.id] || 0;
        const { date, time } = formatDateTime(log.created_at);

        return (
            <View key={log.id} style={styles.timelineItemWrapper}>
                {!isLastItem && (
                    <View
                        style={[
                            styles.timelineLine,
                            {
                                backgroundColor: statusColor,
                                height: cardHeight > 0 ? cardHeight + 20 : 60,
                            }
                        ]}
                    />
                )}

                <View style={styles.timelineRow}>
                    <View style={[styles.timelineIcon, { backgroundColor: statusColor }]}>
                        <FontAwesome6
                            name="phone"
                            iconStyle="solid"
                            size={14}
                            color="#FFF"
                        />
                    </View>

                    <View
                        style={styles.callCard}
                        onLayout={(event) => {
                            const { height } = event.nativeEvent.layout;
                            setCardHeights(prev => ({
                                ...prev,
                                [log.id]: height,
                            }));
                        }}
                    >
                        <View style={styles.cardHeader}>
                            <View style={styles.leftContent}>
                                <Text style={styles.callTypeLabel}>{log.source_type?.toUpperCase() || 'CALL'}</Text>
                                <Text style={[styles.callStatus, { color: statusColor }]}>
                                    {log.call_feedback || log.call_status}
                                </Text>
                            </View>

                            <View style={styles.rightContent}>
                                <Text style={styles.dateTime}>{date}</Text>
                                <Text style={styles.timeText}>{time}</Text>
                                <Text style={styles.callDuration}>Duration: {formatDuration(log.call_duration)}</Text>
                            </View>
                        </View>

                        <View style={styles.transporterInfoRow}>
                            <FontAwesome6 name="truck" iconStyle="solid" size={10} color="#3B82F6" />
                            <Text style={styles.transporterText}>
                                <Text style={styles.transporterBold}>{log.transporter_name}</Text>
                                {' • '}
                                <Text style={styles.transporterTmId}>{log.transporter_tm_id}</Text>
                            </Text>
                        </View>

                        <View style={styles.adminInfoRow}>
                            <FontAwesome6 name="user-tie" iconStyle="solid" size={10} color="#64748B" />
                            <Text style={styles.adminText}>By: <Text style={styles.adminBold}>{log.assigned_admin_name}</Text></Text>
                        </View>

                        {log.call_remarks ? (
                            <View style={[styles.notesContainer, { borderLeftColor: statusColor }]}>
                                <Text style={styles.notesText}>"{log.call_remarks}"</Text>
                            </View>
                        ) : (
                            <View style={[styles.notesContainer, { borderLeftColor: '#CBD5E1' }]}>
                                <Text style={styles.noNotesText}>No remarks available</Text>
                            </View>
                        )}

                        <View style={styles.actionRow}>
                            {log.call_recording ? (
                                <TouchableOpacity
                                    style={styles.recordingButton}
                                    onPress={() => playRecording(log.call_recording!)}
                                >
                                    <FontAwesome6 name="play" iconStyle="solid" size={12} color="#2563EB" />
                                    <Text style={styles.recordingButtonText}>Play Recording</Text>
                                </TouchableOpacity>
                            ) : (
                                <View style={styles.noRecordingRow}>
                                    <FontAwesome6 name="circle-info" iconStyle="solid" size={12} color="#94A3B8" />
                                    <Text style={styles.noRecordingText}>No Recording</Text>
                                </View>
                            )}
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="chevron-back" size={24} color="#0F172A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Call Logs</Text>
                <TouchableOpacity>
                    <Ionicons name="search" size={24} color="#0F172A" />
                </TouchableOpacity>
            </View>

            {jobInfo && (
                <View style={styles.jobInfo}>
                    <View style={styles.jobIcon}>
                        <FontAwesome6 name="briefcase" size={20} color="#3B82F6" iconStyle="solid" />
                    </View>
                    <View style={styles.jobDetails}>
                        <Text style={styles.jobTitle} numberOfLines={2}>{jobInfo.job_title || jobTitle}</Text>
                        <Text style={styles.jobId}>Job ID: {jobInfo.job_id || jobId}</Text>
                    </View>
                    <View style={styles.totalCalls}>
                        <Text style={styles.totalCallsLabel}>Total: {callLogs.length}</Text>
                    </View>
                </View>
            )}

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text style={styles.loadingText}>Loading call logs...</Text>
                </View>
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    <View style={styles.timelineContainer}>
                        {callLogs.length > 0 ? (
                            callLogs.map((log, index) => renderCallLog(log, index, callLogs.length))
                        ) : (
                            <View style={styles.emptyContainer}>
                                <FontAwesome6 name="inbox" iconStyle="solid" size={48} color="#CBD5E1" />
                                <Text style={styles.emptyText}>No call logs found</Text>
                            </View>
                        )}
                    </View>
                    <View style={{ height: 40 }} />
                </ScrollView>
            )}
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
        paddingHorizontal: 15,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
    },
    scrollContent: {
        paddingHorizontal: 15,
        paddingTop: 16,
        paddingBottom: 100,
    },
    jobInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 15,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    jobIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    jobDetails: {
        flex: 1,
    },
    jobTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 4,
    },
    jobId: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    totalCalls: {
        alignItems: 'flex-end',
    },
    totalCallsLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3B82F6',
    },
    timelineContainer: {
        paddingLeft: 0,
        paddingRight: 0,
    },
    timelineItemWrapper: {
        position: 'relative',
        marginBottom: 0,
    },
    timelineLine: {
        position: 'absolute',
        left: 14,
        top: 22,
        width: 2,
    },
    timelineRow: {
        flexDirection: 'row',
        marginBottom: 20,
        position: 'relative',
        zIndex: 1,
    },
    timelineIcon: {
        position: 'absolute',
        left: 0,
        top: 10,
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowRadius: 4,
        elevation: 3,
    },
    callCard: {
        marginLeft: 38,
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 18,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
        gap: 16,
    },
    leftContent: {
        flex: 1,
    },
    rightContent: {
        alignItems: 'flex-end',
        minWidth: 100,
    },
    callTypeLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: '#2563EB',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    callStatus: {
        fontSize: 16,
        fontWeight: '700',
        marginTop: 0,
    },
    dateTime: {
        fontSize: 13,
        fontWeight: '600',
        color: '#0F172A',
        marginBottom: 4,
    },
    timeText: {
        fontSize: 12,
        color: '#64748B',
        marginBottom: 2,
    },
    callDuration: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 0,
    },
    transporterInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
        marginBottom: 6,
    },
    transporterText: {
        fontSize: 12,
        color: '#64748B',
    },
    transporterBold: {
        fontWeight: '700',
        color: '#3B82F6',
    },
    transporterTmId: {
        fontWeight: '600',
        color: '#64748B',
    },
    adminInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    adminText: {
        fontSize: 12,
        color: '#64748B',
    },
    adminBold: {
        fontWeight: '700',
        color: '#0F172A',
    },
    notesContainer: {
        backgroundColor: '#F1F5F9',
        borderLeftWidth: 4,
        padding: 12,
        borderRadius: 6,
        marginTop: 10,
    },
    notesText: {
        fontSize: 13,
        color: '#475569',
        lineHeight: 20,
        fontStyle: 'italic',
    },
    noNotesText: {
        fontSize: 13,
        color: '#94A3B8',
        fontStyle: 'italic',
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
    },
    recordingButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    recordingButtonText: {
        color: '#2563EB',
        fontWeight: '600',
    },
    noRecordingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    noRecordingText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        color: '#94A3B8',
        fontWeight: '600',
    },
});

export default JobCallLogsScreen;
