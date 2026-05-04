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
            <FieldRow label="DATE OF BIRTH" value="N/A" />
        </InfoSection>
        <InfoSection iconName="location" title="ADDRESS INFORMATION">
            <FieldRow label="STATE" value={data.location} />
            <FieldRow label="CITY" value="N/A" />
            <FieldRow label="PINCODE" value="N/A" />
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
            <FieldRow label="REGISTRATION TYPE" value="N/A" />
            <FieldRow label="GST NUMBER" value="N/A" />
            <FieldRow label="COMPANY NAME (FROM GST)" value="Sourav Shipper" />
            <FieldRow label="GST DOCUMENT" value="GST_Certificate.pdf" color={Colors.primary} />
        </InfoSection>
        <InfoSection iconName="stats-chart" title="BUSINESS STATS">
            <FieldRow label="YEARS IN BUSINESS" value="N/A" />
            <FieldRow label="MONTHLY EXPECTED LOAD" value="501-600 T" color={Colors.primary} />
            <FieldRow label="PRIMARY CONTACT (POC)" value="Sourav Shipper" />
            <FieldRow label="SECOND CONTACT" value="No Second Contact" />
        </InfoSection>
        <InfoSection iconName="shield-checkmark" title="APPROVAL & STATUS">
            <FieldRow label="KYC VERIFIED" value="Not Verified" color="#EF4444" />
            <FieldRow label="ADVANCE PAYMENT %" value="80%" />
            <FieldRow label="CUSTOM COMMISSION" value="N/A" />
            <FieldRow label="PAYMENT TERMS" value="15 Days Credit" />
        </InfoSection>
    </ScrollView>
);

// ─── Verify Tab ───────────────────────────────────────────────────────────────
const VerifyTab = () => {
    const checkItems = [
        { label: 'Company Registration', icon: 'business-outline', status: 'Not Verified', color: '#EF4444' },
        { label: 'Personal Details', icon: 'person-outline', status: 'Pending', color: '#F59E0B' },
        { label: 'Address Details', icon: 'location-outline', status: 'Pending', color: '#F59E0B' },
        { label: 'Business Verification', icon: 'briefcase-outline', status: 'Not Verified', color: '#EF4444' }
    ];

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
                <Text style={vr.heading}>KYC Verification</Text>
                <Text style={vr.sub}>Verify shipper details and business legitimacy.</Text>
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
                            <Text style={vr.verifyBtnText}>Verify Now</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ))}

            <View style={vr.approveSection}>
                <Text style={vr.approveTitle}>Approve Shipper</Text>
                <TouchableOpacity style={vr.mainApproveBtn}>
                    <Text style={vr.mainApproveText}>Approve & Update Status</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
};

// ─── Shipments Tab ───────────────────────────────────────────────────────────
const ShipmentsTab = () => {
    const shipments = [
        { id: 'LD001', route: 'Delhi → Mumbai', date: '26 Feb 2026', status: 'Posted', weight: '20 T' },
        { id: 'LD002', route: 'Pune → Haryana', date: '24 Feb 2026', status: 'In-Transit', weight: '15 T' },
        { id: 'LD003', route: 'Mumbai → Jaipur', date: '22 Feb 2026', status: 'Completed', weight: '25 T' },
    ];

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
                <Text style={vr.heading}>Recent Shipments ({shipments.length})</Text>
            </View>
            {shipments.map((item, i) => (
                <View key={i} style={vr.card}>
                    <View style={vr.cardRow}>
                        <View style={[vr.iconBox, { backgroundColor: '#EFF6FF' }]}>
                            <FontAwesome6 name="cube" size={20} color={Colors.primary} iconStyle="solid" />
                        </View>
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={vr.docLabel}>{item.route}</Text>
                            <Text style={vr.docNumber}>{item.id} • {item.weight}</Text>
                        </View>
                        <View style={[vr.badge, { backgroundColor: item.status === 'Completed' ? '#DCFCE7' : '#F1F5F9' }]}>
                            <Text style={[vr.badgeText, { color: item.status === 'Completed' ? '#10B981' : '#64748B' }]}>{item.status}</Text>
                        </View>
                    </View>
                </View>
            ))}
        </ScrollView>
    );
};

const TABS = ['Profile', 'Business', 'Verify', 'Shipments'] as const;
type TabName = typeof TABS[number];

const ShipperProfileScreen = ({ navigation, route }: any) => {
    const { scale } = useResponsiveScale();
    const [activeTab, setActiveTab] = useState<TabName>('Profile');
    const shipperData = route?.params?.shipperData || {
        id: 'S000',
        name: 'Sourav Shipper',
        location: 'Uttar Pradesh',
        mobile_number: '+919876543210',
        email: 'sourav@shipper.com',
        avatar: 'https://randomuser.me/api/portraits/men/20.jpg'
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'Profile': return <ProfileTab data={shipperData} />;
            case 'Business': return <BusinessTab />;
            case 'Verify': return <VerifyTab />;
            case 'Shipments': return <ShipmentsTab />;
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
                <Text style={s.hTitle}>Shipper Profile</Text>
                <TouchableOpacity style={s.hBtn}>
                    <Ionicons name="ellipsis-vertical" size={scale(22)} color="#1E293B" />
                </TouchableOpacity>
            </View>

            {/* Top Identity Card */}
            <View style={s.topProfileCard}>
                <View style={s.topProfileMain}>
                    <View style={s.avatarWrapper}>
                        <RNImage
                            source={{ uri: shipperData.avatar }}
                            style={s.avatarBig}
                        />
                        <View style={[s.statusBadge, { backgroundColor: '#F59E0B' }]}>
                            <Text style={s.statusBadgeText}>Pending</Text>
                        </View>
                    </View>
                    <View style={s.topProfileInfo}>
                        <Text style={s.topProfileName}>{shipperData.name}</Text>
                        <Text style={s.topProfileId}>{shipperData.id}</Text>
                        <View style={s.topProfileMeta}>
                            <Ionicons name="mail-outline" size={12} color="#64748B" />
                            <Text style={s.metaText}>{shipperData.email || 'N/A'}</Text>
                        </View>
                        <View style={s.topProfileMeta}>
                            <Ionicons name="call-outline" size={12} color="#64748B" />
                            <Text style={s.metaText}>{shipperData.mobile_number}</Text>
                        </View>
                    </View>
                </View>

                {/* Mini Stats Grid */}
                <View style={s.miniStatsRow}>
                    <View style={[s.miniStat, { backgroundColor: '#F0F9FF' }]}>
                        <Text style={[s.miniStatValue, { color: '#0369A1' }]}>₹0</Text>
                        <Text style={s.miniStatLabel}>TOTAL BUSINESS</Text>
                    </View>
                    <View style={[s.miniStat, { backgroundColor: '#EFF6FF' }]}>
                        <Text style={[s.miniStatValue, { color: '#1E40AF' }]}>0</Text>
                        <Text style={s.miniStatLabel}>TOTAL RATINGS</Text>
                    </View>
                    <View style={[s.miniStat, { backgroundColor: '#FFFBEB' }]}>
                        <Text style={[s.miniStatValue, { color: '#D97706' }]}>⭐ 0.0</Text>
                        <Text style={s.miniStatLabel}>AVG RATING</Text>
                    </View>
                    <View style={[s.miniStat, { backgroundColor: '#FEF2F2' }]}>
                        <Text style={[s.miniStatValue, { color: '#991B1B' }]}>0</Text>
                        <Text style={s.miniStatLabel}>ACTIVE LOADS</Text>
                    </View>
                </View>

                <View style={s.actionRow}>
                    <TouchableOpacity
                        style={s.callActionBtn}
                        onPress={() => Linking.openURL(`tel:${shipperData.mobile_number}`)}
                    >
                        <Ionicons name="call" size={18} color={Colors.primary} />
                        <Text style={s.callText}>Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.viewShipmentsBtn}>
                        <Ionicons name="cube" size={18} color="#FFF" />
                        <Text style={s.btnText}>View Shipments</Text>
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
    avatarWrapper: { position: 'relative' },
    avatarBig: { width: 80, height: 80, borderRadius: 16, backgroundColor: '#F1F5F9' },
    statusBadge: { position: 'absolute', top: -5, right: -5, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    statusBadgeText: { color: '#FFF', fontSize: 9, fontWeight: '800' },
    topProfileInfo: { flex: 1, marginLeft: 16 },
    topProfileName: { fontSize: 20, fontWeight: '800', color: '#1E293B' },
    topProfileId: { fontSize: 13, color: '#64748B', fontWeight: '500', marginTop: 2 },
    topProfileMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    metaText: { fontSize: 11, color: '#64748B', marginLeft: 4 },
    miniStatsRow: { flexDirection: 'row', gap: 8, marginTop: 20 },
    miniStat: { flex: 1, padding: 10, borderRadius: 12, alignItems: 'center' },
    miniStatValue: { fontSize: 14, fontWeight: '800' },
    miniStatLabel: { fontSize: 7, fontWeight: '800', color: '#64748B', marginTop: 4, textAlign: 'center' },
    actionRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
    callActionBtn: { flex: 1, height: 46, borderRadius: 12, borderWidth: 1.5, borderColor: Colors.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
    viewShipmentsBtn: { flex: 1.2, height: 46, borderRadius: 12, backgroundColor: Colors.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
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
    approveSection: { marginTop: 20, marginHorizontal: 16, padding: 20, backgroundColor: '#F0FDF4', borderRadius: 20, alignItems: 'center' },
    approveTitle: { fontSize: 15, fontWeight: '700', color: '#10B981', marginBottom: 14 },
    mainApproveBtn: { backgroundColor: '#10B981', height: 46, paddingHorizontal: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    mainApproveText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
});

export default ShipperProfileScreen;
