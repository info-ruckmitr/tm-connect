import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView,
    TouchableOpacity, StatusBar, Image as RNImage,
    Linking, Alert, Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';

const { width } = Dimensions.get('window');

// ─── Shared sub-components ────────────────────────────────────────────────────
const InfoSection = ({ iconName, title, children }: { iconName: string; title: string; children: React.ReactNode }) => (
    <View style={sec.card}>
        <View style={sec.header}>
            <View style={sec.titleRow}>
                <Ionicons name={iconName as any} size={16} color={Colors.primary} />
                <Text style={sec.title}>{title}</Text>
            </View>
        </View>
        <View style={sec.divider} />
        {children}
    </View>
);

const FieldRow = ({ label, value, color }: { label: string; value?: any; color?: string }) => (
    <View style={sec.fieldRow}>
        <Text style={sec.fieldLabel}>{label}</Text>
        <Text style={[sec.fieldValue, color ? { color } : {}]} numberOfLines={2}>{String(value || '—')}</Text>
    </View>
);

// ─── Profile Tab ──────────────────────────────────────────────────────────────
const ProfileTab = ({ data }: { data: any }) => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="person" title="PERSONAL INFORMATION">
            <FieldRow label="FULL NAME" value={data.name} />
            <FieldRow label="EMAIL" value={data.email} />
            <FieldRow label="PHONE" value={data.mobile_number} />
            <FieldRow label="TM ID" value={data.id} />
        </InfoSection>
        <InfoSection iconName="location" title="ADDRESS INFORMATION">
            <FieldRow label="CITY" value={data.location} />
            <FieldRow label="STATE" value="Bihar" />
            <FieldRow label="PINCODE" value="110000" />
            <FieldRow label="FULL ADDRESS" value="N/A" />
        </InfoSection>
        <InfoSection iconName="card" title="IDENTIFICATION DOCUMENTS">
            <FieldRow label="PAN NUMBER" value="N/A" />
            <FieldRow label="PAN DOCUMENT" value="PAN_Card.pdf" color={Colors.primary} />
        </InfoSection>
    </ScrollView>
);

// ─── Business Tab ─────────────────────────────────────────────────────────────
const BusinessTab = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="business" title="COMPANY REGISTRATION">
            <FieldRow label="REGISTRATION NUMBER" value="N/A" />
            <FieldRow label="GST NUMBER" value="N/A" />
            <FieldRow label="GST DOCUMENT" value="GST_Certificate.pdf" color={Colors.primary} />
        </InfoSection>
        <InfoSection iconName="stats-chart" title="BUSINESS STATS">
            <FieldRow label="YEARS IN BUSINESS" value="N/A" />
            <FieldRow label="FLEET SIZE" value="N/A" />
            <FieldRow label="ESTABLISHED YEAR" value="Since N/A" />
        </InfoSection>
        <InfoSection iconName="card-outline" title="BANK DETAILS">
            <FieldRow label="BANK NAME" value="N/A" />
            <FieldRow label="ACCOUNT NUMBER" value="N/A" />
            <FieldRow label="IFSC CODE" value="N/A" />
            <FieldRow label="BRANCH" value="N/A" />
        </InfoSection>
        <InfoSection iconName="wallet-outline" title="CREDIT TERMS">
            <FieldRow label="ADVANCE PAYMENT" value="90% [Fixed]" color="#EF4444" />
            <FieldRow label="BALANCE PAYMENT" value="On Delivery" />
        </InfoSection>
    </ScrollView>
);

// ─── Verify Tab ───────────────────────────────────────────────────────────────
const VerifyTab = () => {
    const checkItems = [
        { label: 'Company Registration', icon: 'business-outline', status: 'Not Verified', color: '#EF4444' },
        { label: 'Personal Details', icon: 'person-outline', status: 'Pending', color: '#F59E0B' },
        { label: 'Address Details', icon: 'location-outline', status: 'Verified', color: '#10B981' },
        { label: 'Bank Verification', icon: 'card-outline', status: 'Not Verified', color: '#EF4444' }
    ];

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
                <Text style={vr.heading}>KYC Verification</Text>
                <Text style={vr.sub}>Transporter compliance and authenticity checks.</Text>
            </View>
            {checkItems.map((item, i) => (
                <View key={i} style={vr.card}>
                    <View style={vr.cardRow}>
                        <View style={[vr.iconBox, { backgroundColor: `${item.color}15` }]}>
                            <Ionicons name={item.icon as any} size={22} color={item.color} />
                        </View>
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={vr.docLabel}>{item.label}</Text>
                            <Text style={[vr.docNumber, { color: item.color }]}>{item.status}</Text>
                        </View>
                        <TouchableOpacity style={vr.verifyBtn}>
                            <Text style={vr.verifyBtnText}>View Details</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ))}

            <View style={vr.approveSection}>
                <Text style={vr.approveTitle}>Approve Transporter</Text>
                <TouchableOpacity style={vr.mainApproveBtn}>
                    <Text style={vr.mainApproveText}>Update Status</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

// ─── Trucks Tab ───────────────────────────────────────────────────────────────
const TrucksTab = () => {
    const trucks = [
        { id: 'TRK001', type: '14 Wheeler', number: 'HR 55 AB 1234', status: 'Active' },
        { id: 'TRK002', type: '20ft Container', number: 'DL 01 CD 5678', status: 'In-Transit' },
        { id: 'TRK003', type: 'Open Body', number: 'MH 12 EF 9012', status: 'Maintenance' },
    ];

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
                <Text style={vr.heading}>Total Vehicles (3)</Text>
            </View>
            {trucks.map((truck, i) => (
                <View key={i} style={vr.card}>
                    <View style={vr.cardRow}>
                        <View style={[vr.iconBox, { backgroundColor: '#EFF6FF' }]}>
                            <FontAwesome6 name="truck" size={20} color={Colors.primary} iconStyle="solid" />
                        </View>
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={vr.docLabel}>{truck.number}</Text>
                            <Text style={vr.docNumber}>{truck.type}</Text>
                        </View>
                        <View style={[vr.badge, { backgroundColor: truck.status === 'Active' ? '#DCFCE7' : '#F1F5F9' }]}>
                            <Text style={[vr.badgeText, { color: truck.status === 'Active' ? '#10B981' : '#64748B' }]}>{truck.status}</Text>
                        </View>
                    </View>
                </View>
            ))}
        </ScrollView>
    );
};

// ─── Plan Tab ─────────────────────────────────────────────────────────────────
const PlanTab = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <View style={pl.card}>
            <View style={pl.activeBadge}>
                <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                <Text style={pl.activeBadgeText}>CURRENT PLAN</Text>
            </View>
            <View style={pl.planTopRow}>
                <View>
                    <Text style={pl.activePlanLabel}>PLATINUM</Text>
                    <Text style={pl.planName}>Transporter Pro</Text>
                    <Text style={pl.planPrice}>₹4,999<Text style={pl.planPeriod}>/Year</Text></Text>
                </View>
                <View style={pl.crownBox}>
                    <FontAwesome6 name="crown" size={22} color="#F59E0B" iconStyle="solid" />
                </View>
            </View>
            <View style={pl.divider} />
            <View style={pl.featureRow}>
                <Ionicons name="checkmark-circle" size={15} color="#10B981" />
                <Text style={pl.featureText}>Unlimited Load Bidding</Text>
            </View>
            <View style={pl.featureRow}>
                <Ionicons name="checkmark-circle" size={15} color="#10B981" />
                <Text style={pl.featureText}>Priority Support</Text>
            </View>
            <View style={pl.featureRow}>
                <Ionicons name="checkmark-circle" size={15} color="#10B981" />
                <Text style={pl.featureText}>Fleet Management Dashboard</Text>
            </View>
        </View>
    </ScrollView>
);

const TABS = ['Profile', 'Business', 'Verify', 'Trucks', 'Plan'] as const;
type TabName = typeof TABS[number];

const TransporterProfileScreen = ({ navigation, route }: any) => {
    const { scale } = useResponsiveScale();
    const [activeTab, setActiveTab] = useState<TabName>('Profile');
    const transporterData = route?.params?.transporterData || {
        id: 'T000',
        name: 'Vignesh P',
        location: 'Bihar',
        mobile_number: '+919876543210',
        email: 'vignesh@transporter.com',
        avatar: 'https://randomuser.me/api/portraits/men/10.jpg'
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'Profile': return <ProfileTab data={transporterData} />;
            case 'Business': return <BusinessTab />;
            case 'Verify': return <VerifyTab />;
            case 'Trucks': return <TrucksTab />;
            case 'Plan': return <PlanTab />;
        }
    };

    return (
        <SafeAreaView style={s.safeArea} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="white" />

            {/* Header */}
            <View style={s.header}>
                <TouchableOpacity onPress={() => navigation?.goBack()} style={s.hBtn}>
                    <Ionicons name="arrow-back" size={scale(24)} color="#1E293B" />
                </TouchableOpacity>
                <Text style={s.hTitle}>Transporter Profile</Text>
                <TouchableOpacity style={s.hBtn}>
                    <Ionicons name="ellipsis-vertical" size={scale(22)} color="#1E293B" />
                </TouchableOpacity>
            </View>

            {/* Top Identity Card */}
            <View style={s.topProfileCard}>
                <View style={s.topProfileMain}>
                    <View style={s.avatarInitials}>
                        <Text style={s.avatarInitialsText}>
                            {transporterData.name.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                        </Text>
                    </View>
                    <View style={s.topProfileInfo}>
                        <Text style={s.topProfileName}>{transporterData.name}</Text>
                        <Text style={s.topProfileId}>{transporterData.id}</Text>
                        <View style={s.topProfileMeta}>
                            <Ionicons name="mail-outline" size={12} color="#64748B" />
                            <Text style={s.metaText}>{transporterData.email || 'N/A'}</Text>
                            <Ionicons name="call-outline" size={12} color="#64748B" style={{ marginLeft: 10 }} />
                            <Text style={s.metaText}>{transporterData.mobile_number}</Text>
                        </View>
                    </View>
                </View>

                {/* Mini Stats Grid */}
                <View style={s.miniStatsRow}>
                    <View style={[s.miniStat, { backgroundColor: '#EFF6FF' }]}>
                        <Text style={s.miniStatValue}>3</Text>
                        <Text style={s.miniStatLabel}>TOTAL VEHICLES</Text>
                    </View>
                    <View style={[s.miniStat, { backgroundColor: '#FFFBEB' }]}>
                        <Text style={s.miniStatValue}>N/A</Text>
                        <Text style={s.miniStatLabel}>FLEET SIZE</Text>
                    </View>
                    <View style={[s.miniStat, { backgroundColor: '#F0FDF4' }]}>
                        <Text style={s.miniStatValue}>N/A</Text>
                        <Text style={s.miniStatLabel}>ESTABLISHED</Text>
                    </View>
                </View>

                <View style={s.actionRow}>
                    <TouchableOpacity
                        style={s.callActionBtn}
                        onPress={() => Linking.openURL(`tel:${transporterData.mobile_number}`)}
                    >
                        <Ionicons name="call" size={18} color={Colors.primary} />
                        <Text style={s.callText}>Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.viewTrucksBtn}>
                        <Ionicons name="bus" size={18} color="#FFF" />
                        <Text style={s.btnText}>View Trucks</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Tabs */}
            <View style={s.tabBar}>
                {TABS.map(tab => (
                    <TouchableOpacity key={tab} style={s.tabItem} onPress={() => setActiveTab(tab)} activeOpacity={0.7}>
                        <Text style={[s.tabLabel, activeTab === tab && s.tabLabelActive]}>{tab}</Text>
                        {activeTab === tab && <View style={s.tabUnderline} />}
                    </TouchableOpacity>
                ))}
            </View>

            <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
                {renderContent()}
            </View>
        </SafeAreaView>
    );
};

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    hBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    hTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B' },
    topProfileCard: { padding: 20, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    topProfileMain: { flexDirection: 'row', alignItems: 'center' },
    avatarInitials: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#3B82F6', justifyContent: 'center', alignItems: 'center' },
    avatarInitialsText: { color: '#FFF', fontSize: 24, fontWeight: '800' },
    topProfileInfo: { flex: 1, marginLeft: 16 },
    topProfileName: { fontSize: 22, fontWeight: '800', color: '#1E293B' },
    topProfileId: { fontSize: 13, color: '#64748B', fontWeight: '500', marginTop: 2 },
    topProfileMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
    metaText: { fontSize: 11, color: '#64748B', marginLeft: 4 },
    miniStatsRow: { flexDirection: 'row', gap: 10, marginTop: 20 },
    miniStat: { flex: 1, padding: 12, borderRadius: 12, alignItems: 'center' },
    miniStatValue: { fontSize: 18, fontWeight: '800', color: '#1E293B' },
    miniStatLabel: { fontSize: 9, fontWeight: '700', color: '#64748B', marginTop: 4, textAlign: 'center' },
    actionRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
    callActionBtn: { flex: 1, height: 46, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
    viewTrucksBtn: { flex: 1.2, height: 46, borderRadius: 12, backgroundColor: Colors.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
    callText: { color: Colors.primary, fontWeight: '700', fontSize: 14 },
    btnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
    tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    tabItem: { flex: 1, alignItems: 'center', paddingVertical: 12, position: 'relative' },
    tabLabel: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
    tabLabelActive: { color: Colors.primary, fontWeight: '700' },
    tabUnderline: { position: 'absolute', bottom: 0, left: 12, right: 12, height: 2.5, backgroundColor: Colors.primary, borderRadius: 2 },
});

const sec = StyleSheet.create({
    card: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 14, borderRadius: 18, padding: 16, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    title: { fontSize: 12, fontWeight: '800', color: '#64748B', letterSpacing: 0.6 },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 10 },
    fieldRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
    fieldLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '600', letterSpacing: 0.4, flex: 1 },
    fieldValue: { fontSize: 13, fontWeight: '700', color: '#1E293B', textAlign: 'right', flex: 1.4 },
});

const vr = StyleSheet.create({
    heading: { fontSize: 16, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
    sub: { fontSize: 13, color: '#64748B', lineHeight: 18 },
    card: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 12, borderRadius: 18, padding: 16, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
    cardRow: { flexDirection: 'row', alignItems: 'center' },
    iconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    docLabel: { fontSize: 13, fontWeight: '700', color: '#1E293B', marginBottom: 2 },
    docNumber: { fontSize: 12, color: '#64748B', fontWeight: '500' },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    badgeText: { fontSize: 11, fontWeight: '700' },
    verifyBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0' },
    verifyBtnText: { fontSize: 11, color: Colors.primary, fontWeight: '700' },
    approveSection: { marginTop: 20, marginHorizontal: 16, padding: 20, backgroundColor: '#F0F9FF', borderRadius: 20, alignItems: 'center' },
    approveTitle: { fontSize: 15, fontWeight: '700', color: '#0369A1', marginBottom: 14 },
    mainApproveBtn: { backgroundColor: '#10B981', height: 46, paddingHorizontal: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    mainApproveText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
});

const pl = StyleSheet.create({
    card: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 14, borderRadius: 18, padding: 20, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2, position: 'relative' },
    activeBadge: { position: 'absolute', top: -10, right: 20, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: '#10B981', zIndex: 10 },
    activeBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
    planTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
    activePlanLabel: { fontSize: 10, color: '#F59E0B', fontWeight: '800', letterSpacing: 1.5, marginBottom: 4 },
    planName: { fontSize: 22, fontWeight: '800', color: '#1E293B' },
    planPrice: { fontSize: 32, fontWeight: '800', color: '#1E293B', marginTop: 6 },
    planPeriod: { fontSize: 16, fontWeight: '600', color: '#94A3B8' },
    crownBox: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#FFFBEB', justifyContent: 'center', alignItems: 'center' },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 16, marginTop: 4 },
    featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
    featureText: { fontSize: 14, color: '#475569', fontWeight: '500' },
});

export default TransporterProfileScreen;
