import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';
import { useAppDispatch, useAppSelector } from '../../store';
import { logout } from '../../store/actions/authActions';
import { getUserPhotoUrl } from '../../utils/imageHelper';

const ProfileScreen = ({ navigation }: any) => {
    const { scale } = useResponsiveScale();
    const dispatch = useAppDispatch();
    const { user } = useAppSelector(state => state.auth);

    // Get user data
    const userPhotoUrl = getUserPhotoUrl(user);
    const userName = user?.name || 'User';
    const userRole = user?.emp_for === 'welcome-call' ? 'DRIVER CARE MITR' : user?.employee_details?.designation || 'Telecalling';
    const userEmpId = user?.employee_details?.emp_id || 'N/A';

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await dispatch(logout());
                        // Navigation will be handled automatically by RootNavigator
                    },
                },
            ],
            { cancelable: true }
        );
    };

    const renderHeader = () => (
        <View style={[styles.header, { height: scale(60) }]}>
            <TouchableOpacity
                onPress={() => navigation?.goBack()}
                style={[styles.headerBtn, { width: scale(40), height: scale(40) }]}
            >
                <Ionicons name="arrow-back" size={scale(24)} color={Colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { fontSize: scale(20) }]}>My Profile</Text>
            <TouchableOpacity style={[styles.headerBtn, { width: scale(40), height: scale(40) }]}>
                <Ionicons name="settings-sharp" size={scale(24)} color={Colors.text} />
            </TouchableOpacity>
        </View>
    );

    const renderProfileInfo = () => (
        <View style={styles.profileSection}>
            <View style={styles.avatarContainer}>
                <View style={[styles.avatarBorder, { width: scale(110), height: scale(110), borderRadius: scale(55) }]}>
                    {userPhotoUrl ? (
                        <Image
                            source={{ uri: userPhotoUrl }}
                            style={[styles.avatar, { width: scale(100), height: scale(100), borderRadius: scale(50) }]}
                        />
                    ) : (
                        <View style={[styles.avatar, { width: scale(100), height: scale(100), borderRadius: scale(50), justifyContent: 'center', alignItems: 'center' }]}>
                            <FontAwesome6 name="user" size={scale(40)} color="#94A3B8" />
                        </View>
                    )}
                </View>
                <View style={[styles.onlineDot, { width: scale(16), height: scale(16), borderRadius: scale(8), bottom: scale(8), right: scale(8) }]} />
            </View>
            <Text style={[styles.userName, { fontSize: scale(24), marginTop: scale(12) }]}>{userName}</Text>
            <View style={[styles.roleBadge, { paddingHorizontal: scale(16), paddingVertical: scale(6), borderRadius: scale(20), marginTop: scale(8) }]}>
                <Text style={[styles.roleText, { fontSize: scale(14) }]}>{userRole}</Text>
            </View>
            <Text style={[styles.employeeId, { fontSize: scale(14), marginTop: scale(8) }]}>Employee ID: {userEmpId}</Text>
        </View>
    );

    const renderStatCard = (icon: string, label: string, value: string, isHighlighted = false) => (
        <View style={[
            styles.statCard,
            { padding: scale(16), borderRadius: scale(20) },
            isHighlighted && styles.statCardHighlighted
        ]}>
            <View style={styles.statIconHeader}>
                <Ionicons name={icon as any} size={scale(20)} color={Colors.primary} />
                <Text style={[styles.statLabel, { fontSize: scale(12), marginLeft: scale(8) }]}>{label}</Text>
            </View>
            <Text style={[styles.statValue, { fontSize: scale(22), marginTop: scale(8) }]}>{value}</Text>
        </View>
    );

    const renderPreferenceItem = (icon: string, label: string) => (
        <TouchableOpacity style={[styles.preferenceItem, { paddingVertical: scale(12) }]}>
            <View style={styles.preferenceLeft}>
                <View style={[styles.preferenceIconContainer, { width: scale(42), height: scale(42), borderRadius: scale(21) }]}>
                    <Ionicons name={icon as any} size={scale(20)} color={Colors.textSecondary} />
                </View>
                <Text style={[styles.preferenceLabel, { fontSize: scale(16), marginLeft: scale(12) }]}>{label}</Text>
            </View>
            <Ionicons name="chevron-forward" size={scale(20)} color="#94A3B8" />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {renderHeader()}

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {renderProfileInfo()}

                <View style={[styles.sectionContainer, { marginTop: scale(24) }]}>
                    <Text style={[styles.sectionTitle, { fontSize: scale(18), marginBottom: scale(16) }]}>Performance Overview</Text>
                    <View style={styles.statsGrid}>
                        <View style={styles.statsRow}>
                            {renderStatCard('call', 'TOTAL CALLS', '1,240')}
                            {/* {renderStatCard('medal', 'LEADS WON', '86')} */}
                            {renderStatCard('trending-up', 'CONVERSION', '6.9%', true)}
                        </View>
                        <View style={styles.statsRow}>
                            {renderStatCard('time', 'TALK TIME', '42h 15m')}
                        </View>
                    </View>
                </View>

                <View style={[styles.sectionContainer, { marginTop: scale(24) }]}>
                    <Text style={[styles.sectionTitle, { fontSize: scale(18), marginBottom: scale(12) }]}>Preferences</Text>
                    <View style={styles.preferencesList}>
                        {renderPreferenceItem('person', 'Account Settings')}
                        {renderPreferenceItem('notifications', 'Notification Preferences')}
                        {renderPreferenceItem('mic', 'Audio & Microphone Settings')}
                    </View>
                </View>

                <TouchableOpacity 
                    style={[styles.logoutButton, { height: scale(56), borderRadius: scale(28), marginTop: scale(32), marginBottom: scale(40) }]}
                    onPress={handleLogout}
                >
                    <Ionicons name="log-out-outline" size={scale(24)} color={Colors.error} />
                    <Text style={[styles.logoutText, { fontSize: scale(18), marginLeft: scale(8) }]}>Logout</Text>
                </TouchableOpacity>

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
        paddingHorizontal: 16,
    },
    headerBtn: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontWeight: '800',
        color: Colors.text,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    profileSection: {
        alignItems: 'center',
        marginTop: 20,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatarBorder: {
        backgroundColor: '#EEF2FF', // Very light lavender
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatar: {
        backgroundColor: '#E2E8F0',
    },
    onlineDot: {
        position: 'absolute',
        backgroundColor: '#22C55E', // Green-500
        borderWidth: 3,
        borderColor: '#FFFFFF',
    },
    userName: {
        fontWeight: '800',
        color: '#1E293B',
    },
    roleBadge: {
        backgroundColor: Colors.background, // Light lavender
    },
    roleText: {
        color: Colors.primary, // Indigo
        fontWeight: '700',
    },
    employeeId: {
        color: '#94A3B8',
        fontWeight: '600',
    },
    sectionContainer: {
        width: '100%',
    },
    sectionTitle: {
        fontWeight: '800',
        color: '#0F172A',
    },
    statsGrid: {
        gap: 12,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    statCard: {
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
    statCardHighlighted: {
        borderColor: '#C7D2FE', // Indigo-200 for highlighting
        backgroundColor: '#F9FAFB',
    },
    statIconHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statLabel: {
        fontWeight: '700',
        color: '#64748B',
        letterSpacing: 0.5,
    },
    statValue: {
        fontWeight: '800',
        color: '#1E293B',
    },
    preferencesList: {
        width: '100%',
    },
    preferenceItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    preferenceLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    preferenceIconContainer: {
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    preferenceLabel: {
        fontWeight: '600',
        color: '#1E293B',
    },
    logoutButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#FEE2E2',
    },
    logoutText: {
        fontWeight: '700',
        color: Colors.error,
    },
});

export default ProfileScreen;
