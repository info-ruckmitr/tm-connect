import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    FlatList,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useResponsiveScale } from '../../hooks/responsive';
import { Colors } from '../../theme/colors';
import { api } from '../../services/api';

interface Performer {
    rank: number;
    id: string;
    name: string;
    emp_id: string;
    image: string;
    total_calls: number;
    total_amount: number;
    amount_display: string;
    conversion_rate: string;
}

const TrendsScreen = ({ navigation }: any) => {
    const { scale } = useResponsiveScale();
    const [activeTab, setActiveTab] = useState('week');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [trendsData, setTrendsData] = useState<{
        top_three: Performer[];
        global_rankings: Performer[];
        period: { start: string; end: string };
    } | null>(null);

    const tabs = [
        { id: 'week', label: 'Week' },
        { id: 'month', label: 'Month' },
        { id: 'year', label: 'Year' }
    ];

    const fetchTrends = useCallback(async (filter: string, isRefresh = false) => {
        if (!isRefresh) setLoading(true);
        try {
            const response = await api.performance.getTopPerformance(filter);
            if (response.success && response.data?.status) {
                setTrendsData({
                    top_three: response.data.top_three || [],
                    global_rankings: response.data.global_rankings || [],
                    period: response.data.period
                });
            }
        } catch (error) {
            console.error('Error fetching top performance:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchTrends(activeTab);
    }, [activeTab, fetchTrends]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchTrends(activeTab, true);
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.headerBtn}>
                <Ionicons name="arrow-back" size={24} color="#0F172A" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Top Performance</Text>
            <TouchableOpacity style={styles.headerBtn} onPress={onRefresh}>
                <Ionicons name="refresh" size={24} color="#0F172A" />
            </TouchableOpacity>
        </View>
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

    const renderLeaderboard = () => {
        const topThree = trendsData?.top_three || [];
        const first = topThree.find(p => p.rank === 1);
        const second = topThree.find(p => p.rank === 2);
        const third = topThree.find(p => p.rank === 3);

        return (
            <View style={[styles.leaderboardContainer, { paddingVertical: scale(30), marginTop: scale(10) }]}>
                <View style={styles.podiumRow}>
                    {/* Rank 2 */}
                    <View style={styles.podiumItem}>
                        <View style={[styles.avatarWrapperSmall, { width: scale(80), height: scale(80) }]}>
                            {second?.image ? (
                                <Image source={{ uri: second.image }} style={styles.avatarSmall} />
                            ) : (
                                <View style={[styles.avatarSmall, styles.avatarPlaceholder]}>
                                    <FontAwesome6 name="circle-user" size={scale(30)} color="#94A3B8" />
                                </View>
                            )}
                            <View style={[styles.rankBadge, { backgroundColor: '#94A3B8', width: scale(26), height: scale(26), borderRadius: scale(13) }]}>
                                <Text style={styles.rankBadgeText}>2</Text>
                            </View>
                        </View>
                        <Text style={[styles.podiumName, { fontSize: scale(13) }]} numberOfLines={1}>{second?.name || '---'}</Text>
                        <Text style={[styles.podiumAmount, { fontSize: scale(17) }]}>{second?.amount_display || '₹0'}</Text>
                    </View>

                    {/* Rank 1 */}
                    <View style={[styles.podiumItem, styles.podiumItemMain]}>
                        <View style={[styles.crownContainer, { marginBottom: scale(-10) }]}>
                            <FontAwesome6 name="crown" size={scale(24)} color="#F59E0B" iconStyle="solid" />
                        </View>
                        <View style={[styles.avatarWrapperLarge, { width: scale(100), height: scale(100) }]}>
                            {first?.image ? (
                                <Image source={{ uri: first.image }} style={styles.avatarLarge} />
                            ) : (
                                <View style={[styles.avatarLarge, styles.avatarPlaceholder]}>
                                    <FontAwesome6 name="circle-user" size={scale(40)} color="#94A3B8" />
                                </View>
                            )}
                            <View style={[styles.rankBadgeLarge, { backgroundColor: '#2563EB', width: scale(36), height: scale(36), borderRadius: scale(18) }]}>
                                <Text style={styles.rankBadgeText}>1</Text>
                            </View>
                        </View>
                        <Text style={[styles.podiumNameMain, { fontSize: scale(16) }]} numberOfLines={1}>{first?.name || '---'}</Text>
                        <Text style={[styles.podiumAmountMain, { fontSize: scale(22) }]}>{first?.amount_display || '₹0'}</Text>
                    </View>

                    {/* Rank 3 */}
                    <View style={styles.podiumItem}>
                        <View style={[styles.avatarWrapperSmall, { width: scale(80), height: scale(80) }]}>
                            {third?.image ? (
                                <Image source={{ uri: third.image }} style={styles.avatarSmall} />
                            ) : (
                                <View style={[styles.avatarSmall, styles.avatarPlaceholder]}>
                                    <FontAwesome6 name="circle-user" size={scale(30)} color="#94A3B8" />
                                </View>
                            )}
                            <View style={[styles.rankBadge, { backgroundColor: '#EA580C', width: scale(26), height: scale(26), borderRadius: scale(13) }]}>
                                <Text style={styles.rankBadgeText}>3</Text>
                            </View>
                        </View>
                        <Text style={[styles.podiumName, { fontSize: scale(13) }]} numberOfLines={1}>{third?.name || '---'}</Text>
                        <Text style={[styles.podiumAmount, { fontSize: scale(17) }]}>{third?.amount_display || '₹0'}</Text>
                    </View>
                </View>
            </View>
        );
    };

    const renderRankingItem = ({ item }: { item: Performer }) => (
        <View style={styles.rankingCard}>
            <View style={styles.rankingLeft}>
                <Text style={styles.rankNumber}>{item.rank}</Text>
                <View style={[styles.rankAvatarContainer, { width: scale(46), height: scale(46) }]}>
                    {item.image ? (
                        <Image source={{ uri: item.image }} style={styles.rankAvatar} />
                    ) : (
                        <View style={styles.rankAvatarPlaceholder}>
                            <FontAwesome6 name="circle-user" size={scale(24)} color="#94A3B8" />
                        </View>
                    )}
                </View>
                <View style={styles.rankInfo}>
                    <Text style={[styles.rankName, { fontSize: scale(15) }]} numberOfLines={1}>{item.name}</Text>
                    <View style={styles.rankStats}>
                        <View style={styles.rankStatRow}>
                            <Ionicons name="call" size={scale(12)} color="#64748B" />
                            <Text style={[styles.rankStatText, { fontSize: scale(10) }]}>{item.total_calls} calls</Text>
                        </View>
                    </View>
                </View>
            </View>
            <View style={styles.rankingRight}>
                <Text style={[styles.rankAmount, { fontSize: scale(15) }]}>{item.amount_display}</Text>
                <View style={styles.rankStatRow}>
                    <Ionicons
                        name="trending-up"
                        size={scale(12)}
                        color="#10B981"
                    />
                    <Text style={[
                        styles.rankStatText,
                        { fontSize: scale(10), color: '#10B981' }
                    ]}>
                        {item.conversion_rate}
                    </Text>
                </View>
            </View>
        </View>
    );

    if (loading && !trendsData) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                {renderHeader()}
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            </SafeAreaView>
        );
    }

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
                {renderLeaderboard()}

                <View style={[styles.globalRankingsHeader, { marginTop: scale(35), marginBottom: scale(15) }]}>
                    <Text style={[styles.globalRankingsTitle, { fontSize: scale(13) }]}>GLOBAL RANKINGS</Text>
                </View>

                <FlatList
                    data={trendsData?.global_rankings || []}
                    renderItem={renderRankingItem}
                    keyExtractor={(item) => item.id}
                    scrollEnabled={false}
                    contentContainerStyle={styles.rankingList}
                    ListEmptyComponent={
                        <View style={{ alignItems: 'center', padding: scale(20) }}>
                            <Text style={{ color: '#94A3B8' }}>No global rankings available</Text>
                        </View>
                    }
                />

                <View style={{ height: scale(100) }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    headerBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0F172A',
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#F1F5F9',
        padding: 4,
        marginTop: 10,
        marginBottom: 20,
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
    leaderboardContainer: {
        backgroundColor: '#EFF6FF',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    podiumRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'flex-end',
        paddingHorizontal: 20,
    },
    podiumItem: {
        alignItems: 'center',
        width: '30%',
    },
    podiumItemMain: {
        width: '40%',
        marginBottom: 10,
    },
    crownContainer: {
        zIndex: 1,
    },
    avatarWrapperLarge: {
        borderRadius: 20,
        borderWidth: 4,
        borderColor: '#93C5FD',
        position: 'relative',
        marginBottom: 12,
        backgroundColor: '#FFFFFF',
    },
    avatarLarge: {
        width: '100%',
        height: '100%',
        borderRadius: 16,
    },
    avatarWrapperSmall: {
        borderRadius: 20,
        borderWidth: 3,
        borderColor: '#E2E8F0',
        position: 'relative',
        marginBottom: 12,
        backgroundColor: '#FFFFFF',
    },
    avatarSmall: {
        width: '100%',
        height: '100%',
        borderRadius: 18,
    },
    avatarPlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
    },
    rankBadge: {
        position: 'absolute',
        bottom: -8,
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    rankBadgeLarge: {
        position: 'absolute',
        bottom: -10,
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#FFFFFF',
    },
    rankBadgeText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '800',
    },
    podiumName: {
        fontWeight: '700',
        color: '#1E293B',
        textAlign: 'center',
        marginBottom: 6,
    },
    podiumAmount: {
        fontWeight: '800',
        color: Colors.primary,
    },
    podiumNameMain: {
        fontWeight: '800',
        color: '#1E293B',
        textAlign: 'center',
        marginBottom: 8,
    },
    podiumAmountMain: {
        fontWeight: '900',
        color: '#1E40AF',
    },
    globalRankingsHeader: {
        paddingHorizontal: 20,
    },
    globalRankingsTitle: {
        fontWeight: '800',
        color: '#64748B',
        letterSpacing: 1.2,
    },
    rankingList: {
        paddingHorizontal: 15,
        paddingBottom: 40,
    },
    rankingCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        padding: 12,
        borderRadius: 24,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#64748B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 2,
    },
    rankingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    rankNumber: {
        fontSize: 16,
        fontWeight: '800',
        color: '#94A3B8',
        width: 35,
        textAlign: 'center',
    },
    rankAvatarContainer: {
        borderRadius: 16,
        backgroundColor: '#F1F5F9',
        marginRight: 15,
        overflow: 'hidden',
    },
    rankAvatar: {
        width: '100%',
        height: '100%',
    },
    rankAvatarPlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFEDD5',
    },
    rankInfo: {
        flex: 1,
    },
    rankName: {
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 4,
    },
    rankStats: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 15,
    },
    rankStatRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    rankStatText: {
        color: '#64748B',
        fontWeight: '600',
    },
    rankingRight: {
        alignItems: 'center',
    },
    rankAmount: {
        fontWeight: '800',
        color: '#1E293B',
    },
    scrollContent: {
        flexGrow: 1,
        backgroundColor: '#FFFFFF',
    }
});

export default TrendsScreen;
