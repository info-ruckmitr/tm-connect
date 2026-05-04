import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { matchmakingTelecallingApi } from '../../services/api';

interface MatchMakingRecord {
  id: string;
  job_id: string;
  user_id_driver: string;
  user_id_transporter: string;
  unique_id_driver: string;
  unique_id_transporter: string;
  call_status: string;
  call_feedback: string;
  call_remarks: string | null;
  call_recording: string | null;
  call_duration: number;
  match_status: string;
  assigned_to: string;
  assigned_admin_name: string;
  assigned_admin_email: string;
  driver: {
    id: string;
    name: string;
    mobile: string;
    tm_id: string;
    email: string;
  };
  transporter: {
    id: string;
    name: string;
    mobile: string;
    tm_id: string;
  };
  created_at: string;
  updated_at: string;
  source_type: string;
}

interface MatchMakingHistoryScreenProps {
  navigation: any;
  route: any;
}

const MatchMakingHistoryScreen: React.FC<MatchMakingHistoryScreenProps> = ({ navigation, route }) => {
  const { jobId, jobTitle } = route.params || {};
  const [matchHistory, setMatchHistory] = useState<MatchMakingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [jobInfo, setJobInfo] = useState<any>(null);
  const [totalRecords, setTotalRecords] = useState(0);
  const [cardHeights, setCardHeights] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    fetchMatchHistory();
  }, [jobId]);

  const fetchMatchHistory = async () => {
    if (!jobId) return;
    try {
      setLoading(true);
      const response = await matchmakingTelecallingApi.jobs.getMatchMakingHistory(jobId);
      console.log('Match making history response:', JSON.stringify(response, null, 2));
      
      if (response.success) {
        const data = response.data?.data || response.data;
        setMatchHistory(data?.match_making_history || []);
        setJobInfo(data?.job_info || null);
        setTotalRecords(data?.total_records || 0);
      }
    } catch (error) {
      console.error('Error fetching match making history:', error);
      Alert.alert('Error', 'Failed to fetch match making history');
    } finally {
      setLoading(false);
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

  const getMatchStatusColor = (status: string) => {
    if (!status) return '#64748B';
    const s = status.toLowerCase();
    if (s.includes('selected') || s.includes('success')) return '#10B981';
    if (s.includes('not selected') || s.includes('rejected')) return '#EF4444';
    if (s.includes('pending')) return '#F59E0B';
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
      const day = String(date.getDate()).padStart(2, '0');
      const month = date.toLocaleDateString('en-GB', { month: 'short' });
      const year = date.getFullYear();
      let hours = date.getHours();
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      const timeStr = `${String(hours).padStart(2, '0')}:${minutes}${ampm}`;
      return `${day} ${month} ${year} ${timeStr}`;
    } catch (e) {
      return dateString;
    }
  };

  const renderMatchRecord = (record: MatchMakingRecord, index: number, total: number) => {
    const statusColor = getStatusColor(record.call_status);
    const matchStatusColor = getMatchStatusColor(record.match_status);
    const isLastItem = index === total - 1;
    const cardHeight = cardHeights[record.id] || 0;
    const dateTime = formatDateTime(record.created_at);

    return (
      <View key={record.id} style={styles.timelineItemWrapper}>
        {!isLastItem && (
          <View
            style={[
              styles.timelineLine,
              {
                backgroundColor: matchStatusColor,
                height: cardHeight > 0 ? cardHeight + 20 : 60,
              }
            ]}
          />
        )}

        <View style={styles.timelineRow}>
          <View style={[styles.timelineIcon, { backgroundColor: matchStatusColor }]}>
            <FontAwesome6
              name="handshake"
              iconStyle="solid"
              size={14}
              color="#FFF"
            />
          </View>

          <View
            style={styles.matchCard}
            onLayout={(event) => {
              const { height } = event.nativeEvent.layout;
              setCardHeights(prev => ({
                ...prev,
                [record.id]: height,
              }));
            }}
          >
            <View style={styles.cardHeader}>
              <View style={styles.leftContent}>
                <Text style={styles.matchTypeLabel}>{record.source_type?.toUpperCase() || 'MATCH MAKING'}</Text>
                <View style={[styles.matchStatusBadge, { backgroundColor: matchStatusColor + '20' }]}>
                  <Text style={[styles.matchStatusText, { color: matchStatusColor }]}>
                    {record.match_status?.toUpperCase() || 'PENDING'}
                  </Text>
                </View>
              </View>

              <View style={styles.rightContent}>
                <Text style={styles.dateTime}>{dateTime}</Text>
              </View>
            </View>

            {/* Driver Info */}
            <View style={styles.participantCard}>
              <View style={styles.participantHeader}>
                <FontAwesome6 name="user" iconStyle="solid" size={12} color="#10B981" />
                <Text style={styles.participantLabel}>DRIVER</Text>
              </View>
              <Text style={styles.participantName}>{record.driver.name}</Text>
              <View style={styles.participantDetails}>
                <Text style={styles.participantTmId}>{record.driver.tm_id}</Text>
                {/* <Text style={styles.participantMobile}> • {record.driver.mobile}</Text> */}
              </View>
            </View>

            {/* Match Arrow */}
            <View style={styles.matchArrow}>
              <View style={styles.arrowLine} />
              <Ionicons name="git-compare-outline" size={20} color="#F59E0B" />
              <View style={styles.arrowLine} />
            </View>

            {/* Transporter Info */}
            <View style={styles.participantCard}>
              <View style={styles.participantHeader}>
                <FontAwesome6 name="truck" iconStyle="solid" size={12} color="#3B82F6" />
                <Text style={styles.participantLabel}>TRANSPORTER</Text>
              </View>
              <Text style={styles.participantName}>{record.transporter.name}</Text>
              <View style={styles.participantDetails}>
                <Text style={styles.participantTmId}>{record.transporter.tm_id}</Text>
                {/* <Text style={styles.participantMobile}> • {record.transporter.mobile}</Text> */}
              </View>
            </View>

            {/* Call Status */}
            <View style={styles.callStatusRow}>
              <View style={[styles.callStatusDot, { backgroundColor: statusColor }]} />
              <Text style={styles.callStatusLabel}>Call Status: </Text>
              <Text style={[styles.callStatusValue, { color: statusColor }]}>
                {record.call_feedback || record.call_status}
              </Text>
              <Text style={styles.callDuration}> • {formatDuration(record.call_duration)}</Text>
            </View>

            {/* Admin Info */}
            <View style={styles.adminInfoRow}>
              <FontAwesome6 name="user-tie" iconStyle="solid" size={10} color="#64748B" />
              <Text style={styles.adminText}>By: <Text style={styles.adminBold}>{record.assigned_admin_name}</Text></Text>
            </View>

            {record.call_remarks && (
              <View style={[styles.notesContainer, { borderLeftColor: statusColor }]}>
                <Text style={styles.notesText}>"{record.call_remarks}"</Text>
              </View>
            )}

            <View style={styles.actionRow}>
              {record.call_recording ? (
                <TouchableOpacity style={styles.recordingButton}>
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
        <Text style={styles.headerTitle}>Match Making History</Text>
        <TouchableOpacity>
          <Ionicons name="search" size={24} color="#0F172A" />
        </TouchableOpacity>
      </View>

      {jobInfo && (
        <View style={styles.jobInfo}>
          <View style={styles.jobIcon}>
            <FontAwesome6 name="briefcase" size={20} color="#F59E0B" iconStyle="solid" />
          </View>
          <View style={styles.jobDetails}>
            <Text style={styles.jobTitle} numberOfLines={2}>{jobInfo.job_title || jobTitle}</Text>
            <Text style={styles.jobId}>Job ID: {jobInfo.job_id || jobId}</Text>
          </View>
          <View style={styles.totalMatches}>
            <Text style={styles.totalMatchesLabel}>Total: {totalRecords}</Text>
          </View>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
          <Text style={styles.loadingText}>Loading match history...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.timelineContainer}>
            {matchHistory.length > 0 ? (
              matchHistory.map((record, index) => renderMatchRecord(record, index, matchHistory.length))
            ) : (
              <View style={styles.emptyContainer}>
                <FontAwesome6 name="handshake-slash" iconStyle="solid" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No match making history found</Text>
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
    backgroundColor: '#FEF3C7',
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
  totalMatches: {
    alignItems: 'flex-end',
  },
  totalMatchesLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F59E0B',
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
  matchCard: {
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
    marginBottom: 16,
    gap: 16,
  },
  leftContent: {
    flex: 1,
  },
  rightContent: {
    alignItems: 'flex-end',
    minWidth: 140,
  },
  matchTypeLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F59E0B',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  matchStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  matchStatusText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  dateTime: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0F172A',
    textAlign: 'right',
    lineHeight: 16,
  },
  participantCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  participantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  participantLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  participantName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  participantDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  participantTmId: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
  },
  participantMobile: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
  },
  matchArrow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  arrowLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  callStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  callStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  callStatusLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  callStatusValue: {
    fontSize: 12,
    fontWeight: '700',
  },
  callDuration: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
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

export default MatchMakingHistoryScreen;
