import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Linking, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useResponsiveScale } from '../../../hooks/responsive';
import { api, matchmakingTelecallingApi } from '../../../services/api';
import { Colors } from '../../../theme/colors';
import { useAppSelector } from '../../../store';

interface CallRecord {
  id: string;
  source: string;
  telecaller: string;
  status: string;
  feedback: string;
  remarks: string;
  recording_url: string | null;
  duration_seconds: number;
  duration_formatted: string;
  date: string;
  time: string;
  timestamp: string;
  technical_details: any;
}

interface CallHistoryScreenProps {
  navigation: any;
  route: any;
}

const CallHistoryScreen: React.FC<CallHistoryScreenProps> = ({ navigation, route }) => {
  const { responsive } = useResponsiveScale();
  const { customer, module } = route.params || {};
  const { user } = useAppSelector((state: any) => state.auth);
  const [history, setHistory] = useState<CallRecord[]>([]);
  const [selfCalls, setSelfCalls] = useState<CallRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [selfCount, setSelfCount] = useState(0);
  const [cardHeights, setCardHeights] = useState<{ [key: string]: number }>({});
  const [activeFilter, setActiveFilter] = useState<'Team Calls' | 'Direct Calls'>('Team Calls');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetchCallHistory();
  }, [customer?.id]);

  const fetchCallHistory = async () => {
    if (!customer?.id) return;
    try {
      setLoading(true);

      console.log('=== Call History Debug ===');
      console.log('Customer ID:', customer.id);
      console.log('Customer ID Type:', typeof customer.id);
      console.log('Module:', module);
      console.log('Full Customer Object:', JSON.stringify(customer, null, 2));

      // Use the common API for all modules
      const response = await api.leads.getCallHistory(customer.id);

      console.log('Call History Response:', JSON.stringify(response, null, 2));
      if (response.success && response.data) {
        setHistory(response.data.history || []);
        setSelfCalls(response.data.self_calls?.data || []);
        setTotalCount(response.data.count || 0);
        setSelfCount(response.data.self_calls?.count || 0);
      }
    } catch (error) {
      console.error('Error fetching call history:', error);
      Alert.alert('Error', 'Failed to fetch call history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes('connected')) return '#3B82F6';
    if (s.includes('no answer') || s.includes('not_connected')) return '#EF4444';
    if (s.includes('callback') || s.includes('ringing')) return '#F59E0B';
    return '#64748B';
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

  const renderCallRecord = (record: CallRecord, index: number, total: number) => {
    const statusColor = getStatusColor(record.status);
    const isManualCall = record.source === 'Manual Call';
    const isLastItem = index === total - 1;
    const cardHeight = cardHeights[record.id] || 0;

    return (
      <View key={record.id} style={styles.timelineItemWrapper}>
        {/* Timeline Line */}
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

        {/* Timeline Row */}
        <View style={styles.timelineRow}>
          <View style={[styles.timelineIcon, { backgroundColor: statusColor }]}>
            <FontAwesome6
              name={record.source.includes('Manual') ? 'phone' : 'gear'}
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
                [record.id]: height,
              }));
            }}
          >
            <View style={styles.cardHeader}>
              <View style={styles.leftContent}>
                <Text style={styles.callTypeLabel}>{record.source.toUpperCase()}</Text>
                <Text style={[styles.callStatus, { color: statusColor }]}>
                  {record.feedback || record.status}
                </Text>
              </View>

              <View style={styles.rightContent}>
                <Text style={styles.dateTime}>{record.date}</Text>
                <Text style={styles.timeText}>{record.time}</Text>
                <Text style={styles.callDuration}>Duration: {record.duration_formatted}</Text>
              </View>
            </View>

            <View style={styles.telecallerInfoRow}>
              <FontAwesome6 name="user-tie" iconStyle="solid" size={10} color="#64748B" />
              <Text style={styles.telecallerText}>By: <Text style={styles.telecallerBold}>{record.telecaller}</Text></Text>
            </View>

            {record.remarks ? (
              <View style={[styles.notesContainer, { borderLeftColor: statusColor }]}>
                <Text style={styles.notesText}>"{record.remarks}"</Text>
              </View>
            ) : (
              <View style={[styles.notesContainer, { borderLeftColor: '#CBD5E1' }]}>
                <Text style={styles.noNotesText}>No remarks available</Text>
              </View>
            )}

            <View style={styles.actionRow}>
              {record.recording_url ? (
                <TouchableOpacity
                  style={styles.recordingButton}
                  onPress={() => playRecording(record.recording_url!)}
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

              <TouchableOpacity style={styles.detailsLink}>
                <Text style={styles.detailsLinkText}>Details ›</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Call History</Text>
          <Text style={styles.headerSubtitle}>VIEW RECENT CALL LOGS</Text>
        </View>
        <TouchableOpacity style={styles.headerFilterBtn}>
          <Ionicons name="search" size={24} color="#0F172A" />
        </TouchableOpacity>
      </View>

      {customer && (
        <View style={styles.customerInfo}>
          <View style={styles.customerAvatar}>
            <FontAwesome6 name="user" size={24} color="#3B82F6" iconStyle="solid" />
          </View>
          <View style={styles.customerDetails}>
            <Text style={styles.customerName}>{customer.name || 'N/A'}</Text>
            <Text style={styles.customerTmid}>TMID: {customer.tmid || 'N/A'}</Text>
            <View style={styles.statusIndicator}>
              <View style={styles.statusDot} />
              <Text style={styles.customerRole}>{customer.role || 'DRIVER CARE MITR'}</Text>
            </View>
          </View>
          <View style={styles.totalCalls}>
            <Text style={styles.totalCallsLabel}>
              Total: {activeFilter === 'Direct Calls' ? selfCount : totalCount}
            </Text>
          </View>
        </View>
      )}

      {/* Tab Pill */}
      <View style={styles.tabContainer}>
        <View style={styles.tabPill}>
          {['Team Calls', 'Direct Calls'].map((t, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.tabBtn, activeFilter === t && styles.tabBtnActive]}
              onPress={() => setActiveFilter(t as any)}
            >
              <Text style={[styles.tabText, activeFilter === t && styles.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by telecaller or status..."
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
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading history...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.timelineContainer}>
            {history.length > 0 ? (
              (activeFilter === 'Direct Calls' ? selfCalls : history)
                .filter(record => {
                  // Filter by Search Query
                  if (searchQuery.trim() !== '') {
                    const query = searchQuery.toLowerCase();
                    return (
                      record.telecaller.toLowerCase().includes(query) ||
                      record.status.toLowerCase().includes(query) ||
                      record.feedback.toLowerCase().includes(query) ||
                      record.remarks.toLowerCase().includes(query)
                    );
                  }

                  return true;
                })
                .map((record, index, filteredArray) => renderCallRecord(record, index, filteredArray.length))
            ) : (
              <View style={styles.emptyContainer}>
                <FontAwesome6 name="inbox" iconStyle="solid" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>No call history found</Text>
              </View>
            )}
          </View>

          {history.length > 0 && (
            <TouchableOpacity style={styles.loadMoreButton}>
              <Text style={styles.loadMoreButtonText}>Load Older Calls</Text>
            </TouchableOpacity>
          )}

          <View style={{ height: responsive.spacing.xl }} />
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
    borderBottomColor: '#F1F5F9',
  },
  backButton: {
    marginRight: 12,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000',
  },
  headerSubtitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
    letterSpacing: 1,
    marginTop: 2,
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 16,
    paddingBottom: 100,
  },
  headerFilterBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    position: 'relative',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '600',
    marginLeft: 8,
    padding: 0,
  },
  tabContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  tabPill: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#0F172A',
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  customerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  customerDetails: {
    flex: 1,
  },
  customerName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  customerTmid: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 4,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  customerRole: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  totalCalls: {
    alignItems: 'flex-end',
  },
  totalCallsLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3B82F6',
  },
  callHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  duration: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '500',
  },
  assignedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  assignedText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  detailsLink: {
    paddingHorizontal: 4,
  },
  detailsLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
  },
  expandButton: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  loadMoreButton: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3B82F6',
    alignItems: 'center',
    marginTop: 16,
  },
  loadMoreButtonText: {
    fontSize: 14,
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

  timelineBreak: {
    height: 12,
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

  callDuration: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 0,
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

  recordingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  recordingButtonText: {
    color: '#2563EB',
    fontWeight: '600',
  },
  timeText: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 2,
  },
  telecallerInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  telecallerText: {
    fontSize: 12,
    color: '#64748B',
  },
  telecallerBold: {
    fontWeight: '700',
    color: '#0F172A',
  },
  noNotesText: {
    fontSize: 13,
    color: '#94A3B8',
    fontStyle: 'italic',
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

export default CallHistoryScreen;
