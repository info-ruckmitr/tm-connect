import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    StatusBar,
    TextInput,
    Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';

const { width } = Dimensions.get('window');

// ─── Mock Data ───────────────────────────────────────────────────────────────

const TEAM_MEMBERS = [
    {
        id: '1',
        name: 'Rahul Kumar',
        designation: 'Senior Sales Executive',
        leads: 45,
        target: '₹12.5L',
        achieved: '₹10.2L',
        status: 'Active',
        avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
    },
    {
        id: '2',
        name: 'Sneha Sharma',
        designation: 'Sales Executive',
        leads: 38,
        target: '₹10.0L',
        achieved: '₹9.5L',
        status: 'On Call',
        avatar: 'https://randomuser.me/api/portraits/women/44.jpg'
    },
    {
        id: '3',
        name: 'Amit Patel',
        designation: 'Sales Executive',
        leads: 41,
        target: '₹10.0L',
        achieved: '₹7.8L',
        status: 'Offline',
        avatar: 'https://randomuser.me/api/portraits/men/67.jpg'
    },
    {
        id: '4',
        name: 'Priya Verma',
        designation: 'Junior Sales Executive',
        leads: 35,
        target: '₹8.0L',
        achieved: '₹6.4L',
        status: 'Active',
        avatar: 'https://randomuser.me/api/portraits/women/68.jpg'
    },
    {
        id: '5',
        name: 'Vikash Yadav',
        designation: 'Senior Sales Executive',
        leads: 52,
        target: '₹15.0L',
        achieved: '₹14.8L',
        status: 'Active',
        avatar: 'https://randomuser.me/api/portraits/men/52.jpg'
    }
];

// ─── Screen Component ────────────────────────────────────────────────────────

const SalesTeamScreen = () => {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredTeam = TEAM_MEMBERS.filter(member =>
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.designation.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderMemberCard = ({ item }: { item: typeof TEAM_MEMBERS[0] }) => {
        const progress = parseFloat(item.achieved.replace('₹', '').replace('L', '')) /
            parseFloat(item.target.replace('₹', '').replace('L', ''));

        return (
            <TouchableOpacity style={styles.memberCard} activeOpacity={0.7}>
                <View style={styles.cardHeader}>
                    <View style={styles.avatarContainer}>
                        <Image source={{ uri: item.avatar }} style={styles.avatar} />
                        <View style={[styles.statusIndicator, { backgroundColor: item.status === 'Offline' ? '#94A3B8' : '#10B981' }]} />
                    </View>
                    <View style={styles.memberInfo}>
                        <Text style={styles.memberName}>{item.name}</Text>
                        <Text style={styles.memberDesignation}>{item.designation}</Text>
                    </View>
                    <TouchableOpacity style={styles.chatBtn}>
                        <Ionicons name="chatbubble-ellipses-outline" size={20} color="#3B82F6" />
                    </TouchableOpacity>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>LEADS</Text>
                        <Text style={styles.statValue}>{item.leads}</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>ACHIEVED</Text>
                        <Text style={styles.statValue}>{item.achieved}</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>TARGET</Text>
                        <Text style={styles.statValue}>{item.target}</Text>
                    </View>
                </View>

                <View style={styles.progressSection}>
                    <View style={styles.progressHeader}>
                        <Text style={styles.progressLabel}>Target Completion</Text>
                        <Text style={styles.progressPercent}>{Math.round(progress * 100)}%</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
                    </View>
                </View>

                <View style={styles.cardFooter}>
                    <Text style={styles.statusText}>Current Status: <Text style={{ color: item.status === 'Offline' ? '#64748B' : '#10B981', fontWeight: '800' }}>{item.status}</Text></Text>
                    <TouchableOpacity style={styles.viewProfileBtn}>
                        <Text style={styles.viewProfileText}>View Performance</Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>My Team</Text>
                    <Text style={styles.headerSubtitle}>{TEAM_MEMBERS.length} Active Members</Text>
                </View>
                <TouchableOpacity style={styles.addMemberBtn}>
                    <Ionicons name="person-add-outline" size={22} color="#FFF" />
                </TouchableOpacity>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <View style={styles.searchInputWrapper}>
                    <Ionicons name="search-outline" size={20} color="#94A3B8" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search team members..."
                        placeholderTextColor="#94A3B8"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            {/* Team List */}
            <FlatList
                data={filteredTeam}
                renderItem={renderMemberCard}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={
                    <View style={styles.quickStatsRow}>
                        <View style={styles.quickStat}>
                            <Text style={styles.quickStatVal}>₹50.0L</Text>
                            <Text style={styles.quickStatLab}>Team Target</Text>
                        </View>
                        <View style={styles.quickStat}>
                            <Text style={styles.quickStatVal}>₹42.8L</Text>
                            <Text style={styles.quickStatLab}>Total Sales</Text>
                        </View>
                    </View>
                }
            />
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
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#1E293B',
    },
    headerSubtitle: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '500',
    },
    addMemberBtn: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#3B82F6',
        alignItems: 'center',
        justifyContent: 'center',
    },
    searchContainer: {
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    searchInputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 14,
        color: '#1E293B',
    },
    listContent: {
        padding: 20,
        paddingBottom: 100, // For floating tab bar
    },
    quickStatsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        gap: 12,
    },
    quickStat: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        alignItems: 'center',
    },
    quickStatVal: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 4,
    },
    quickStatLab: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '600',
    },
    memberCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#1E293B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 15,
        backgroundColor: '#F1F5F9',
    },
    statusIndicator: {
        position: 'absolute',
        bottom: -2,
        right: -2,
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    memberInfo: {
        flex: 1,
        marginLeft: 15,
    },
    memberName: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 2,
    },
    memberDesignation: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '600',
    },
    chatBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#EFF6FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 12,
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 9,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    statValue: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1E293B',
    },
    statDivider: {
        width: 1,
        height: 24,
        backgroundColor: '#E2E8F0',
    },
    progressSection: {
        marginBottom: 16,
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    progressLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#475569',
    },
    progressPercent: {
        fontSize: 14,
        fontWeight: '800',
        color: '#3B82F6',
    },
    progressBarBg: {
        height: 8,
        backgroundColor: '#F1F5F9',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#3B82F6',
        borderRadius: 4,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F8FAFC',
        paddingTop: 12,
    },
    statusText: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    viewProfileBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#3B82F6',
    },
    viewProfileText: {
        fontSize: 12,
        color: '#3B82F6',
        fontWeight: '700',
    }
});

export default SalesTeamScreen;
