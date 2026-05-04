import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useResponsiveScale } from '../../hooks/responsive';
import { Colors } from '../../theme/colors';
import { api } from '../../services/api';
import { useAppSelector } from '../../store';
import { getUserPhotoUrl } from '../../utils/imageHelper';

const PerformanceScreen = ({ navigation }: any) => {
    const { scale } = useResponsiveScale();
    const [activeTab, setActiveTab] = useState('today');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [performanceData, setPerformanceData] = useState<any>(null);
    const [socialLeadsTotal, setSocialLeadsTotal] = useState(0);
    const { user } = useAppSelector(state => state.auth);

    const tabs = [
        { id: 'today', label: 'Today' },
        { id: 'weekly', label: 'Weekly' },
        { id: 'monthly', label: 'Monthly' }
    ];

    const fetchPerformance = useCallback(async (filter: string, isRefresh = false) => {
        if (!isRefresh) setLoading(true);
        try {
            const [perfResponse, socialResponse] = await Promise.all([
                api.performance.getPerformance(filter),
                api.performance.getSocialLeads()
            ]);

            if (perfResponse.success && perfResponse.data?.status) {
                setPerformanceData(perfResponse.data.data);
            }
            if (socialResponse.success) {
                setSocialLeadsTotal(socialResponse.data?.total || 0);
            }
        } catch (error) {
            console.error('Error fetching performance:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchPerformance(activeTab);
    }, [activeTab, fetchPerformance]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchPerformance(activeTab, true);
    };

    // Get user photo URL
    const userPhotoUrl = getUserPhotoUrl(user);
    const userName = user?.name || 'User';
    const userRole = user?.emp_for === 'welcome-call' ? 'DRIVER CARE MITR' : user?.employee_details?.designation || 'Telecalling';
    const userEmpId = user?.employee_details?.emp_id || 'N/A';

    const renderHeader = () => (
        <View style={styles.header}>
            {/* ── Fixed Header ── */}
            <View style={styles.userInfo}>
                <TouchableOpacity
                    style={styles.profileImageContainer}
                    onPress={() => navigation.navigate('Profile')}
                >
                    {userPhotoUrl ? (
                        <Image
                            source={{ uri: userPhotoUrl }}
                            style={styles.profileImage}
                        />
                    ) : (
                        <View style={styles.profileImagePlaceholder}>
                            <FontAwesome6 name="user" size={24} color="#FFFFFF" />
                        </View>
                    )}
                </TouchableOpacity>
                <View>
                    <Text style={styles.userName}>{userName}</Text>
                    {/* <Text style={styles.userEmpId}>{userEmpId}</Text> */}
                    <Text style={styles.userRole}>{userRole}</Text>
                    {/* <Text style={styles.userRole}>Performance</Text> */}
                </View>
            </View>
            {/* <Text style={styles.headerTitle}>Performance</Text> */}
            <TouchableOpacity style={styles.headerBtn} onPress={onRefresh}>
                <Text style={styles.headerTitle}>Performance</Text>
            </TouchableOpacity>
        </View >
    );

    const renderTabs = () => (
        <View style={[styles.tabContainer, { height: scale(54), marginHorizontal: scale(16), borderRadius: scale(27) }]}>
            {tabs.map((tab) => (
                <TouchableOpacity
                    key={tab.id}
                    onPress={() => setActiveTab(tab.id)}
                    style={[
                        styles.tabItem,
                        activeTab === tab.id && styles.activeTabItem,
                    ]}
                >
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === tab.id && styles.activeTabText,
                            { fontSize: scale(14) }
                        ]}
                    >
                        {tab.label}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );

    if (loading && !performanceData) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                {renderHeader()}
                <View style={[styles.centerContainer, { flex: 1 }]}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            </SafeAreaView>
        );
    }

    const { total_calls, summary_cards, subscriptions, call_distribution, total_duration, idle_time_breakdown } = performanceData || {};

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {renderHeader()}

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
                }
            >
                {renderTabs()}

                {/* Total Calls Card */}
                <TouchableOpacity
                    style={[styles.totalCallsCard, { marginHorizontal: scale(16), padding: scale(12), borderRadius: scale(24) }]}
                    onPress={() => navigation.navigate('PerformanceCalls', { filter: activeTab })}
                >
                    <View style={[styles.cardHeader, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(12) }]}>
                        <Text style={[styles.cardLabel, { fontSize: scale(12) }]}>TOTAL CALLS</Text>

                        {/* Integrated Duration - Top Right Corner */}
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
                            <Ionicons name="time" size={scale(14)} color="#FFFFFF" />
                            <Text style={{ color: '#FFFFFF', fontSize: scale(11), fontWeight: '700', marginLeft: scale(5) }}>
                                {total_duration?.formatted || '0m'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.cardValueRow}>
                        <Text style={[styles.cardValue, { fontSize: scale(38) }]}>
                            {total_calls?.unique_call || 0}/{total_calls?.count || 0}
                        </Text>
                        {total_calls?.trend && (
                            <View style={[styles.percentageBadge, { paddingHorizontal: scale(8), paddingVertical: scale(4), borderRadius: scale(12) }]}>
                                <Text style={[styles.percentageText, { fontSize: scale(12) }]}>{total_calls.trend}</Text>
                            </View>
                        )}
                    </View>

                    <Text style={[styles.targetText, { fontSize: scale(14), marginTop: scale(4) }]}>
                        {total_calls?.target_label || 'No targets set'}
                    </Text>

                    <View style={styles.cardIconBackground}>
                        <Ionicons name="call" size={scale(100)} color="rgba(255,255,255,0.1)" />
                    </View>
                </TouchableOpacity>

                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    <View style={styles.statsRow}>
                        <View style={[styles.smallCard, { padding: scale(10), borderRadius: scale(20) }]}>
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="checkmark-circle" size={scale(18)} color="#10B981" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(14) }]}>Connected Call</Text>
                            </View>
                            <Text style={[styles.smallCardValue, { fontSize: scale(18) }]}>
                                {summary_cards?.connected?.total_unique_connected || 0}/{summary_cards?.connected?.count || 0}
                            </Text>
                            <View style={[styles.progressBarContainer, { height: scale(6) }]}>
                                <View style={[styles.progressBar, { width: `${summary_cards?.connected?.percentage || 0}%`, backgroundColor: '#10B981' }]} />
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.smallCard, { padding: scale(10), borderRadius: scale(20) }]}
                            onPress={() => navigation.navigate('NotConnectedCalls')}
                        >
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="close-circle" size={scale(18)} color="#EF4444" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(14) }]}>Not Connected</Text>
                            </View>
                            <Text style={[styles.smallCardValue, { fontSize: scale(24) }]}>{summary_cards?.not_connected?.count || 0}</Text>
                            <View style={[styles.progressBarContainer, { height: scale(6) }]}>
                                <View style={[styles.progressBar, { width: `${summary_cards?.not_connected?.percentage || 0}%`, backgroundColor: '#EF4444' }]} />
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.statsRow}>
                        <View style={[styles.smallCard, { padding: scale(10), borderRadius: scale(20) }]}>
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="call" size={scale(18)} color="#6366F1" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(14) }]}>Callback Call</Text>
                            </View>
                            <Text style={[styles.smallCardValue, { fontSize: scale(24) }]}>{summary_cards?.callback_later?.count || 0}</Text>
                            <View style={[styles.progressBarContainer, { height: scale(6) }]}>
                                <View style={[styles.progressBar, { width: `${summary_cards?.callback_later?.percentage || 0}%`, backgroundColor: '#6366F1' }]} />
                            </View>
                        </View>

                        <View style={[styles.smallCard, { padding: scale(10), borderRadius: scale(20) }]}>
                            <View style={styles.smallCardHeader}>
                                <Ionicons name="time" size={scale(18)} color="#94A3B8" />
                                <Text style={[styles.smallCardTitle, { fontSize: scale(14) }]}>Pending Call</Text>
                            </View>
                            <Text style={[styles.smallCardValue, { fontSize: scale(24) }]}>{summary_cards?.pending?.count || 0}</Text>
                            <View style={[styles.progressBarContainer, { height: scale(6) }]}>
                                <View style={[styles.progressBar, { width: `${summary_cards?.pending?.percentage || 0}%`, backgroundColor: '#94A3B8' }]} />
                            </View>
                        </View>
                    </View>


                    {/* Subscription Full Width Card */}
                    <View style={styles.statsRow}>
                        <TouchableOpacity
                            style={[styles.smallCard, { padding: scale(12), borderRadius: scale(12) }]}
                            onPress={() => navigation.navigate('SubscriptionsList')}
                        >
                            <View style={[styles.smallCardHeader, { justifyContent: 'space-between', width: '100%', alignItems: 'center' }]}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(8) }}>
                                    <View style={{ backgroundColor: '#EEF2FF', padding: scale(8), borderRadius: scale(10) }}>
                                        <FontAwesome6 name="credit-card" size={scale(16)} color={Colors.primary} iconStyle="solid" />
                                    </View>
                                    <View>
                                        <Text style={[styles.smallCardTitle, { fontSize: scale(14) }]}>Subscriptions</Text>
                                        <Text style={{ fontSize: scale(9), color: '#94A3B8', fontWeight: '600' }}>Updated: {subscriptions?.last_update || 'Just now'}</Text>
                                    </View>
                                </View>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text style={{ fontSize: scale(10), color: '#94A3B8', fontWeight: '700', marginBottom: 2 }}>COUNT</Text>
                                    <View style={{ backgroundColor: '#EEF2FF', paddingHorizontal: scale(10), paddingVertical: scale(2), borderRadius: scale(12) }}>
                                        <Text style={{ fontSize: scale(12), color: Colors.primary, fontWeight: '800' }}>{subscriptions?.count || 0}</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={{ marginTop: scale(16) }}>
                                <Text style={[styles.smallCardValue, { fontSize: scale(32), marginBottom: scale(8), color: '#0F172A' }]}>
                                    <FontAwesome6 name="indian-rupee-sign" iconStyle="solid" size={scale(24)} color={Colors.primary} />
                                    {' '}{subscriptions?.total_amount?.toLocaleString() || 0}
                                </Text>
                                <View style={[styles.progressBarContainer, { height: scale(8), backgroundColor: '#F1F5F9' }]}>
                                    <View style={[styles.progressBar, { width: '100%', backgroundColor: Colors.primary }]} />
                                </View>
                                <Text style={[styles.smallCardSubtext, { fontSize: scale(11), marginTop: scale(8), color: '#64748B' }]}>
                                    {subscriptions?.label || 'ACTIVE SUBSCRIPTIONS'}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.statsRow}>
                        <TouchableOpacity
                            style={[styles.smallCard, { padding: scale(12), borderRadius: scale(12) }]}
                            onPress={() => navigation.navigate('SocialMediaLeadsList')}
                        >
                            <View style={[styles.smallCardHeader, { justifyContent: 'space-between', width: '100%', alignItems: 'center' }]}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(8) }}>
                                    <View style={{ backgroundColor: '#EEF2FF', padding: scale(8), borderRadius: scale(10) }}>
                                        <Ionicons name="globe-outline" size={scale(18)} color="#EAB308" />
                                    </View>
                                    <View>
                                        <Text style={[styles.smallCardTitle, { fontSize: scale(14) }]}>Social Media Leads</Text>
                                        <Text style={{ fontSize: scale(9), color: '#94A3B8', fontWeight: '600' }}>Updated: Just now</Text>
                                    </View>
                                </View>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text style={{ fontSize: scale(10), color: '#94A3B8', fontWeight: '700', marginBottom: 2 }}>COUNT</Text>
                                    <View style={{ backgroundColor: '#EEF2FF', paddingHorizontal: scale(10), paddingVertical: scale(2), borderRadius: scale(12) }}>
                                        <Text style={{ fontSize: scale(12), color: Colors.primary, fontWeight: '800' }}>{socialLeadsTotal}</Text>
                                    </View>
                                </View>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Call Distribution Card */}
                <View style={[styles.distributionCard, { marginHorizontal: scale(16), padding: scale(20), borderRadius: scale(24) }]}>
                    <View style={styles.distributionHeader}>
                        <Text style={[styles.distributionTitle, { fontSize: scale(16) }]}>Call Distribution</Text>
                        <Ionicons name="information-circle-outline" size={scale(20)} color="#94A3B8" />
                    </View>

                    <View style={styles.distributionContent}>
                        <View style={[styles.donutChartContainer, { width: scale(120), height: scale(120) }]}>
                            <View style={[styles.donutInner, { width: scale(90), height: scale(90) }]}>
                                <Text style={[styles.donutPercent, { fontSize: scale(20) }]}>{call_distribution?.ivr_percentage || 0}%</Text>
                                <Text style={{ fontSize: scale(9), color: '#94A3B8', fontWeight: '700' }}>IVR</Text>
                            </View>
                            <View style={[styles.donutSegment, {
                                borderColor: Colors.primary,
                                borderTopColor: Colors.primary,
                                borderRightColor: Colors.primary,
                                transform: [{ rotate: '45deg' }]
                            }]} />
                        </View>

                        <View style={styles.distributionLegend}>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendDot, { backgroundColor: Colors.primary, width: scale(8), height: scale(8) }]} />
                                <Text style={[styles.legendLabel, { fontSize: scale(14) }]}>IVR Calls</Text>
                                <Text style={[styles.legendValue, { fontSize: scale(14) }]}>{call_distribution?.ivr_calls || 0}</Text>
                            </View>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendDot, { backgroundColor: '#C7D2FE', width: scale(8), height: scale(8) }]} />
                                <Text style={[styles.legendLabel, { fontSize: scale(14) }]}>Manual</Text>
                                <Text style={[styles.legendValue, { fontSize: scale(14) }]}>{call_distribution?.manual_calls || 0}</Text>
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.detailButton, { marginTop: scale(20), height: scale(48), borderRadius: scale(12) }]}
                        onPress={() => navigation.navigate('PerformanceCalls', { filter: activeTab })}
                    >
                        <Text style={[styles.detailButtonText, { fontSize: scale(14) }]}>View Detailed Log</Text>
                    </TouchableOpacity>
                </View>

                {/* Idle Time Breakdown */}
                {idle_time_breakdown && idle_time_breakdown.length > 0 && (
                    <View style={{ marginHorizontal: scale(16), marginTop: scale(20) }}>
                        <Text style={{ fontSize: scale(16), fontWeight: '800', color: '#1E293B', marginBottom: scale(12) }}>Idle Time Analysis</Text>
                        
                        {idle_time_breakdown.map((item: any, index: number) => (
                            <View key={index} style={[styles.distributionCard, { padding: scale(16), borderRadius: scale(20), marginBottom: scale(12) }]}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: scale(16), paddingBottom: scale(12), borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(8) }}>
                                        <View style={{ backgroundColor: '#FEF2F2', padding: scale(8), borderRadius: scale(10) }}>
                                            <Ionicons name="timer-outline" size={scale(18)} color="#EF4444" />
                                        </View>
                                        <View>
                                            <Text style={{ fontSize: scale(14), fontWeight: '700', color: '#1E293B' }}>{item.day}</Text>
                                            <Text style={{ fontSize: scale(11), color: '#64748B', fontWeight: '500' }}>{item.date}</Text>
                                        </View>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={{ fontSize: scale(10), color: '#94A3B8', fontWeight: '700', marginBottom: 2 }}>TOTAL IDLE</Text>
                                        <Text style={{ fontSize: scale(14), color: '#EF4444', fontWeight: '800' }}>{item.total_idle_time}</Text>
                                    </View>
                                </View>

                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: scale(16) }}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ fontSize: scale(10), color: '#64748B', fontWeight: '600', marginBottom: scale(4) }}>First Call</Text>
                                        <Text style={{ fontSize: scale(13), color: '#1E293B', fontWeight: '700' }}>{item.first_call_time}</Text>
                                    </View>
                                    <View style={{ flex: 1, alignItems: 'center' }}>
                                        <Text style={{ fontSize: scale(10), color: '#64748B', fontWeight: '600', marginBottom: scale(4) }}>Last Call</Text>
                                        <Text style={{ fontSize: scale(13), color: '#1E293B', fontWeight: '700' }}>{item.last_call_time}</Text>
                                    </View>
                                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                        <Text style={{ fontSize: scale(10), color: '#64748B', fontWeight: '600', marginBottom: scale(4) }}>Avg. Idle</Text>
                                        <Text style={{ fontSize: scale(13), color: '#1E293B', fontWeight: '700' }}>{item.average_idle_time}</Text>
                                    </View>
                                </View>

                                <View style={{ backgroundColor: '#F8FAFC', padding: scale(12), borderRadius: scale(12), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(6) }}>
                                        <Ionicons name="pause-circle" size={scale(16)} color="#94A3B8" />
                                        <Text style={{ fontSize: scale(12), color: '#64748B', fontWeight: '600' }}>Idle Gaps</Text>
                                    </View>
                                    <View style={{ backgroundColor: '#E2E8F0', paddingHorizontal: scale(8), paddingVertical: scale(2), borderRadius: scale(8) }}>
                                        <Text style={{ fontSize: scale(12), color: '#334155', fontWeight: '700' }}>{item.idle_gaps_count}</Text>
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                <View style={{ height: scale(120) }} />
            </ScrollView>

            <TouchableOpacity
                style={[styles.fab, { width: scale(56), height: scale(56), bottom: scale(110), right: scale(20), borderRadius: scale(28) }]}
                onPress={() => navigation.navigate('pending_call')}
            >
                <View style={styles.fabInner}>
                    <Ionicons name="call" size={scale(24)} color="#FFFFFF" />
                </View>
            </TouchableOpacity>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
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
    profileImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    profileImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#64748B',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
    },
    userRole: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3B82F6',
    },
    userEmpId: {
        fontSize: 11,
        color: '#64748B',
    },
    headerBtn: {
        width: 90,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: '#111827',
    },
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
    tabText: {
        fontWeight: '600',
        color: '#64748B',
    },
    activeTabText: {
        color: Colors.primary,
    },
    scrollContent: {
        paddingBottom: 20,
    },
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
    cardHeader: {
        marginBottom: 8,
    },
    cardLabel: {
        color: 'rgba(255,255,255,0.7)',
        fontWeight: '700',
        letterSpacing: 1,
    },
    cardValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 8,
    },
    cardValue: {
        color: '#FFFFFF',
        fontWeight: '800',
    },
    percentageBadge: {
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    percentageText: {
        color: '#FFFFFF',
        fontWeight: '700',
    },
    targetText: {
        color: 'rgba(255,255,255,0.8)',
        fontWeight: '500',
    },
    cardIconBackground: {
        position: 'absolute',
        bottom: -20,
        right: -10,
        opacity: 0.5,
    },
    statsGrid: {
        paddingHorizontal: 16,
        gap: 12,
        marginBottom: 20,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 16,
    },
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
    smallCardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    smallCardTitle: {
        fontWeight: '600',
        color: '#64748B',
    },
    smallCardValue: {
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 12,
    },
    progressBarContainer: {
        width: '100%',
        backgroundColor: '#F1F5F9',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        borderRadius: 3,
    },
    smallCardSubtext: {
        fontWeight: '700',
        color: '#94A3B8',
        letterSpacing: 0.5,
    },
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
    distributionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    distributionTitle: {
        fontWeight: '800',
        color: '#1E293B',
    },
    distributionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
    },
    donutChartContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 60,
        borderWidth: 12,
        borderColor: '#EEF2FF',
        position: 'relative',
    },
    donutSegment: {
        position: 'absolute',
        top: -12,
        left: -12,
        right: -12,
        bottom: -12,
        borderWidth: 12,
        borderRadius: 60,
        borderTopColor: 'transparent',
        borderLeftColor: 'transparent',
    },
    donutInner: {
        backgroundColor: '#FFFFFF',
        borderRadius: 45,
        justifyContent: 'center',
        alignItems: 'center',
    },
    donutPercent: {
        fontWeight: '800',
        color: '#1E293B',
    },
    distributionLegend: {
        gap: 12,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    legendDot: {
        borderRadius: 4,
    },
    legendLabel: {
        fontWeight: '600',
        color: '#64748B',
        width: 80,
    },
    legendValue: {
        fontWeight: '800',
        color: '#1E293B',
    },
    detailButton: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    detailButtonText: {
        fontWeight: '700',
        color: Colors.primary,
    },
    fab: {
        position: 'absolute',
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
    fabInner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
});

export default PerformanceScreen;
