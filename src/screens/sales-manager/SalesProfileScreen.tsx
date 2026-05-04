import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useAppSelector, useAppDispatch } from '../../store';
import { logout } from '../../store/slices/authSlice';

const SalesProfileScreen = () => {
    const { user } = useAppSelector(state => state.auth);
    const dispatch = useAppDispatch();

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: () => dispatch(logout()) }
        ]);
    };

    const ProfileOption = ({ icon, label, subLabel, color = '#1E293B', onPress }: any) => (
        <TouchableOpacity style={styles.optionItem} onPress={onPress}>
            <View style={[styles.optionIcon, { backgroundColor: `${color}10` }]}>
                <Ionicons name={icon} size={22} color={color} />
            </View>
            <View style={styles.optionText}>
                <Text style={styles.optionLabel}>{label}</Text>
                {subLabel && <Text style={styles.optionSubLabel}>{subLabel}</Text>}
            </View>
            <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Profile Header */}
                <View style={styles.profileHeader}>
                    <View style={styles.avatarWrapper}>
                        <Image
                            source={{ uri: 'https://randomuser.me/api/portraits/men/85.jpg' }}
                            style={styles.profileAvatar}
                        />
                        <TouchableOpacity style={styles.editAvatarBtn}>
                            <Ionicons name="camera" size={16} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.profileName}>{user?.name || 'Vikram Singh'}</Text>
                    <Text style={styles.profileRole}>SALES MANAGER • DELHI HUB</Text>

                    <View style={styles.hubBadge}>
                        <Ionicons name="location" size={12} color="#3B82F6" />
                        <Text style={styles.hubText}>North Regional Center</Text>
                    </View>
                </View>

                {/* Account Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Account Settings</Text>
                    <View style={styles.optionsContainer}>
                        <ProfileOption
                            icon="person-outline"
                            label="Personal Information"
                            subLabel="Name, Email, Phone Number"
                            color="#3B82F6"
                        />
                        <ProfileOption
                            icon="shield-checkmark-outline"
                            label="Security"
                            subLabel="Password, Biometric Lock"
                            color="#8B5CF6"
                        />
                        <ProfileOption
                            icon="notifications-outline"
                            label="Notifications"
                            subLabel="Manage alerts and sounds"
                            color="#F59E0B"
                        />
                    </View>
                </View>

                {/* Team & Operations Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Operations</Text>
                    <View style={styles.optionsContainer}>
                        <ProfileOption
                            icon="people-outline"
                            label="Team Management"
                            subLabel="Approve permissions, roles"
                            color="#10B981"
                        />
                        <ProfileOption
                            icon="briefcase-outline"
                            label="Business Logs"
                            subLabel="Audit history of lead changes"
                            color="#6366F1"
                        />
                    </View>
                </View>

                {/* Support Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Support</Text>
                    <View style={styles.optionsContainer}>
                        <ProfileOption icon="help-circle-outline" label="Help Center" color="#64748B" />
                        <ProfileOption icon="information-circle-outline" label="About App" color="#64748B" />
                    </View>
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={22} color="#EF4444" />
                    <Text style={styles.logoutText}>Sign Out</Text>
                </TouchableOpacity>

                <View style={styles.versionInfo}>
                    <Text style={styles.versionText}>TeleChamps • Version 2.4.0 (Build 152)</Text>
                    <Text style={styles.developerText}>Made with ❤️ for Logistics Leaders</Text>
                </View>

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
    profileHeader: {
        alignItems: 'center',
        paddingVertical: 30,
        backgroundColor: '#FFFFFF',
    },
    avatarWrapper: {
        position: 'relative',
        marginBottom: 16,
    },
    profileAvatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#F1F5F9',
        borderWidth: 4,
        borderColor: '#F8FAFC',
    },
    editAvatarBtn: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        backgroundColor: '#3B82F6',
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: '#FFFFFF',
    },
    profileName: {
        fontSize: 22,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 4,
    },
    profileRole: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748B',
        letterSpacing: 1,
        marginBottom: 12,
    },
    hubBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    hubText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3B82F6',
        marginLeft: 6,
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 25,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#94A3B8',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 12,
        marginLeft: 4,
    },
    optionsContainer: {
        backgroundColor: '#F8FAFC',
        borderRadius: 24,
        padding: 8,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    optionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    optionIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    optionText: {
        flex: 1,
    },
    optionLabel: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 2,
    },
    optionSubLabel: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        marginHorizontal: 20,
        height: 56,
        backgroundColor: '#FEF2F2',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#EF4444',
    },
    versionInfo: {
        alignItems: 'center',
        marginTop: 30,
        paddingBottom: 20,
    },
    versionText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
    },
    developerText: {
        fontSize: 11,
        color: '#CBD5E1',
        fontWeight: '500',
        marginTop: 4,
    }
});

export default SalesProfileScreen;
