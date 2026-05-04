import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useResponsiveScale } from '../../hooks/responsive';

const CustomerDetailsScreen = ({ route, navigation }: any) => {
    const { customer } = route.params;
    const { responsive } = useResponsiveScale();

    const dynamicStyles = StyleSheet.create({
        header: {
            paddingHorizontal: responsive.spacing.lg,
            paddingVertical: responsive.spacing.md,
        },
        headerTitle: {
            fontSize: responsive.fontSize.lg,
        },
        scrollContent: {
            paddingHorizontal: responsive.spacing.lg,
            paddingTop: responsive.spacing.lg,
            paddingBottom: responsive.spacing['3xl'] * 3,
        },
        profileCard: {
            borderRadius: responsive.radius['2xl'],
            padding: responsive.spacing.lg,
            marginBottom: responsive.spacing['2xl'],
        },
        avatar: {
            width: responsive.height['2xl'],
            height: responsive.height['2xl'],
            borderRadius: responsive.height['2xl'] / 2,
        },
        profileName: {
            fontSize: responsive.fontSize['2xl'],
            marginBottom: responsive.spacing.md,
        },
        section: {
            borderRadius: responsive.radius.xl,
            padding: responsive.spacing.md,
            marginBottom: responsive.spacing.md,
        },
        sectionTitle: {
            fontSize: responsive.fontSize.sm,
        },
        infoValue: {
            fontSize: responsive.fontSize.base,
        },
        actionButtons: {
            marginTop: responsive.spacing['2xl'],
            gap: responsive.spacing.md,
        },
        manualCallBtn: {
            height: responsive.height.lg,
            borderRadius: responsive.radius['2xl'],
        },
        ivrCallBtn: {
            height: responsive.height.lg,
            borderRadius: responsive.radius['2xl'],
        },
    });

    const renderSectionIcon = (iconName: string) => {
        switch (iconName) {
            case 'user':
                return <Ionicons name="person" size={16} color="#3B82F6" />;
            case 'map-pin':
                return <Ionicons name="location" size={16} color="#3B82F6" />;
            case 'id-card':
                return <Ionicons name="card" size={16} color="#3B82F6" />;
            case 'file':
                return <Ionicons name="document" size={16} color="#3B82F6" />;
            case 'wallet':
                return <Ionicons name="wallet" size={16} color="#3B82F6" />;
            case 'calendar':
                return <Ionicons name="calendar" size={16} color="#3B82F6" />;
            case 'certificate':
                return <FontAwesome6 name="certificate" size={16} color="#3B82F6" iconStyle="solid" />;
            case 'car':
                return <Ionicons name="car" size={16} color="#3B82F6" />;
            default:
                return <Ionicons name="person" size={16} color="#3B82F6" />;
        }
    };

    const renderSection = (title: string, iconName: string, content: any) => (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                    {renderSectionIcon(iconName)}
                    <Text style={styles.sectionTitle}>{title}</Text>
                </View>
                <TouchableOpacity>
                    <FontAwesome6 name="pen" size={14} color="#3B82F6" iconStyle="solid" />
                </TouchableOpacity>
            </View>
            {content}
        </View>
    );

    const renderInfoRow = (label: string, value: string) => (
        <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue}>{value}</Text>
        </View>
    );

    const renderAddressRow = (label: string, value: string) => (
        <View style={styles.addressRow}>
            <Text style={styles.addressLabel}>{label}</Text>
            <Text style={styles.addressValue}>{value}</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={[styles.header, dynamicStyles.header]}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="chevron-back" size={responsive.icon.lg} color="#0F172A" />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, dynamicStyles.headerTitle]}>Driver Profile</Text>
                <TouchableOpacity>
                    <FontAwesome6 name="ellipsis-vertical" size={responsive.icon.md} color="#0F172A" iconStyle="solid" />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.scrollContent, dynamicStyles.scrollContent]}>
                {/* Profile Card */}
                <View style={[styles.profileCard, dynamicStyles.profileCard]}>
                    <View style={styles.avatarContainer}>
                        <View style={[styles.avatar, dynamicStyles.avatar]}>
                            <FontAwesome6 name="user" size={responsive.icon.xl} color="#94A3B8" iconStyle="solid" />
                        </View>
                        <View style={styles.statusBadge}>
                            <View style={styles.statusDot} />
                        </View>
                    </View>
                    <Text style={[styles.profileName, dynamicStyles.profileName]}>{customer.name}</Text>
                    <View style={styles.tmidRow}>
                        <Text style={styles.tmidLabel}>TMID: {customer.tmid}</Text>
                        <FontAwesome6 name="copy" size={12} color="#94A3B8" />
                    </View>
                </View>

                {/* Personal Information */}
                {renderSection('PERSONAL INFORMATION', 'user', (
                    <View style={styles.sectionContent}>
                        {renderInfoRow('FULL NAME', customer.name)}
                        {renderInfoRow('EMAIL', 'rajesh.kumar@icinemail.com')}
                        {renderInfoRow('PHONE', '+91 98765 43210')}
                        {renderInfoRow('FATHER\'S NAME', 'Rajesh Kumar')}
                        {renderInfoRow('DATE OF BIRTH', '15 Mar 1985')}
                        {renderInfoRow('MARITAL STATUS', 'Married')}
                    </View>
                ))}

                {/* Address Information */}
                {renderSection('ADDRESS INFORMATION', 'map-pin', (
                    <View style={styles.sectionContent}>
                        {renderAddressRow('ADDRESS', 'Flat 402, Shri Shakti Residency, Near Market Yogi')}
                        {renderAddressRow('CITY', 'Pune')}
                        {renderAddressRow('STATE', customer.state)}
                        {renderAddressRow('PINCODE', '411037')}
                    </View>
                ))}

                {/* License Documents */}
                {renderSection('LICENSE DOCUMENTS', 'id-card', (
                    <View style={styles.sectionContent}>
                        {renderInfoRow('LICENSE NUMBER', 'DL-0001-0004-5698')}
                        {renderInfoRow('LICENSE EXPIRY', '24 Dec 2028')}
                    </View>
                ))}

                {/* PAN Documents */}
                {renderSection('PAN DOCUMENTS', 'file', (
                    <View style={styles.sectionContent}>
                        {renderInfoRow('PAN NUMBER', 'AADHP1234K')}
                    </View>
                ))}

                {/* Salary Information */}
                {renderSection('SALARY INFORMATION', 'wallet', (
                    <View style={styles.sectionContent}>
                        {renderInfoRow('CURRENT SALARY', '₹ 72,500')}
                        {renderInfoRow('SALARY FREQUENCY', 'Monthly')}
                    </View>
                ))}

                {/* Age & Experience */}
                {renderSection('AGE & EXPERIENCE', 'calendar', (
                    <View style={styles.sectionContent}>
                        {renderInfoRow('AGE', customer.age)}
                        {renderInfoRow('EXPERIENCE', customer.exp)}
                        {renderInfoRow('VEHICLE MODEL', 'Maruti Swift')}
                    </View>
                ))}

                {/* License Type */}
                {renderSection('LICENSE TYPE', 'certificate', (
                    <View style={styles.sectionContent}>
                        {renderInfoRow('CATEGORY', 'HCV / TM')}
                        {renderInfoRow('VALIDITY', 'Valid & Active')}
                    </View>
                ))}

                {/* Vehicle Information */}
                {renderSection('VEHICLE INFORMATION', 'car', (
                    <View style={styles.sectionContent}>
                        {renderInfoRow('VEHICLE TYPE', 'Open Body HFT')}
                    </View>
                ))}

                {/* Action Buttons */}
                <View style={[styles.actionButtons, dynamicStyles.actionButtons]}>
                    <TouchableOpacity style={[styles.manualCallBtn, dynamicStyles.manualCallBtn]}>
                        <FontAwesome6 name="phone" size={responsive.icon.md} color="#FFFFFF" iconStyle="solid" />
                        <Text style={styles.manualCallBtnText}>Manual Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.ivrCallBtn, dynamicStyles.ivrCallBtn]}>
                        <FontAwesome6 name="crown" size={responsive.icon.md} color="#3B82F6" iconStyle="solid" />
                        <Text style={styles.ivrCallBtnText}>IVR Call</Text>
                    </TouchableOpacity>
                </View>

                <View style={{ height: 20 }} />
            </ScrollView>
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
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 20,
    },
    profileCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 20,
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 1,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#E2E8F0',
    },
    statusBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#10B981',
        borderWidth: 3,
        borderColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FFFFFF',
    },
    profileName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 8,
    },
    tmidRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    tmidLabel: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '500',
    },
    section: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 1,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748B',
        letterSpacing: 0.5,
    },
    sectionContent: {
        gap: 12,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    infoLabel: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '600',
    },
    infoValue: {
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '600',
    },
    addressRow: {
        flexDirection: 'column',
        gap: 4,
    },
    addressLabel: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '600',
    },
    addressValue: {
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '600',
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 24,
    },
    manualCallBtn: {
        flex: 1.2,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: 8,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    manualCallBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    ivrCallBtn: {
        flex: 1,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: 8,
    },
    ivrCallBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
    },
});

export default CustomerDetailsScreen;
