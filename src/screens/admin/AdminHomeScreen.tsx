import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useAppSelector } from '../../store';
import { Colors } from '../../theme/colors';
import { apiClient } from '../../services/api/client';
import { getTelecallerImageUrl } from '../../utils/imageHelper';

const { width } = Dimensions.get('window');

interface AdminDashboardData {
    total_today: {
        count: number;
        total_amount: string;
        telecaller_subscription: string;
        matchmaking_amount: string;
    };
    all_Total: {
        count: number;
        total_amount: string;
        telecaller_subscription: string;
        matchmaking_amount: string;
    };
    telecallers: Array<{
        id: number;
        name: string;
        tc_for: string;
        today: {
            count: number;
            total_amount: any;
            telecaller_subscription: any;
            matchmaking_amount: any;
        };
        total_amount: string;
    }>;
    admin_team: Array<{
        id: number;
        name: string;
        image: string;
    }>;
}

const AdminHomeScreen = ({ navigation }: any) => {
    const { user, token } = useAppSelector(state => state.auth);
    const userName = user?.name || 'Admin User';
    const userDesignation = user?.employee_details?.designation || 'Administrator';

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);

    const modules = [
        { id: 1, name: 'All Calls', icon: 'call-outline', color: '#FFF4EB', iconColor: '#F59E0B' },
        { id: 2, name: 'Social Calls', icon: 'globe-outline', color: '#EBF2FF', iconColor: '#3B82F6' },
        { id: 3, name: 'Registration Leads', icon: 'people-outline', color: '#FFEBEF', iconColor: '#FF6B8B' },
        { id: 4, name: 'Bills', icon: 'receipt-outline', color: '#EBFDFF', iconColor: '#10B981' },
    ];

    const fetchDashboardData = async () => {
        try {
            if (token) {
                apiClient.setAuthToken(token);
            }
            const response = await apiClient.get('/admin/home');
            if (response.success && response.data?.data) {
                setDashboardData(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching admin dashboard:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        fetchDashboardData();
    }, []);

    if (loading && !refreshing) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.headerIcon}>
                    <Ionicons name="grid-outline" size={24} color={Colors.text} />
                </TouchableOpacity>
                <View style={{ alignItems: 'center' }}>
                    <Text style={styles.headerTitle}>{userName}</Text>
                    <Text style={{ fontSize: 12, color: Colors.textSecondary }}>{userDesignation}</Text>
                </View>
                <TouchableOpacity style={styles.headerIcon}>
                    <View style={styles.notificationDot} />
                    <Ionicons name="notifications-outline" size={24} color={Colors.text} />
                </TouchableOpacity>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
                }
            >
                {/* Balance Section */}
                <View style={styles.balanceSection}>
                    <Text style={styles.balanceLabel}>Total balance</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                        <Text style={styles.balanceAmount}>₹{dashboardData?.total_today?.total_amount || '0.00'}</Text>
                        <Text style={styles.totalAmountDivider}> / </Text>
                        <Text style={styles.allTotalAmount}>₹{dashboardData?.all_Total?.total_amount || '0.00'}</Text>
                    </View>
                </View>

                {/* Card Section */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.cardScrollContent}
                    snapToInterval={width * 0.75 + 20}
                    decelerationRate="fast"
                >
                    {dashboardData?.telecallers?.map((tc, index) => {
                        // Cycle through colors
                        const colors = ['#9A88F6', '#7CD9CC', '#FF6B8B', '#3B82F6'];
                        const bgColor = colors[index % colors.length];

                        return (
                            <View key={tc.id} style={[styles.creditCard, { backgroundColor: bgColor, shadowColor: bgColor }]}>
                                <View style={styles.cardCircle1} />
                                <View style={styles.cardCircle2} />

                                <View style={styles.cardHeader}>
                                    <Text style={styles.cardTypeText}>{tc.tc_for === 'welcome-call' ? 'Telecalling' : 'Matchmaking'}</Text>
                                    <Ionicons name="wifi-outline" size={20} color="#FFF" style={{ transform: [{ rotate: '90deg' }] }} />
                                </View>

                                <View style={styles.cardDetailsContainer}>
                                    <Text style={styles.todayAmountLabel}>Today: ₹{tc.today?.total_amount || '0'}</Text>
                                    <Text style={styles.totalAmountLabel}>Total: ₹{tc.total_amount || '0'}</Text>
                                </View>

                                <View style={styles.cardFooter}>
                                    <Text style={styles.cardHolderName}>{tc.name}</Text>
                                    {/* <Text style={styles.cardExpiry}>ID: {tc.id}</Text> */}
                                </View>
                            </View>
                        );
                    })}
                </ScrollView>

                {/* Quick Modules Section */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Modules</Text>
                    <TouchableOpacity>
                        <Text style={styles.seeAllText}>See All</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modulesContainer}>
                    {modules.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            style={styles.moduleItem}
                            onPress={() => {
                                if (item.name === 'Registration Leads') {
                                    navigation.navigate('RegistrationLeads');
                                } else if (item.name === 'Social Calls') {
                                    navigation.navigate('SocialLeads');
                                } else if (item.name === 'All Calls') {
                                    navigation.navigate('AllCalls');
                                }
                            }}
                        >
                            <View style={[styles.moduleIconContainer, { backgroundColor: item.color }]}>
                                <Ionicons name={item.icon as any} size={24} color={item.iconColor} />
                            </View>
                            <Text style={styles.moduleName}>{item.name}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Team Section */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Champs Team</Text>
                </View>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.teamScrollContent}
                >
                    <TouchableOpacity style={styles.addButton}>
                        <View style={styles.addIconContainer}>
                            <Ionicons name="add" size={28} color={Colors.textSecondary} />
                        </View>
                        <Text style={styles.addText}>Add</Text>
                    </TouchableOpacity>

                    {dashboardData?.admin_team?.map((person) => (
                        <TouchableOpacity
                            key={person.id}
                            style={styles.teamMember}
                            onPress={() => navigation.navigate('TeamMemberDetail', { member: person })}
                        >
                            <Image source={{ uri: getTelecallerImageUrl(person.image) || undefined }} style={styles.avatar} />
                            <Text style={styles.memberName}>{person.name}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Bottom Spacer for the custom tab bar if any */}
                <View style={{ height: 100 }} />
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
        paddingVertical: 10,
    },
    headerIcon: {
        width: 45,
        height: 45,
        borderRadius: 12,
        backgroundColor: '#F8F9FE',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text,
    },
    notificationDot: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF6B8B',
        zIndex: 1,
        borderWidth: 1.5,
        borderColor: '#F8F9FE',
    },
    scrollContent: {
        paddingTop: 20,
    },
    balanceSection: {
        paddingHorizontal: 25,
        marginBottom: 20,
    },
    balanceLabel: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    balanceAmount: {
        fontSize: 32,
        fontWeight: 'bold',
        color: Colors.text,
    },
    totalAmountDivider: {
        fontSize: 24,
        color: Colors.textSecondary,
        marginHorizontal: 8,
    },
    allTotalAmount: {
        fontSize: 20,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    cardScrollContent: {
        paddingHorizontal: 20,
        gap: 20,
        paddingBottom: 25,
    },
    creditCard: {
        width: width * 0.75,
        height: 200,
        backgroundColor: '#9A88F6',
        borderRadius: 30,
        padding: 25,
        justifyContent: 'space-between',
        overflow: 'hidden',
        shadowColor: '#9A88F6',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 10,
    },
    cardCircle1: {
        position: 'absolute',
        top: -50,
        right: -50,
        width: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    cardCircle2: {
        position: 'absolute',
        bottom: -30,
        left: 20,
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    cardTypeText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
        opacity: 0.9,
    },
    cardChipContainer: {
        marginTop: 10,
    },
    cardChip: {
        width: 45,
        height: 35,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    cardDetailsContainer: {
        marginTop: 20,
    },
    todayAmountLabel: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    totalAmountLabel: {
        color: '#FFF',
        fontSize: 12,
        opacity: 0.8,
        marginTop: 4,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    cardHolderName: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
    cardExpiry: {
        color: '#FFF',
        fontSize: 14,
        opacity: 0.8,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 25,
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text,
    },
    seeAllText: {
        fontSize: 14,
        color: Colors.primary,
        fontWeight: '600',
    },
    modulesContainer: {
        paddingLeft: 25,
        paddingRight: 15,
        marginBottom: 30,
    },
    moduleItem: {
        alignItems: 'center',
        marginRight: 20,
    },
    moduleIconContainer: {
        width: 65,
        height: 65,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    moduleName: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    teamScrollContent: {
        paddingHorizontal: 25,
        paddingBottom: 10,
    },
    addButton: {
        alignItems: 'center',
        marginRight: 20,
    },
    addIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 2,
        borderColor: '#F1F5F9',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    addText: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
    teamMember: {
        alignItems: 'center',
        marginRight: 20,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginBottom: 8,
        backgroundColor: '#F1F5F9',
    },
    memberName: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.textSecondary,
    },
});

export default AdminHomeScreen;
