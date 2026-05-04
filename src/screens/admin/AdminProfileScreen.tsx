import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Image, ScrollView } from 'react-native';
import { Colors } from '../../theme/colors';
import { useAppDispatch, useAppSelector } from '../../store';
import { logout } from '../../store/actions/authActions';
import Ionicons from '@react-native-vector-icons/ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getUserPhotoUrl } from '../../utils/imageHelper';

const AdminProfileScreen = () => {
    const dispatch = useAppDispatch();
    const { user } = useAppSelector(state => state.auth);
    
    const userPhotoUrl = getUserPhotoUrl(user);

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: () => dispatch(logout())
                },
            ]
        );
    };

    const InfoRow = ({ icon, label, value }: { icon: string, label: string, value: string }) => (
        <View style={styles.infoRow}>
            <View style={styles.infoIconContainer}>
                <Ionicons name={icon as any} size={20} color={Colors.primary} />
            </View>
            <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={styles.title}>Admin Profile</Text>
                </View>

                <View style={styles.profileCard}>
                    <View style={styles.avatarContainer}>
                        {userPhotoUrl ? (
                            <Image source={{ uri: userPhotoUrl }} style={styles.avatar} />
                        ) : (
                            <View style={styles.avatarPlaceholder}>
                                <Ionicons name="person" size={50} color={Colors.primary} />
                            </View>
                        )}
                    </View>
                    <Text style={styles.userName}>{user?.name || 'Admin User'}</Text>
                    <Text style={styles.userRole}>{user?.employee_details?.designation || 'Administrator'}</Text>
                    <View style={styles.empBadge}>
                        <Text style={styles.empIdText}>{user?.employee_details?.emp_id || 'N/A'}</Text>
                    </View>
                </View>

                <View style={styles.infoSection}>
                    <Text style={styles.sectionTitle}>Work Information</Text>
                    <View style={styles.infoCard}>
                        <InfoRow icon="mail-outline" label="Email Address" value={user?.employee_details?.email || 'N/A'} />
                        <InfoRow icon="call-outline" label="Mobile Number" value={user?.employee_details?.mobile || 'N/A'} />
                        <InfoRow icon="business-outline" label="Department" value={user?.employee_details?.department === '1' ? 'Development' : 'N/A'} />
                        <InfoRow icon="location-outline" label="Work Location" value={user?.employee_details?.work_location || 'N/A'} />
                    </View>
                </View>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={24} color={Colors.error} />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        padding: 20,
    },
    header: {
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
    },
    profileCard: {
        backgroundColor: Colors.white,
        borderRadius: 24,
        padding: 25,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
        marginBottom: 25,
    },
    avatarContainer: {
        marginBottom: 15,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: Colors.background,
    },
    avatarPlaceholder: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    userName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.text,
    },
    userRole: {
        fontSize: 16,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    empBadge: {
        backgroundColor: '#EBF2FF',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        marginTop: 10,
    },
    empIdText: {
        fontSize: 12,
        fontWeight: '700',
        color: Colors.primary,
    },
    infoSection: {
        marginBottom: 25,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: 12,
        paddingLeft: 4,
    },
    infoCard: {
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 18,
    },
    infoIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#F8F9FE',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    infoTextContainer: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.text,
    },
    logoutButton: {
        flexDirection: 'row',
        backgroundColor: Colors.white,
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: '#FEE2E2',
    },
    logoutText: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.error,
        marginLeft: 10,
    },
});

export default AdminProfileScreen;
