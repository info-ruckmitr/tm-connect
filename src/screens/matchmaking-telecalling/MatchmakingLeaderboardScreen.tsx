import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView,
    TouchableOpacity, Dimensions, StatusBar, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { matchmakingTelecallingApi } from '../../services/api';

const { width, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ─── Theme ────────────────────────────────────────────────────────────────────
const PURPLE = '#5C4FD4';

const TABS = ['Regular Jobs', 'Greenline Jobs'];

// ─── Avatar Colors ────────────────────────────────────────────────────────────
const AVATAR_COLORS = ['#6E62DB', '#3B82F6', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#0EA5E9', '#14B8A6'];

// ─── Types ────────────────────────────────────────────────────────────────────
interface LeaderboardUser {
    id: string;
    name: string;
    email: string;
    mobile: string;
    emp_id: string;
    city: string;
    designation: string;
    photo_url: string;
    total_jobs: number;
    total_matches: number;
    rank: number;
    percentile: number;
}

interface LeaderboardData {
    type: string;
    period: string;
    current_user: LeaderboardUser;
    rankings: {
        team_rank: number;
        city_rank: number | null;
        total_matches: number;
        percentile: number;
    };
    leaderboard: LeaderboardUser[];
    total_telecallers: number;
}

// ─── Helper Functions ─────────────────────────────────────────────────────────
const getInitials = (name: string): string => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
};

const getAvatarColor = (index: number): string => {
    return AVATAR_COLORS[index % AVATAR_COLORS.length];
};

// ─── Avatar circle ────────────────────────────────────────────────────────────
const Avatar = ({
    initials, color, size = 48, fontSize = 18, crown = false,
}: { initials: string; color: string; size?: number; fontSize?: number; crown?: boolean }) => (
    <View style={{ alignItems: 'center' }}>
        {crown && (
            <Text style={{ fontSize: 18, marginBottom: -6, zIndex: 1 }}>👑</Text>
        )}
        <View style={{
            width: size, height: size, borderRadius: size / 2,
            backgroundColor: color, alignItems: 'center', justifyContent: 'center',
            borderWidth: 3, borderColor: 'rgba(255,255,255,0.35)',
        }}>
            <Text style={{ fontSize, fontWeight: '800', color: '#fff' }}>{initials}</Text>
        </View>
    </View>
);

// ─── Podium ───────────────────────────────────────────────────────────────────
const Podium = ({ top3 }: { top3: LeaderboardUser[] }) => {
    const first = top3[0];
    const second = top3[1];
    const third = top3[2];

    const PodiumSlot = ({
        person, height, rank, isMid,
    }: { person: LeaderboardUser; height: number; rank: number; isMid: boolean }) => (
        <View style={[pod.slot, isMid && pod.slotMid]}>
            <Avatar
                initials={getInitials(person.name)}
                color={getAvatarColor(rank - 1)}
                size={isMid ? 64 : 52}
                fontSize={isMid ? 24 : 18}
                crown={rank === 1}
            />
            <Text style={pod.name} numberOfLines={1}>{person.name.split(' ')[0]}</Text>
            <Text style={pod.pts}>{person.total_matches} Jobs</Text>
            <View style={[pod.block, { height }]}>
                <Text style={pod.blockNum}>{rank}</Text>
            </View>
        </View>
    );

    return (
        <View style={pod.container}>
            {second && <PodiumSlot person={second} height={64} rank={2} isMid={false} />}
            {first && <PodiumSlot person={first} height={90} rank={1} isMid />}
            {third && <PodiumSlot person={third} height={48} rank={3} isMid={false} />}
        </View>
    );
};

// ─── List Row ─────────────────────────────────────────────────────────────────
const ListRow = ({ item, isMe, index }: { item: LeaderboardUser; isMe: boolean; index: number }) => (
    <View style={[row.card, isMe && row.cardMe]}>
        {/* Rank */}
        <View style={[row.rankBox, isMe && row.rankBoxMe]}>
            <Text style={[row.rankNum, isMe && { color: '#fff' }]}>{item.rank}</Text>
        </View>

        {/* Avatar */}
        <View style={{
            width: 42, height: 42, borderRadius: 21,
            backgroundColor: getAvatarColor(index),
            alignItems: 'center', justifyContent: 'center',
            borderWidth: 2, borderColor: isMe ? 'rgba(255,255,255,0.5)' : '#E2E8F0',
        }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: '#fff' }}>{getInitials(item.name)}</Text>
        </View>

        {/* Info */}
        <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={[row.name, isMe && { color: '#fff' }]}>{item.name}</Text>
            <Text style={[row.sub, isMe && { color: 'rgba(255,255,255,0.7)' }]}>
                {item.city} • {item.total_matches} matches
            </Text>
        </View>

        {/* Crown for #1 */}
        {item.rank === 1 && (
            <View style={row.crownBadge}>
                <Text style={{ fontSize: 16 }}>🏆</Text>
            </View>
        )}
        {item.rank === 2 && (
            <View style={[row.crownBadge, { backgroundColor: '#F1F5F9' }]}>
                <Text style={{ fontSize: 14 }}>🥈</Text>
            </View>
        )}
        {item.rank === 3 && (
            <View style={[row.crownBadge, { backgroundColor: '#FFF7ED' }]}>
                <Text style={{ fontSize: 14 }}>🥉</Text>
            </View>
        )}
    </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────
const MatchmakingLeaderboardScreen = () => {
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(true);
    const [leaderboardData, setLeaderboardData] = useState<LeaderboardData | null>(null);

    useEffect(() => {
        fetchLeaderboard();
    }, [activeTab]);

    const fetchLeaderboard = async () => {
        try {
            setLoading(true);
            const type = activeTab === 0 ? 'regular' : 'greenline';
            console.log('Fetching leaderboard for type:', type);
            
            const response = await matchmakingTelecallingApi.leaderboard.getLeaderboard(type);
            
            console.log('Full API Response:', JSON.stringify(response, null, 2));
            
            // The API returns nested data: response.data.data contains the actual leaderboard
            const leaderboardInfo = response.data?.data || response.data;
            
            console.log('Leaderboard Info:', leaderboardInfo);
            console.log('Leaderboard array:', leaderboardInfo?.leaderboard);
            console.log('Current user:', leaderboardInfo?.current_user);
            
            if (leaderboardInfo && leaderboardInfo.leaderboard) {
                console.log('Setting leaderboard data with', leaderboardInfo.leaderboard.length, 'items');
                setLeaderboardData(leaderboardInfo);
            } else {
                console.warn('No leaderboard data found in response');
            }
        } catch (error) {
            console.error('Error fetching leaderboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const currentUser = leaderboardData?.current_user;
    const rankings = leaderboardData?.rankings;
    const leaderboard = leaderboardData?.leaderboard || [];

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

            {/* ── FIXED: only title + tab pill ── */}
            <SafeAreaView edges={['top']} style={styles.fixedHeader}>
                <Text style={styles.title}>Leaderboard</Text>
                <View style={styles.tabPill}>
                    {TABS.map((t, i) => (
                        <TouchableOpacity
                            key={i}
                            style={[styles.tabBtn, activeTab === i && styles.tabBtnActive]}
                            onPress={() => setActiveTab(i)}
                        >
                            <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>{t}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </SafeAreaView>

            {/* ── SCROLLABLE: rank card + stats + podium + list ── */}
            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#fff" />
                    <Text style={{ color: '#fff', marginTop: 12, fontSize: 14 }}>Loading leaderboard...</Text>
                </View>
            ) : (
                <ScrollView
                    style={{ flex: 1 }}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ flexGrow: 1 }}
                >
                    {/* still on the purple background */}
                    <View style={styles.scrollPurple}>
                        {/* My Rank motivational card */}
                        <View style={styles.myRankCard}>
                            <View style={styles.myRankLeft}>
                                <View style={styles.myRankBadge}>
                                    <Text style={styles.myRankBadgeText}>#{currentUser?.rank}</Text>
                                </View>
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.myRankMsg}>
                                    You are doing better than{' '}
                                    <Text style={{ fontWeight: '800' }}>{currentUser?.percentile}%</Text>
                                    {' '}of other callers!
                                </Text>
                            </View>
                        </View>

                        {/* Stats pills */}
                        <View style={styles.statsPillRow}>
                            <View style={styles.statsPill}>
                                <Ionicons name="star-outline" size={14} color="#fff" />
                                <View>
                                    <Text style={styles.statsPillLabel}>MATCHES</Text>
                                    <Text style={styles.statsPillVal}>{rankings?.total_matches}</Text>
                                </View>
                            </View>
                            <View style={styles.statsDivider} />
                            <View style={styles.statsPill}>
                                <Ionicons name="earth-outline" size={14} color="#fff" />
                                <View>
                                    <Text style={styles.statsPillLabel}>TEAM RANK</Text>
                                    <Text style={styles.statsPillVal}>#{rankings?.team_rank}</Text>
                                </View>
                            </View>
                            <View style={styles.statsDivider} />
                            <View style={styles.statsPill}>
                                <Ionicons name="location-outline" size={14} color="#fff" />
                                <View>
                                    <Text style={styles.statsPillLabel}>CITY RANK</Text>
                                    <Text style={styles.statsPillVal}>
                                        {rankings?.city_rank ? `#${rankings.city_rank}` : 'N/A'}
                                    </Text>
                                </View>
                            </View>
                        </View>

                        {/* Podium */}
                        <Podium top3={leaderboard.slice(0, 3)} />
                    </View>

                    {/* White sheet overlaps purple with rounded top corners */}
                    <View style={styles.sheet}>
                        <View style={styles.sheetHandle} />
                        {leaderboard.map((item, index) => (
                            <ListRow 
                                key={item.id} 
                                item={item} 
                                isMe={currentUser?.id === item.id}
                                index={index}
                            />
                        ))}
                        <View style={{ height: 120 }} />
                    </View>
                </ScrollView>
            )}
        </View>
    );
};

export default MatchmakingLeaderboardScreen;

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: Colors.primary },

    /* Fixed top bar: title + tab pill only */
    fixedHeader: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 20,
        paddingBottom: 12,
    },

    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primary,
    },

    title: {
        fontSize: 26, fontWeight: '800', color: '#fff',
        textAlign: 'center', marginTop: 4, marginBottom: 14,
    },

    /* Tab pill */
    tabPill: {
        flexDirection: 'row',
        backgroundColor: Colors.secondary,
        borderRadius: 30, padding: 4,
        marginBottom: 4, alignSelf: 'center',
        width: width * 0.85,
    },
    tabBtn: {
        flex: 1, paddingVertical: 8,
        borderRadius: 26, alignItems: 'center',
    },
    tabBtnActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
    tabText: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.6)' },
    tabTextActive: { color: '#fff' },

    /* Purple zone for scrollable part */
    scrollPurple: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 20,
        paddingTop: 14,
        paddingBottom: 0,
    },

    /* My rank card */
    myRankCard: {
        backgroundColor: Colors.primarySecondary,
        borderRadius: 20, padding: 16,
        flexDirection: 'row', alignItems: 'center',
        gap: 12, marginBottom: 14,
    },
    myRankLeft: {},
    myRankBadge: {
        width: 52, height: 52, borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.35)',
        alignItems: 'center', justifyContent: 'center',
    },
    myRankBadgeText: { fontSize: 18, fontWeight: '900', color: '#fff' },
    myRankMsg: { fontSize: 14, fontWeight: '600', color: '#fff', lineHeight: 20 },

    /* Stats pills */
    statsPillRow: {
        flexDirection: 'row',
        backgroundColor: Colors.secondary,
        borderRadius: 20, padding: 12,
        marginBottom: 10, alignItems: 'center',
        justifyContent: 'space-between',
    },
    statsPill: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, justifyContent: 'center' },
    statsPillLabel: { fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,0.6)', letterSpacing: 0.5 },
    statsPillVal: { fontSize: 16, fontWeight: '900', color: '#fff' },
    statsDivider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.2)' },

    /* White sheet — overlaps purple with rounded top */
    sheet: {
        backgroundColor: '#F8FAFC',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingTop: 12,
        paddingHorizontal: 16,
        marginTop: -28,
        minHeight: SCREEN_HEIGHT * 0.45,
    },
    sheetHandle: {
        width: 40, height: 4, borderRadius: 2,
        backgroundColor: '#CBD5E1',
        alignSelf: 'center', marginBottom: 16,
    },
    listContent: { paddingHorizontal: 16, paddingTop: 4 },
});

const pod = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
        paddingBottom: 32,
        gap: 0,
    },
    slot: {
        flex: 1, alignItems: 'center', gap: 4,
    },
    slotMid: { marginBottom: 12 },
    name: { fontSize: 12, fontWeight: '700', color: '#fff', textAlign: 'center' },
    pts: { fontSize: 10, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },
    block: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        width: '85%',
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingBottom: 6,
        marginTop: 4,
    },
    blockNum: { fontSize: 22, fontWeight: '900', color: 'rgba(255,255,255,0.5)' },
});

const row = StyleSheet.create({
    card: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#fff', borderRadius: 18,
        padding: 12, marginBottom: 10,
        borderWidth: 1, borderColor: '#F1F5F9',
        gap: 0,
        shadowColor: '#0F172A', shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
    },
    cardMe: {
        backgroundColor: PURPLE,
        borderColor: PURPLE,
    },
    rankBox: {
        width: 30, height: 30, borderRadius: 10,
        backgroundColor: '#F1F5F9',
        alignItems: 'center', justifyContent: 'center',
        marginRight: 10,
    },
    rankBoxMe: { backgroundColor: 'rgba(255,255,255,0.25)' },
    rankNum: { fontSize: 13, fontWeight: '800', color: '#64748B' },
    name: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
    sub: { fontSize: 11, fontWeight: '500', color: '#94A3B8', marginTop: 2 },
    crownBadge: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: '#FFFBEB',
        alignItems: 'center', justifyContent: 'center',
        marginLeft: 8,
    },
});
