import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    Image,
    RefreshControl,
    ActivityIndicator,
    Modal,
    LayoutAnimation,
    Platform,
    UIManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { apiClient } from '../../services/api/client';
import { ADMIN_ENDPOINTS } from '../../services/api/config';
import { getTelecallerImageUrl } from '../../utils/imageHelper';

const { width } = Dimensions.get('window');

// Enable LayoutAnimation for Android
if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

const SocialLeadsScreen = ({ navigation }: any) => {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [summary, setSummary] = useState<any>(null);
    const [sourceSummary, setSourceSummary] = useState<any>(null);
    const [telecallers, setTelecallers] = useState<any[]>([]);
    const [dateRange, setDateRange] = useState<any>(null);

    // UI States
    const [selectedFilter, setSelectedFilter] = useState('today');
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [expandedMemberId, setExpandedMemberId] = useState<number | null>(null);

    const fetchSocialLeads = async (isRefreshing = false, filter = selectedFilter) => {
        try {
            if (!isRefreshing) setLoading(true);
            const response = await apiClient.get(`${ADMIN_ENDPOINTS.GET_SOCIAL_MEDIA}?filter=${filter}`);

            if (response.success && response.data) {
                const apiData = response.data.data || response.data;
                setSummary(apiData.summary);
                setSourceSummary(apiData.source_summary);
                setTelecallers(apiData.telecallers || []);
                setDateRange(apiData.date_range);
            }
        } catch (error) {
            console.error('Error fetching social leads:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchSocialLeads();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchSocialLeads(true);
    };

    const handleFilterSelect = (filter: string) => {
        setShowFilterModal(false);
        setSelectedFilter(filter);
        fetchSocialLeads(false, filter);
    };

    const toggleAccordion = (id: number) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedMemberId(expandedMemberId === id ? null : id);
    };

    const getSourceIcon = (source: string) => {
        switch (source.toLowerCase()) {
            case 'facebook': return { name: 'logo-facebook', color: '#1877F2' };
            case 'whatsapp': return { name: 'logo-whatsapp', color: '#25D366' };
            case 'instagram': return { name: 'logo-instagram', color: '#E4405F' };
            case 'tollfree': return { name: 'call', color: '#3B82F6' };
            case 'obd': return { name: 'radio', color: '#F59E0B' };
            default: return { name: 'globe-outline', color: '#64748B' };
        }
    };

    const renderSummaryCard = (title: string, value: any, color: string, icon: string, label: string) => (
        <View key={title} style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: color + '15' }]}>
                <Ionicons name={icon as any} size={20} color={color} />
            </View>
            <View style={styles.statInfo}>
                <Text style={styles.statValue}>{value || 0}</Text>
                <Text style={styles.statTitle}>{title}</Text>
                <Text style={[styles.statLabel, { color: color }]}>{label}</Text>
            </View>
        </View>
    );

    const renderSourcePerformanceMetric = (label: string, value: number, color: string) => (
        <View style={styles.sourcePerfItem}>
            <View style={[styles.sourcePerfDot, { backgroundColor: color }]} />
            <Text style={styles.sourcePerfText}>{value}</Text>
        </View>
    );

    const renderTeamCardDetailed = (item: any) => {
        const isExpanded = expandedMemberId === item.id;
        const attemptRate = item.assigned > 0 ? Math.round((item.attempted / item.assigned) * 100) : 0;

        return (
            <TouchableOpacity
                key={item.id}
                style={[styles.memberCard, isExpanded && styles.memberCardExpanded]}
                onPress={() => toggleAccordion(item.id)}
                activeOpacity={0.9}
            >
                {/* Header Section (Always Visible) */}
                <View style={styles.memberHeader}>
                    <View style={styles.profileInfo}>
                        <View style={styles.avatarWrapper}>
                            <Image
                                source={{ uri: getTelecallerImageUrl(item.image) || '' }}
                                style={styles.avatarImage}
                            />
                            <View style={styles.statusBadge}>
                                <Text style={styles.statusBadgeText}>ONLINE</Text>
                            </View>
                        </View>
                        <View style={{ marginLeft: 16 }}>
                            <Text style={styles.memberName}>{item.name}</Text>
                            <Text style={styles.memberId}>ID: {item.emp_id}</Text>
                        </View>
                    </View>
                    <View style={styles.leftBadge}>
                        <Text style={styles.leftValue}>{item.remaining}</Text>
                        <Text style={styles.leftText}>LEFT</Text>
                    </View>
                </View>

                {/* Expanded Content Section */}
                {isExpanded && (
                    <View style={styles.expandedContent}>
                        {/* Channel Distribution */}
                        <View style={styles.distributionSection}>
                            <Text style={styles.sectionSubTitle}>CHANNEL DISTRIBUTION</Text>
                            {Object.entries(item.sources).map(([key, value]: any) => {
                                if (typeof value !== 'number' || value === 0) return null;
                                const iconSettings = getSourceIcon(key);
                                const conn = item.sources?.connected_by_source?.[key] || 0;
                                const nc = item.sources?.not_connected_by_source?.[key] || 0;
                                const cb = item.sources?.callback_by_source?.[key] || 0;

                                return (
                                    <View key={key} style={styles.channelRow}>
                                        <View style={[styles.channelIconBox, { backgroundColor: iconSettings.color + '15' }]}>
                                            <Ionicons name={iconSettings.name as any} size={20} color={iconSettings.color} />
                                        </View>
                                        <View style={styles.channelInfo}>
                                            <Text style={styles.channelName}>{key.charAt(0).toUpperCase() + key.slice(1)}</Text>
                                            <View style={styles.dotRow}>
                                                <View style={styles.miniMetric}>
                                                    <View style={[styles.channelDot, { backgroundColor: conn > 0 ? '#10B911' : '#F1F5F9' }]} />
                                                    {conn > 0 && <Text style={styles.miniMetricText}>{conn}</Text>}
                                                </View>
                                                <View style={styles.miniMetric}>
                                                    <View style={[styles.channelDot, { backgroundColor: nc > 0 ? '#EF4444' : '#F1F5F9' }]} />
                                                    {nc > 0 && <Text style={styles.miniMetricText}>{nc}</Text>}
                                                </View>
                                                <View style={styles.miniMetric}>
                                                    <View style={[styles.channelDot, { backgroundColor: cb > 0 ? '#F59E11' : '#F1F5F9' }]} />
                                                    {cb > 0 && <Text style={styles.miniMetricText}>{cb}</Text>}
                                                </View>
                                            </View>
                                        </View>
                                        <Text style={styles.channelCount}>{value}</Text>
                                    </View>
                                );
                            })}
                        </View>

                        {/* Core Metrics Grid */}
                        <View style={styles.metricsGrid}>
                            <View style={styles.metricBox}>
                                <Ionicons name="clipboard-outline" size={20} color={Colors.primary} />
                                <Text style={styles.metricValue}>{item.assigned}</Text>
                                <Text style={styles.metricLabel}>ASSIGNED</Text>
                            </View>
                            <View style={styles.metricBox}>
                                <Ionicons name="swap-horizontal-outline" size={20} color="#10B911" />
                                <Text style={styles.metricValue}>{item.connected}</Text>
                                <Text style={styles.metricLabel}>CONNECTED</Text>
                            </View>
                            <View style={styles.metricBox}>
                                <Ionicons name="person-circle-outline" size={20} color="#EF4444" />
                                <Text style={styles.metricValue}>{item.registered}</Text>
                                <Text style={styles.metricLabel}>REGISTERED</Text>
                            </View>
                        </View>

                        {/* Attempts Progress */}
                        <View style={styles.progressContainer}>
                            <View style={styles.progressHeaderRow}>
                                <Text style={styles.progressTitle}>ATTEMPTS PROGRESS</Text>
                                <View style={styles.progressValueRow}>
                                    <Text style={styles.progressPercent}>{attemptRate}%</Text>
                                    <Text style={styles.progressRatio}>({item.attempted}/{item.assigned})</Text>
                                </View>
                            </View>
                            <View style={styles.barWrapper}>
                                <View style={[styles.barFill, { width: `${attemptRate}%` }]} />
                            </View>
                        </View>

                        {/* Footer Stats */}
                        <View style={styles.detailedFooter}>
                            <View style={styles.footerItem}>
                                <View style={styles.footerIconCircle}>
                                    <Ionicons name="refresh-outline" size={14} color="#64748B" />
                                </View>
                                <View style={{ marginLeft: 8 }}>
                                    <Text style={styles.footerLabelText}>CB</Text>
                                    <Text style={styles.footerValueText}>{item.callback < 10 ? `0${item.callback}` : item.callback}</Text>
                                </View>
                            </View>
                            <View style={styles.footerItem}>
                                <View style={styles.footerIconCircle}>
                                    <Ionicons name="close-outline" size={14} color="#64748B" />
                                </View>
                                <View style={{ marginLeft: 8 }}>
                                    <Text style={styles.footerLabelText}>NC</Text>
                                    <Text style={styles.footerValueText}>{item.not_connected < 10 ? `0${item.not_connected}` : item.not_connected}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    if (loading && !refreshing) {
        return (
            <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={{ marginTop: 10, color: '#64748B' }}>Syncing team dashboard...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

            {/* Header */}
            <View style={styles.stickyHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={Colors.text} />
                </TouchableOpacity>
                <View style={styles.headerContent}>
                    <Text style={styles.pageTitle}>Social Board</Text>
                    <View style={styles.subHeader}>
                        <Ionicons name="calendar-outline" size={12} color={Colors.primary} />
                        <Text style={styles.statusText}>
                            {dateRange?.filter === 'today' ? 'Today' : dateRange?.start?.split(' ')[0]}
                        </Text>
                        <Ionicons name="chevron-down" size={12} color="#94A3B8" />
                    </View>
                </View>
                <View style={styles.headerIcons}>
                    <TouchableOpacity style={styles.iconBtn} onPress={() => setShowFilterModal(true)}>
                        <Ionicons name="options-outline" size={20} color={Colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.iconBtn, { backgroundColor: Colors.primary }]} onPress={onRefresh}>
                        <Ionicons name="reload-outline" size={20} color="#FFF" />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.mainScroll}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
            >
                {/* Global Performance Summary */}
                <View style={styles.globalSummary}>
                    <Text style={styles.sectionHead}>PERFORMANCE SNAPSHOT</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                        {renderSummaryCard('Total Assigned', summary?.total_assigned, '#4F46E5', 'people', 'Overview')}
                        {renderSummaryCard('Attempted', summary?.total_attempted, '#2563EB', 'call', 'Today')}
                        {renderSummaryCard('Connected', summary?.total_connected, '#059669', 'checkmark-circle', 'Success')}
                        {renderSummaryCard('Not Connected', summary?.total_not_connected, '#DC2626', 'close-circle', 'Failed')}
                        {renderSummaryCard('Registered', summary?.total_registered, '#9333EA', 'person-add', 'Final')}
                    </ScrollView>
                </View>

                {/* Source Performance Breakdown */}
                {sourceSummary && (
                    <View style={{ marginBottom: 24 }}>
                        <Text style={styles.sectionHead}>SOURCE PERFORMANCE</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
                            {Object.entries(sourceSummary).map(([key, value]: any) => {
                                if (typeof value !== 'number' || value <= 0) return null;
                                const iconSettings = getSourceIcon(key);
                                const sConn = sourceSummary?.connected_by_source?.[key] || 0;
                                const sNC = sourceSummary?.not_connected_by_source?.[key] || 0;
                                const sCB = sourceSummary?.callback_by_source?.[key] || 0;

                                return (
                                    <View key={key} style={styles.detailedSourceCard}>
                                        <View style={styles.sourceCardTop}>
                                            <View style={[styles.sourceIconBg, { backgroundColor: iconSettings.color + '15' }]}>
                                                <Ionicons name={iconSettings.name as any} size={18} color={iconSettings.color} />
                                            </View>
                                            <View style={styles.sourceMainInfo}>
                                                <Text style={styles.sourceValueLarge}>{value}</Text>
                                                <Text style={styles.sourceLabelSmall}>{key.toUpperCase()}</Text>
                                            </View>
                                        </View>
                                        <View style={styles.sourceBreakdown}>
                                            <View style={styles.breakdownItem}>
                                                <View style={[styles.miniDot, { backgroundColor: '#10B911' }]} />
                                                <Text style={styles.breakdownText}>{sConn}</Text>
                                            </View>
                                            <View style={styles.breakdownItem}>
                                                <View style={[styles.miniDot, { backgroundColor: '#EF4444' }]} />
                                                <Text style={styles.breakdownText}>{sNC}</Text>
                                            </View>
                                            <View style={styles.breakdownItem}>
                                                <View style={[styles.miniDot, { backgroundColor: '#F59E11' }]} />
                                                <Text style={styles.breakdownText}>{sCB}</Text>
                                            </View>
                                        </View>
                                    </View>
                                );
                            })}
                        </ScrollView>
                    </View>
                )}

                {/* Team Performance Grid */}
                <View style={styles.teamSection}>
                    <View style={styles.teamHeaderRow}>
                        <Text style={styles.sectionHead}>TEAM PERFORMANCE ({telecallers.length})</Text>
                    </View>
                    <View style={styles.cardsContainer}>
                        {telecallers.map(renderTeamCardDetailed)}
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Filter Modal */}
            <Modal
                transparent
                visible={showFilterModal}
                animationType="fade"
                onRequestClose={() => setShowFilterModal(false)}
            >
                <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowFilterModal(false)}>
                    <View style={styles.modalSheet}>
                        <View style={styles.sheetHandle} />
                        <Text style={styles.sheetTitle}>Select Timeframe</Text>
                        {['today', 'week', 'month'].map(f => (
                            <TouchableOpacity
                                key={f}
                                style={[styles.option, selectedFilter === f && styles.optionActive]}
                                onPress={() => handleFilterSelect(f)}
                            >
                                <Text style={[styles.optionText, selectedFilter === f && styles.optionTextActive]}>
                                    {f === 'today' ? 'Today' : f === 'week' ? 'This Week' : 'This Month'}
                                </Text>
                                {selectedFilter === f && <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />}
                            </TouchableOpacity>
                        ))}
                    </View>
                </TouchableOpacity>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    stickyHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerContent: {
        flex: 1,
        marginLeft: 12,
    },
    pageTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
    },
    subHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    statusText: {
        fontSize: 12,
        color: '#64748B',
        marginHorizontal: 4,
        fontWeight: '600',
    },
    headerIcons: {
        flexDirection: 'row',
        gap: 8,
    },
    iconBtn: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    mainScroll: {
        paddingTop: 16,
    },
    globalSummary: {
        marginBottom: 24,
    },
    sectionHead: {
        fontSize: 11,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 1.2,
        marginBottom: 12,
        paddingHorizontal: 16,
    },
    horizontalScroll: {
        paddingLeft: 16,
        paddingRight: 8,
    },
    statCard: {
        width: 160,
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 16,
        marginRight: 12,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    statIconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statInfo: {
        marginLeft: 12,
        flex: 1,
    },
    statValue: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
    },
    statTitle: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '600',
        marginTop: 1,
    },
    statLabel: {
        fontSize: 9,
        fontWeight: '700',
        marginTop: 2,
    },
    detailedSourceCard: {
        backgroundColor: '#FFF',
        padding: 16,
        borderRadius: 20,
        marginRight: 12,
        minWidth: 140,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 10,
        elevation: 2,
    },
    sourceCardTop: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    sourceIconBg: {
        width: 34,
        height: 34,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sourceMainInfo: {
        marginLeft: 10,
    },
    sourceValueLarge: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B',
    },
    sourceLabelSmall: {
        fontSize: 9,
        fontWeight: '800',
        color: '#94A3B8',
        marginTop: -2,
    },
    sourceBreakdown: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#F8FAFC',
    },
    breakdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    miniDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 4,
    },
    breakdownText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#475569',
    },
    sourcePerfItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 12,
    },
    sourcePerfDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    sourcePerfText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#64748B',
    },
    teamSection: {
        paddingHorizontal: 16,
    },
    teamHeaderRow: {
        marginBottom: 8,
    },
    cardsContainer: {
        marginTop: 4,
    },
    memberCard: {
        backgroundColor: '#FFF',
        borderRadius: 28,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.06,
        shadowRadius: 20,
        elevation: 5,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    memberCardExpanded: {
        borderColor: Colors.primary + '30',
    },
    memberHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    profileInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarWrapper: {
        position: 'relative',
    },
    avatarImage: {
        width: 52,
        height: 52,
        borderRadius: 24,
        backgroundColor: '#F1F5F9',
    },
    statusBadge: {
        position: 'absolute',
        bottom: -4,
        right: -8,
        backgroundColor: '#059669',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#FFF',
    },
    statusBadgeText: {
        fontSize: 7,
        fontWeight: '900',
        color: '#FFF',
        letterSpacing: 0.5,
    },
    memberName: {
        fontSize: 15,
        fontWeight: '800',
        color: '#0F172A',
    },
    memberId: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '600',
        marginTop: 2,
    },
    leftBadge: {
        width: 64,
        height: 48,
        backgroundColor: '#FEF2F2',
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    leftValue: {
        fontSize: 16,
        fontWeight: '900',
        color: '#DC2626',
    },
    leftText: {
        fontSize: 8,
        fontWeight: '800',
        color: '#EF4444',
        marginTop: -1,
    },
    expandedContent: {
        marginTop: 24,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        paddingTop: 20,
    },
    sectionSubTitle: {
        fontSize: 10,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 0.8,
        marginBottom: 16,
    },
    distributionSection: {
        marginBottom: 24,
    },
    channelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        padding: 12,
        borderRadius: 16,
        marginBottom: 10,
    },
    channelIconBox: {
        width: 42,
        height: 42,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    channelInfo: {
        flex: 1,
        marginLeft: 14,
    },
    channelName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B',
    },
    dotRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 4,
    },
    miniMetric: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    miniMetricText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#64748B',
        marginLeft: 4,
    },
    channelDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    channelCount: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0F172A',
    },
    metricsGrid: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    metricBox: {
        flex: 1,
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        padding: 16,
        alignItems: 'center',
    },
    metricValue: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
        marginTop: 8,
    },
    metricLabel: {
        fontSize: 8,
        fontWeight: '800',
        color: '#94A3B8',
        marginTop: 2,
    },
    progressContainer: {
        marginBottom: 24,
    },
    progressHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 10,
    },
    progressTitle: {
        fontSize: 10,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 0.5,
    },
    progressValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    progressPercent: {
        fontSize: 14,
        fontWeight: '900',
        color: Colors.primary,
    },
    progressRatio: {
        fontSize: 10,
        fontWeight: '700',
        color: '#94A3B8',
        marginLeft: 4,
        marginBottom: 1,
    },
    barWrapper: {
        height: 10,
        backgroundColor: '#F1F5F9',
        borderRadius: 5,
        overflow: 'hidden',
    },
    barFill: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: 5,
    },
    detailedFooter: {
        flexDirection: 'row',
        gap: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#F8FAFC',
    },
    footerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 50,
    },
    footerIconCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    footerLabelText: {
        fontSize: 8,
        fontWeight: '800',
        color: '#94A3B8',
    },
    footerValueText: {
        fontSize: 13,
        fontWeight: '900',
        color: '#1E293B',
        marginTop: -2,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.4)',
        justifyContent: 'flex-end',
    },
    modalSheet: {
        backgroundColor: '#FFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        paddingBottom: 40,
    },
    sheetHandle: {
        width: 40,
        height: 5,
        backgroundColor: '#E2E8F0',
        borderRadius: 3,
        alignSelf: 'center',
        marginBottom: 20,
    },
    sheetTitle: {
        fontSize: 18,
        fontWeight: '900',
        color: '#0F172A',
        marginBottom: 24,
        textAlign: 'center',
    },
    option: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderRadius: 18,
        backgroundColor: '#F8FAFC',
        marginBottom: 12,
    },
    optionActive: {
        backgroundColor: '#EEF2FF',
        borderWidth: 1,
        borderColor: Colors.primary + '20',
    },
    optionText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#64748B',
    },
    optionTextActive: {
        color: Colors.primary,
        fontWeight: '800',
    },
});

export default SocialLeadsScreen;
