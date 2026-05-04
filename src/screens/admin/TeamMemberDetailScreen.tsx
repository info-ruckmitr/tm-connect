import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    TextInput,
    Dimensions,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { apiClient } from '../../services/api/client';
import { getTelecallerImageUrl } from '../../utils/imageHelper';

const { width } = Dimensions.get('window');

interface MemberDetailData {
    telecaller_details: {
        name: string;
        tm_empID: string;
        tc_for: string;
        image: string;
    };
    total_calls: {
        count: number;
        unique_call: number;
        target_label: string;
    };
    summary_cards: {
        [key: string]: {
            count: number;
            total_unique_connected?: number;
            label: string;
            percentage: number;
        };
    };
    total_duration: {
        seconds: number;
        formatted: string;
    };
    call_distribution: {
        ivr_calls: number;
        manual_calls: number;
    };
    subscriptions: {
        count: number;
        total_amount: number | string;
        telecaller_subscription: number | string;
        matchmaking_amount: number | string;
    };
    driver_job_matchmaking?: {
        total_matched: number;
        selected_count: string | number;
        rejected_count: string | number;
        pending_count: string | number;
        not_selected: string | number;
        unique_jobs_matched: number;
        unique_drivers_matched: number;
    };
}

const TeamMemberDetailScreen = ({ route, navigation }: any) => {
    const { member } = route.params || {};

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [memberData, setMemberData] = useState<MemberDetailData | null>(null);
    const [selectedFilter, setSelectedFilter] = useState('all');

    const fetchMemberData = async (filter = selectedFilter) => {
        try {
            const response = await apiClient.post(`/admin/get-temp-byId?filter=${filter}`, {
                user_id: member?.id?.toString() || "3"
            });
            if (response.success && response.data?.data) {
                setMemberData(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching member detail:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchMemberData();
    }, [member?.id, selectedFilter]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchMemberData();
    };

    const dates = [
        { id: 1, label: 'Today Calls', value: 'all' },
        { id: 2, label: 'Weekly Calls', value: 'weekly' },
        { id: 3, label: 'Monthly Calls', value: 'monthly' },
    ];

    const summaryItems = memberData ? Object.entries(memberData.summary_cards).map(([key, value]) => ({
        id: key,
        title: value.label,
        count: value.count.toString(),
        uniqueCount: value.total_unique_connected,
        percentage: `${value.percentage}%`,
        color: key === 'connected' ? '#7C73E6' : key === 'not_connected' ? '#3B82F6' : key === 'callback_later' ? '#F59E0B' : '#6B7280'
    })) : [];

    if (loading && !refreshing) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' }}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
                    <Ionicons name="arrow-back" size={24} color={Colors.text} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.monthSelector}>
                    <Text style={styles.monthText}>{memberData?.telecaller_details.tc_for === 'welcome-call' ? 'Telecalling' : 'Matchmaking'}</Text>
                </TouchableOpacity>

                <Image
                    source={{ uri: getTelecallerImageUrl(memberData?.telecaller_details.image) || 'https://i.pravatar.cc/150' }}
                    style={styles.headerAvatar}
                />
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
            >
                <View style={styles.welcomeSection}>
                    <Text style={styles.dateText}>{memberData?.telecaller_details.name} - {memberData?.telecaller_details.tm_empID}</Text>
                    <Text style={styles.mainTitle}>Total Calls: {memberData?.total_calls.count}{"\n"}{memberData?.total_calls.unique_call} Unique</Text>
                </View>

                {/* Date Filter Tabs */}
                <View style={styles.tabsContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {dates.map((date) => {
                            const isActive = selectedFilter === date.value;
                            return (
                                <TouchableOpacity
                                    key={date.id}
                                    style={[styles.tab, isActive && styles.activeTab]}
                                    onPress={() => setSelectedFilter(date.value)}
                                >
                                    <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                                        {date.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>

                <Text style={styles.motivationalText}>
                    {memberData?.total_calls.target_label || "It's a good day to start tracking performance, you can make important decisions or plan them."}
                </Text>

                {/* Summary Cards Grid */}
                <View style={styles.tasksList}>
                    {summaryItems.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            style={[styles.taskCard, { backgroundColor: item.color }]}
                            onPress={() => navigation.navigate('MemberCallsList', {
                                category: item.id === 'connected' ? 'Connected' : item.id === 'not_connected' ? 'Not Connected' : item.id === 'callback_later' ? 'Callback' : 'All',
                                memberName: memberData?.telecaller_details.name,
                                userId: member?.id,
                                dateFilter: selectedFilter
                            })}
                        >
                            <View style={styles.taskCardHeader}>
                                <Text style={styles.taskTitle}>{item.title}</Text>
                                {/* <TouchableOpacity>
                                    <Ionicons name="ellipsis-horizontal" size={20} color="#FFF" />
                                </TouchableOpacity> */}
                            </View>

                            <View>
                                <Text style={styles.taskTime}>
                                    {item.uniqueCount !== undefined ? `${item.uniqueCount}/${item.count}` : item.count}
                                </Text>
                                {item.uniqueCount !== undefined && (
                                    <Text style={styles.uniqueCountText}>Unique / Total</Text>
                                )}
                            </View>

                            <View style={styles.avatarStack}>
                                <Text style={styles.percentageText}>{item.percentage}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Duration & Distribution Grid */}
                {memberData && (
                    <View style={styles.additionalStatsGrid}>
                        <View style={styles.statBox}>
                            <View style={styles.statIconContainer}>
                                <Ionicons name="time" size={24} color="#7C73E6" />
                            </View>
                            <Text style={styles.statLabel}>Total Duration</Text>
                            <Text style={styles.statValue}>{memberData.total_duration.formatted}</Text>
                        </View>

                        <View style={styles.statBox}>
                            <View style={[styles.statIconContainer, { backgroundColor: '#EBF2FF' }]}>
                                <Ionicons name="call" size={24} color="#3B82F6" />
                            </View>
                            <Text style={styles.statLabel}>Call Type</Text>
                            <Text style={styles.statValue}>IVR: {memberData.call_distribution.ivr_calls}</Text>
                            <Text style={styles.statSubValue}>Manual: {memberData.call_distribution.manual_calls}</Text>
                        </View>
                    </View>
                )}

                {/* Subscription Section */}
                {memberData && (
                    <View style={styles.subscriptionSection}>
                        <Text style={styles.sectionTitle}>Subscription Summary</Text>
                        <View style={styles.subscriptionCard}>
                            <View style={styles.subRow}>
                                <View style={styles.subItem}>
                                    <Text style={styles.subLabel}>Total Subscriptions</Text>
                                    <Text style={styles.subValue}>{memberData.subscriptions.count}</Text>
                                </View>
                                <View style={styles.subItem}>
                                    <Text style={styles.subLabel}>Total Amount</Text>
                                    <Text style={[styles.subValue, { color: Colors.primary }]}>₹{memberData.subscriptions.total_amount}</Text>
                                </View>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.subRow}>
                                <View style={styles.subItem}>
                                    <Text style={styles.subLabel}>Telecaller Sub.</Text>
                                    <Text style={styles.subValue}>₹{memberData.subscriptions.telecaller_subscription}</Text>
                                </View>
                                <View style={styles.subItem}>
                                    <Text style={styles.subLabel}>Matchmaking</Text>
                                    <Text style={styles.subValue}>₹{memberData.subscriptions.matchmaking_amount}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                )}

                {/* Driver Job Matchmaking Section */}
                {memberData?.telecaller_details.tc_for === 'match-making' && memberData?.driver_job_matchmaking && (
                    <View style={styles.subscriptionSection}>
                        <Text style={styles.sectionTitle}>Driver Job Matchmaking</Text>
                        <View style={[styles.subscriptionCard, { backgroundColor: '#F0F9FF' }]}>
                            <View style={styles.subRow}>
                                <View style={styles.subItem}>
                                    <Text style={styles.subLabel}>Total Matched</Text>
                                    <Text style={styles.subValue}>{memberData.driver_job_matchmaking.total_matched}</Text>
                                </View>
                                <View style={styles.subItem}>
                                    <Text style={styles.subLabel}>Unique Jobs</Text>
                                    <Text style={styles.subValue}>{memberData.driver_job_matchmaking.unique_jobs_matched}</Text>
                                </View>
                                <View style={styles.subItem}>
                                    <Text style={styles.subLabel}>Unique Drivers</Text>
                                    <Text style={styles.subValue}>{memberData.driver_job_matchmaking.unique_drivers_matched}</Text>
                                </View>
                            </View>

                            <View style={styles.divider} />

                            <View style={styles.subRow}>
                                <View style={styles.subItem}>
                                    <Text style={styles.subLabel}>Selected</Text>
                                    <Text style={[styles.subValue, { color: '#10B981' }]}>{memberData.driver_job_matchmaking.selected_count}</Text>
                                </View>
                                <View style={styles.subItem}>
                                    <Text style={styles.subLabel}>Rejected</Text>
                                    <Text style={[styles.subValue, { color: '#EF4444' }]}>{memberData.driver_job_matchmaking.rejected_count}</Text>
                                </View>
                                <View style={styles.subItem}>
                                    <Text style={styles.subLabel}>Pending</Text>
                                    <Text style={[styles.subValue, { color: '#F59E0B' }]}>{memberData.driver_job_matchmaking.pending_count}</Text>
                                </View>
                                <View style={styles.subItem}>
                                    <Text style={styles.subLabel}>Not Selected</Text>
                                    <Text style={styles.subValue}>{memberData.driver_job_matchmaking.not_selected}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                )}

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Floating Action Button */}
            {/* <TouchableOpacity style={styles.fab}>
                <Ionicons name="add" size={30} color="#FFF" />
            </TouchableOpacity> */}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    iconButton: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    monthSelector: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    monthText: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.text,
        marginRight: 5,
    },
    headerAvatar: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
        borderWidth: 2,
        borderColor: Colors.primary,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 10,
    },
    welcomeSection: {
        marginTop: 20,
        marginBottom: 25,
    },
    dateText: {
        fontSize: 16,
        color: Colors.textSecondary,
        marginBottom: 8,
    },
    mainTitle: {
        fontSize: 42,
        fontWeight: '500',
        color: Colors.text,
        lineHeight: 50,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderRadius: 25,
        paddingHorizontal: 20,
        height: 56,
        marginBottom: 25,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
        color: Colors.text,
    },
    tabsContainer: {
        marginBottom: 20,
    },
    tab: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 25,
        backgroundColor: '#F3F4F6',
        marginRight: 10,
    },
    activeTab: {
        backgroundColor: '#000',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    activeTabText: {
        color: '#FFF',
    },
    motivationalText: {
        fontSize: 15,
        color: Colors.textSecondary,
        lineHeight: 22,
        marginBottom: 25,
    },
    tasksList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    taskCard: {
        width: '48%', // Roughly half width
        borderRadius: 24,
        padding: 20,
        marginBottom: 15,
        // ... other styles
    },
    taskCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    taskTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#FFF',
        flex: 1,
        marginRight: 10,
    },
    taskTime: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFF',
    },
    uniqueCountText: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.7)',
        fontWeight: '600',
    },
    avatarStack: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    percentageText: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        fontWeight: '600',
    },
    additionalStatsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    statBox: {
        width: '48%',
        backgroundColor: '#F3F4F6',
        borderRadius: 24,
        padding: 20,
    },
    statIconContainer: {
        width: 45,
        height: 45,
        borderRadius: 15,
        backgroundColor: '#F3EEFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    statLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        fontWeight: '600',
    },
    statValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
        marginTop: 4,
    },
    statSubValue: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    subscriptionSection: {
        marginTop: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: 15,
    },
    subscriptionCard: {
        backgroundColor: '#F9FAFB',
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    subRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    subItem: {
        flex: 1,
    },
    subLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    subValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
    },
    divider: {
        height: 1,
        backgroundColor: '#E5E7EB',
        marginVertical: 15,
    },
    infoSection: {
        marginTop: 20,
        backgroundColor: '#F3F4F6',
        borderRadius: 20,
        padding: 20,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    infoText: {
        fontSize: 14,
        color: Colors.text,
        marginLeft: 10,
    },
    stackAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: '#FFF',
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        width: 65,
        height: 65,
        borderRadius: 32.5,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
});

export default TeamMemberDetailScreen;
