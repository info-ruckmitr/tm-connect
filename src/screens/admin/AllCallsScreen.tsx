import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    FlatList,
    ActivityIndicator,
    RefreshControl,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { apiClient } from '../../services/api/client';
import { ADMIN_ENDPOINTS } from '../../services/api/config';
import { getTelecallerImageUrl } from '../../utils/imageHelper';
import { Modal } from 'react-native';

const { width, height } = Dimensions.get('window');

const AllCallsScreen = ({ navigation }: any) => {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [summary, setSummary] = useState<any>(null);
    const [telecallers, setTelecallers] = useState<any[]>([]);
    const [dateRange, setDateRange] = useState<any>(null);

    // Filter States
    const [selectedFilter, setSelectedFilter] = useState('today');
    const [showFilterModal, setShowFilterModal] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const fetchAllCalls = async (isRefreshing = false, filter = selectedFilter) => {
        try {
            if (!isRefreshing) setLoading(true);

            let url = `${ADMIN_ENDPOINTS.GET_ALL_CALLS}?filter=${filter}`;

            // Add custom date parameters if applicable
            if (filter === 'custom' && startDate && endDate) {
                url += `&start_date=${startDate}&end_date=${endDate}`;
            }

            const response = await apiClient.get(url);

            if (response.success && response.data) {
                const apiData = response.data.data || response.data
                setSummary(apiData.summary);
                setTelecallers(apiData.performance_summary?.telecallers || []);
                setDateRange(apiData.date_range);
            }
        } catch (error) {
            console.error('Error fetching all calls:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchAllCalls();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchAllCalls(true);
    };

    const handleFilterSelect = (filter: string) => {
        setShowFilterModal(false);
        if (filter === 'custom') {
            // Simplified custom range handling - in real app, show a date picker
            setStartDate('2026-04-01');
            setEndDate('2026-04-10');
            setSelectedFilter('custom');
            fetchAllCalls(false, 'custom');
            return;
        }
        setSelectedFilter(filter);
        fetchAllCalls(false, filter);
    };

    const getAchievement = (connected: number, attempted: number) => {
        if (!attempted) return 0;
        return Math.round((connected / attempted) * 100);
    };

    const summaryCards = [
        {
            id: 1,
            title: 'Total Calls',
            value: summary?.total_calls || '0',
            label: `Unique: ${summary?.total_unique || '0'}`,
            color: '#6366F1',
            icon: 'call'
        },
        {
            id: 2,
            title: 'Connected',
            value: summary?.connected || '0',
            label: `U-Conn: ${summary?.unique_connected || '0'}`,
            color: '#10B981',
            icon: 'checkmark-done'
        },
        {
            id: 3,
            title: 'Not Connected',
            value: summary?.not_connected || '0',
            label: 'All Leads',
            color: '#EF4444',
            icon: 'close-circle'
        },
        {
            id: 4,
            title: 'Callback',
            value: summary?.callback || '0',
            label: 'Scheduled',
            color: '#F59E0B',
            icon: 'time'
        },
    ];

    const renderSummaryCard = ({ item }: { item: any }) => (
        <View style={styles.summaryCard}>
            <View style={[styles.cardIconBox, { backgroundColor: item.color + '15' }]}>
                <Ionicons name={item.icon as any} size={22} color={item.color} />
            </View>
            <View>
                <Text style={styles.summaryValue}>{item.value}</Text>
                <Text style={styles.summaryTitle}>{item.title}</Text>
                <View style={styles.labelContainer}>
                    <Text style={[styles.summaryLabel, { color: item.color }]}>{item.label}</Text>
                </View>
            </View>
        </View>
    );

    const renderPerformanceCard = (item: any) => {
        const achievement = getAchievement(item.connected, item.attempted);

        return (
            <TouchableOpacity
                key={item.id}
                style={styles.performanceCard}
                onPress={() => navigation.navigate('TeamMemberDetail', {
                    member: { id: item.id, name: item.name }
                })}
                activeOpacity={0.7}
            >
                <View style={styles.perfHeader}>
                    <View style={styles.memberInfo}>
                        <View style={styles.avatarContainer}>
                            {item.image ? (
                                <Image
                                    source={{ uri: getTelecallerImageUrl(item.image) || undefined }}
                                    style={styles.avatarImage}
                                />
                            ) : (
                                <View style={styles.initialsCircle}>
                                    <Text style={styles.initialsText}>{item.name.charAt(0)}</Text>
                                </View>
                            )}
                            <View style={[styles.statusDot, { backgroundColor: '#10B981' }]} />
                        </View>
                        <View style={{ marginLeft: 12 }}>
                            <Text style={styles.memberName}>{item.name}</Text>
                            <Text style={styles.memberId}>{item.tm_id || 'ID Pending'}</Text>
                        </View>
                    </View>
                    <View style={styles.roleBadge}>
                        <Text style={styles.roleText}>{achievement}% achieved</Text>
                    </View>
                </View>

                <View style={styles.statsGrid}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{item.attempted}</Text>
                        <Text style={styles.statLabel}>Attempts</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{item.connected}</Text>
                        <Text style={styles.statLabel}>Connected</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{item.call_duration_formatted}</Text>
                        <Text style={styles.statLabel}>Duration</Text>
                    </View>
                </View>

                <View style={styles.progressSection}>
                    <View style={styles.progressInfo}>
                        <Text style={styles.progressLabel}>Daily Goal Progress</Text>
                        <Text style={styles.progressPercentage}>{achievement}%</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: `${Math.min(achievement, 100)}%` }]} />
                    </View>
                </View>

                <View style={styles.perfFooter}>
                    <Text style={styles.footerNote}>Callback: {item.callback} • Pending: {item.feedback_pending}</Text>
                    <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
                </View>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={{ marginTop: 10, color: Colors.textSecondary }}>Fetching team records...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.headerButton}
                >
                    <Ionicons name="arrow-back" size={24} color={Colors.text} />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Team Call Board</Text>
                    <View style={styles.dateTimeContainer}>
                        <Ionicons name="calendar-outline" size={12} color={Colors.textSecondary} />
                        <Text style={styles.headerSubtitle}>
                            {dateRange?.filter === 'today' ? 'Today' : dateRange?.start} — {dateRange?.filter === 'today' ? 'Live' : dateRange?.end}
                        </Text>
                    </View>
                </View>
                <View style={styles.headerActions}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => setShowFilterModal(true)}
                    >
                        <Ionicons name="options-outline" size={20} color={Colors.primary} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.refreshButton}
                        onPress={onRefresh}
                    >
                        <Ionicons name="refresh-outline" size={20} color={Colors.white} />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.content}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
                }
            >
                {/* Metrics Overview Header */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionHeaderTitle}>Metrics Overview</Text>
                    <View style={styles.dateBadge}>
                        <Text style={styles.dateBadgeText}>{dateRange?.filter?.toUpperCase() || 'TODAY'}</Text>
                    </View>
                </View>

                <FlatList
                    data={summaryCards}
                    renderItem={renderSummaryCard}
                    keyExtractor={item => item.id.toString()}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.summaryList}
                    key="summary-list"
                />

                <View style={[styles.sectionHeader, { marginTop: 25 }]}>
                    <Text style={styles.sectionHeaderTitle}>Individual Performance</Text>
                    <Text style={styles.memberCount}>{telecallers.length} Active</Text>
                </View>

                <View style={styles.teamList}>
                    {telecallers.map(renderPerformanceCard)}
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
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowFilterModal(false)}
                >
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Timeframe</Text>
                            <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                                <Ionicons name="close" size={24} color={Colors.text} />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.filterOption, selectedFilter === 'today' && styles.selectedOption]}
                            onPress={() => handleFilterSelect('today')}
                        >
                            <Text style={[styles.filterOptionText, selectedFilter === 'today' && styles.selectedOptionText]}>Today</Text>
                            {selectedFilter === 'today' && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.filterOption, selectedFilter === 'week' && styles.selectedOption]}
                            onPress={() => handleFilterSelect('week')}
                        >
                            <Text style={[styles.filterOptionText, selectedFilter === 'week' && styles.selectedOptionText]}>This Week</Text>
                            {selectedFilter === 'week' && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.filterOption, selectedFilter === 'month' && styles.selectedOption]}
                            onPress={() => handleFilterSelect('month')}
                        >
                            <Text style={[styles.filterOptionText, selectedFilter === 'month' && styles.selectedOptionText]}>This Month</Text>
                            {selectedFilter === 'month' && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />}
                        </TouchableOpacity>

                        <View style={styles.divider} />

                        <TouchableOpacity
                            style={[styles.filterOption, selectedFilter === 'custom' && styles.selectedOption]}
                            onPress={() => handleFilterSelect('custom')}
                        >
                            <Text style={[styles.filterOptionText, selectedFilter === 'custom' && styles.selectedOptionText]}>Custom Date Ranage</Text>
                            <Ionicons name="calendar" size={20} color={selectedFilter === 'custom' ? Colors.primary : Colors.textSecondary} />
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F7FF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#EEF2F6',
    },
    headerButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
    },
    headerTitleContainer: {
        flex: 1,
        marginLeft: 12,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B',
    },
    dateTimeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#64748B',
        marginLeft: 4,
        fontWeight: '500',
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionButton: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    refreshButton: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 4,
    },
    content: {
        paddingTop: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    sectionHeaderTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#334155',
    },
    seeAllText: {
        fontSize: 13,
        color: Colors.primary,
        fontWeight: '600',
    },
    dateBadge: {
        backgroundColor: '#EBF2FF',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    dateBadgeText: {
        fontSize: 11,
        color: Colors.primary,
        fontWeight: '800',
    },
    memberCount: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        backgroundColor: '#E2E8F0',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    summaryList: {
        paddingLeft: 16,
        paddingRight: 8,
    },
    summaryCard: {
        width: 135,
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 16,
        marginRight: 12,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    cardIconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    summaryValue: {
        fontSize: 20,
        fontWeight: '800',
        color: '#1E293B',
    },
    summaryTitle: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '600',
        marginTop: 2,
    },
    labelContainer: {
        marginTop: 4,
    },
    summaryLabel: {
        fontSize: 10,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    teamList: {
        paddingHorizontal: 16,
    },
    performanceCard: {
        backgroundColor: '#FFF',
        borderRadius: 24,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 4,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    avatarContainer: {
        width: 50,
        height: 50,
        position: 'relative',
    },
    avatarImage: {
        width: 50,
        height: 50,
        borderRadius: 18,
        backgroundColor: '#F1F5F9',
    },
    perfHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    memberInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    initialsCircle: {
        width: 50,
        height: 50,
        borderRadius: 18,
        backgroundColor: '#3B82F610',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    initialsText: {
        fontSize: 18,
        fontWeight: '800',
        color: Colors.primary,
    },
    statusDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#FFF',
        position: 'absolute',
        bottom: 0,
        right: 0,
    },
    memberName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1E293B',
    },
    memberId: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 2,
    },
    roleBadge: {
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 10,
    },
    roleText: {
        fontSize: 11,
        color: '#475569',
        fontWeight: '700',
    },
    statsGrid: {
        flexDirection: 'row',
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 12,
        marginBottom: 16,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statValue: {
        fontSize: 15,
        fontWeight: '800',
        color: '#1E293B',
    },
    statLabel: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '600',
        marginTop: 2,
    },
    progressSection: {
        marginBottom: 12,
    },
    progressInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    progressLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748B',
    },
    progressPercentage: {
        fontSize: 12,
        fontWeight: '800',
        color: Colors.primary,
    },
    progressBarBg: {
        height: 8,
        backgroundColor: '#E2E8F0',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: 4,
    },
    perfFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    footerNote: {
        fontSize: 11,
        color: '#94A3B8',
        fontStyle: 'italic',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        backgroundColor: '#FFF',
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B',
    },
    filterOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        marginBottom: 8,
    },
    selectedOption: {
        backgroundColor: '#EBF2FF',
    },
    filterOptionText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#475569',
    },
    selectedOptionText: {
        color: Colors.primary,
        fontWeight: '700',
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginVertical: 12,
    },
});

export default AllCallsScreen;
