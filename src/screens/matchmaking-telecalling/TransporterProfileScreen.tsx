import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView,
    TouchableOpacity, StatusBar, Clipboard, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface TransporterData {
    id?: string;
    unique_id?: string;
    name?: string;
    email?: string;
    mobile?: string;
    Transport_Name?: string;
    Year_of_Establishment?: string;
    association_name?: string;
    association_type?: string;
    address?: string;
    city?: string;
    states?: string;
    pincode?: string;
    office_address?: string;
    Fleet_Size?: string;
    Operational_Segment?: string;
    Average_KM?: string;
    operating_states?: string;
    coverage_area?: string;
    routes?: string;
    Registered_ID?: string;
    registration_number?: string;
    PAN_Number?: string;
    GST_Number?: string;
    Created_at?: string;
    Updated_at?: string;
    status?: string;
    subscription_status?: string;
    plan_expiry?: string;
}

export interface TransporterProfileScreenProps {
    navigation?: any;
    route?: any;
    transporterData?: TransporterData;
}

// ─── Mock data ──────────────────────────
const MOCK: TransporterData = {
    unique_id: 'TM2503HRTR00011',
    name: 'Vikram Singh',
    email: 'vikram.logistics@example.com',
    mobile: '+91 98765 43210',
    Transport_Name: 'Singh Global Logistics',
    Year_of_Establishment: '2015',
    association_name: 'All India Motor Transport Congress',
    association_type: 'National Level',
    address: 'Sector 45, Near NH-8',
    city: 'Gurugram',
    states: 'Haryana',
    pincode: '122003',
    office_address: 'Suite 204, Logistics Hub, Gurugram',
    Fleet_Size: '45 Trucks',
    Operational_Segment: 'Long Haul / Interstate',
    Average_KM: '4500 km/month',
    operating_states: 'Haryana, Delhi, Rajasthan, Gujarat',
    coverage_area: 'North & West India',
    routes: 'Delhi-Mumbai, Delhi-Ahmedabad',
    Registered_ID: 'REG-Singh-1102',
    registration_number: 'HR-55-A-1234',
    PAN_Number: 'ABCPS1234K',
    GST_Number: '06ABCPS1234K1Z5',
    Created_at: '2025-07-27 02:55:32',
    Updated_at: '2025-11-04 15:41:13',
    status: 'Active',
    subscription_status: 'Active',
    plan_expiry: '31 Aug 2026',
};

// ─── Shared sub-components ────────────────────────────────────────────────────
const InfoSection = ({ iconName, title, children }: { iconName: any; title: string; children: React.ReactNode }) => (
    <View style={sec.card}>
        <View style={sec.header}>
            <View style={sec.titleRow}>
                <Ionicons name={iconName as any} size={16} color={Colors.primary} />
                <Text style={sec.title}>{title}</Text>
            </View>
            <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="pencil" size={16} color={Colors.primary} />
            </TouchableOpacity>
        </View>
        <View style={sec.divider} />
        {children}
    </View>
);

const FieldRow = ({ label, value, color }: { label: string; value?: string; color?: string }) => (
    <View style={sec.fieldRow}>
        <Text style={sec.fieldLabel}>{label}</Text>
        <Text style={[sec.fieldValue, color ? { color } : {}]} numberOfLines={2}>{value || '—'}</Text>
    </View>
);

// ─── Profile Tab ──────────────────────────────────────────────────────────────
const ProfileTab = ({ d }: { d: TransporterData }) => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="person" title="PERSONAL INFORMATION">
            <FieldRow label="FULL NAME" value={d.name} />
            <FieldRow label="EMAIL" value={d.email} />
            <FieldRow label="PHONE" value={d.mobile} />
        </InfoSection>
        <InfoSection iconName="business" title="COMPANY INFORMATION">
            <FieldRow label="TRANSPORT NAME" value={d.Transport_Name} color={Colors.primary} />
            <FieldRow label="YEAR OF ESTB." value={d.Year_of_Establishment} />
            <FieldRow label="ASSOCIATION" value={d.association_name} />
            <FieldRow label="ASSOC. TYPE" value={d.association_type} />
        </InfoSection>
        <InfoSection iconName="location" title="OFFICE ADDRESS">
            <FieldRow label="ADDRESS" value={d.address} />
            <FieldRow label="OFFICE" value={d.office_address} />
            <FieldRow label="CITY" value={d.city} />
            <FieldRow label="STATE" value={d.states} />
            <FieldRow label="PINCODE" value={d.pincode} />
        </InfoSection>
    </ScrollView>
);

// ─── Operations Tab ─────────────────────────────────────────────────────────────
const OperationsTab = ({ d }: { d: TransporterData }) => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="bus" title="FLEET & SEGMENT">
            <FieldRow label="FLEET SIZE" value={d.Fleet_Size} color="#3B82F6" />
            <FieldRow label="OPERATIONAL SEGMENT" value={d.Operational_Segment} />
            <FieldRow label="AVERAGE KM" value={d.Average_KM} />
        </InfoSection>
        <InfoSection iconName="map" title="COVERAGE">
            <FieldRow label="OPERATING STATES" value={d.operating_states} />
            <FieldRow label="COVERAGE AREA" value={d.coverage_area} />
            <FieldRow label="SPECIFIC ROUTES" value={d.routes} />
        </InfoSection>
    </ScrollView>
);

// ─── Documents Tab ───────────────────────────────────────────────────────────────
const DocumentsTab = ({ d }: { d: TransporterData }) => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="document-lock" title="LEGAL DOCUMENTS">
            <FieldRow label="PAN NUMBER" value={d.PAN_Number} color="#10B981" />
            <FieldRow label="GST NUMBER" value={d.GST_Number} color="#10B981" />
            <FieldRow label="REGISTRATION NO." value={d.registration_number} />
            <FieldRow label="REGISTERED ID" value={d.Registered_ID} />
        </InfoSection>
        <InfoSection iconName="time-outline" title="TIMESTAMPS">
            <FieldRow label="CREATED AT" value={d.Created_at} />
            <FieldRow label="UPDATED AT" value={d.Updated_at} />
            <FieldRow label="MEMBER STATUS" value={d.status} color={d.status === 'Active' ? '#10B981' : '#EF4444'} />
        </InfoSection>
    </ScrollView>
);

// ─── Plan Tab ─────────────────────────────────────────────────────────────────
const PlanTab = ({ d }: { d: TransporterData }) => {
    const isSubscribed = d.subscription_status === 'Active';

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <View style={{ paddingHorizontal: 16, marginTop: 8, marginBottom: 16 }}>
                <Text style={pl.sectionTitle}>Subscription Details</Text>
                <Text style={pl.sectionSub}>Manage your business premium subscription</Text>
            </View>

            <View style={[pl.card, isSubscribed && pl.activeCard]}>
                {isSubscribed && (
                    <View style={pl.activeBadge}>
                        <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                        <Text style={pl.activeBadgeText}>ACTIVE PLAN</Text>
                    </View>
                )}

                <View style={pl.planTopRow}>
                    <View>
                        <Text style={[pl.planTypeLabel, { color: isSubscribed ? '#10B981' : '#64748B' }]}>
                            PREMIUM BUSINESS
                        </Text>
                        <Text style={pl.planName}>Standart Transporter</Text>
                        <Text style={pl.planPrice}>₹499<Text style={pl.planPeriod}>/Quarter</Text></Text>
                        <View style={pl.featureRow}>
                            <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                            <Text style={pl.featureText}>Unlimited Job Postings</Text>
                        </View>
                    </View>
                    <View style={[pl.crownBox, { backgroundColor: isSubscribed ? '#DCFCE7' : '#F1F5F9' }]}>
                        <FontAwesome6
                            name="crown"
                            size={22}
                            color={isSubscribed ? '#10B981' : '#94A3B8'}
                            iconStyle="solid"
                        />
                    </View>
                </View>

                <View style={pl.divider} />

                <View style={pl.metaRow}>
                    <View style={pl.metaItem}>
                        <Text style={pl.metaLabel}>STATUS</Text>
                        <Text style={[pl.metaValue, { color: isSubscribed ? '#10B981' : '#EF4444' }]}>
                            {d.subscription_status || 'Inactive'}
                        </Text>
                    </View>
                    {isSubscribed && (
                        <View style={pl.metaItem}>
                            <Text style={pl.metaLabel}>EXPIRY DATE</Text>
                            <Text style={pl.metaValue}>{d.plan_expiry}</Text>
                        </View>
                    )}
                </View>

                {!isSubscribed && (
                    <TouchableOpacity style={pl.upgradeBtn}>
                        <Text style={pl.upgradeBtnText}>Subscribe Now</Text>
                    </TouchableOpacity>
                )}
            </View>

            <View style={{ paddingHorizontal: 16, marginTop: 20, marginBottom: 12 }}>
                <Text style={pl.sectionTitle}>Available Job Posting Plans</Text>
                <Text style={pl.sectionSub}>Pick a posting type based on your hiring needs</Text>
            </View>

            {/* Standard Job Plan Card */}
            <View style={pl.card}>
                <View style={pl.planTopRow}>
                    <View>
                        <Text style={[pl.planTypeLabel, { color: '#64748B' }]}>SELF MANAGED</Text>
                        <Text style={pl.planName}>Standard Job</Text>
                        <Text style={pl.planPrice}>₹0<Text style={pl.planPeriod}>/Post</Text></Text>
                    </View>
                    <View style={[pl.crownBox, { backgroundColor: '#F1F5F9' }]}>
                        <Ionicons name="person-outline" size={24} color="#64748B" />
                    </View>
                </View>
                <View style={pl.divider} />
                <View style={pl.featureRow}>
                    <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                    <Text style={pl.featureText}>Post job and view applicants</Text>
                </View>
                <View style={pl.featureRow}>
                    <Ionicons name="checkmark-circle" size={18} color="#10B981" />
                    <Text style={pl.featureText}>Direct contact with drivers</Text>
                </View>
                <View style={pl.featureRow}>
                    <Ionicons name="close-circle" size={18} color="#EF4444" />
                    <Text style={pl.featureText}>No Support from TruckMitr</Text>
                </View>
            </View>

            {/* Premium Job Plan Card (7 Days) */}
            <View style={[pl.card, { borderColor: '#8B5CF6', backgroundColor: '#F5F3FF', marginTop: 16 }]}>
                <View style={pl.planTopRow}>
                    <View>
                        <Text style={[pl.planTypeLabel, { color: '#8B5CF6' }]}>TRUCKMITR MANAGED (7 DAY)</Text>
                        <Text style={pl.planName}>Premium Job</Text>
                        <Text style={pl.planPrice}>₹1999<Text style={pl.planPeriod}>/Post</Text></Text>
                    </View>
                    <View style={[pl.crownBox, { backgroundColor: '#EDE9FE' }]}>
                        <FontAwesome6 name="shield-halved" size={20} color="#8B5CF6" iconStyle="solid" />
                    </View>
                </View>
                <View style={pl.divider} />
                <View style={pl.featureRow}>
                    <Ionicons name="time-outline" size={18} color="#8B5CF6" />
                    <Text style={pl.featureText}>Driver provided within 7 days</Text>
                </View>
                <View style={pl.featureRow}>
                    <Ionicons name="cash-outline" size={18} color="#8B5CF6" />
                    <Text style={pl.featureText}>Money back guarantee</Text>
                </View>
                <View style={pl.featureRow}>
                    <Ionicons name="checkmark-circle" size={18} color="#8B5CF6" />
                    <Text style={pl.featureText}>Dedicated Job Manager</Text>
                </View>
            </View>

            {/* Express Job Plan Card (4 Days) */}
            <View style={[pl.card, { borderColor: '#F59E0B', backgroundColor: '#FFFBEB', marginTop: 16 }]}>
                <View style={[pl.activeBadge, { backgroundColor: '#F59E0B', top: -10 }]}>
                    <Ionicons name="flashlight" size={12} color="#FFF" />
                    <Text style={pl.activeBadgeText}>FASTEST HIRE</Text>
                </View>
                <View style={pl.planTopRow}>
                    <View>
                        <Text style={[pl.planTypeLabel, { color: '#F59E0B' }]}>TRUCKMITR EXPRESS (4 DAY)</Text>
                        <Text style={pl.planName}>Super Premium Job</Text>
                        <Text style={pl.planPrice}>₹2999<Text style={pl.planPeriod}>/Post</Text></Text>
                    </View>
                    <View style={[pl.crownBox, { backgroundColor: '#FEF3C7' }]}>
                        <FontAwesome6 name="bolt-lightning" size={20} color="#F59E0B" iconStyle="solid" />
                    </View>
                </View>
                <View style={pl.divider} />
                <View style={pl.featureRow}>
                    <Ionicons name="flash-outline" size={18} color="#F59E0B" />
                    <Text style={pl.featureText}>Driver provided within 4 days</Text>
                </View>
                <View style={pl.featureRow}>
                    <Ionicons name="cash-outline" size={18} color="#F59E0B" />
                    <Text style={pl.featureText}>Money back guarantee</Text>
                </View>
                <View style={pl.featureRow}>
                    <Ionicons name="checkmark-circle" size={18} color="#F59E0B" />
                    <Text style={pl.featureText}>Dedicated Job Manager</Text>
                </View>
            </View>
        </ScrollView>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const TABS = ['Profile', 'Operations', 'Documents', 'Plan'] as const;
type TabName = typeof TABS[number];

const TransporterProfileScreen = ({
    navigation, route, transporterData
}: TransporterProfileScreenProps) => {
    const { scale } = useResponsiveScale();
    const [activeTab, setActiveTab] = useState<TabName>('Profile');

    const routeData = route?.params?.transporterData;
    const data: TransporterData = { ...MOCK, ...(transporterData || routeData) };

    const handleCopyId = () => {
        if (data.unique_id) {
            Clipboard.setString(data.unique_id);
            Alert.alert('Copied', 'Transporter ID copied to clipboard');
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'Profile': return <ProfileTab d={data} />;
            case 'Operations': return <OperationsTab d={data} />;
            case 'Documents': return <DocumentsTab d={data} />;
            case 'Plan': return <PlanTab d={data} />;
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

            {/* Profile Card */}
            <View style={s.profileCard}>
                <View style={s.avatarWrapper}>
                    <View style={s.avatarCircle}>
                        <Ionicons name="business" size={scale(44)} color="#3B82F6" />
                    </View>
                    <View style={[s.onlineDot, { backgroundColor: '#10B981' }]} />
                </View>
                <Text style={s.driverName}>{data.Transport_Name || '—'}</Text>
                <Text style={s.ownerName}>Owned by {data.name}</Text>
                <TouchableOpacity style={s.tmidRow} onPress={handleCopyId}>
                    <Text style={s.tmidText}>{data.unique_id}</Text>
                    <Ionicons name="copy-outline" size={scale(14)} color="#94A3B8" style={{ marginLeft: 5 }} />
                </TouchableOpacity>
            </View>

            {/* Tab Bar */}
            <View style={s.tabBar}>
                {TABS.map(tab => (
                    <TouchableOpacity key={tab} style={s.tabItem} onPress={() => setActiveTab(tab)} activeOpacity={0.7}>
                        <Text style={[s.tabLabel, activeTab === tab && s.tabLabelActive]}>{tab}</Text>
                        {activeTab === tab && <View style={s.tabUnderline} />}
                    </TouchableOpacity>
                ))}
            </View>

            {/* Content */}
            <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
                {renderContent()}
            </View>

            {/* Footer Actions */}
            <View style={s.footer}>
                <TouchableOpacity style={s.ivrBtn}>
                    <FontAwesome6 name="envelope" size={15} color={Colors.primary} iconStyle="solid" />
                    <Text style={s.ivrText}>Email</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.manualBtn}>
                    <Ionicons name="call" size={scale(18)} color="white" />
                    <Text style={s.manualText}>Manual Call</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default TransporterProfileScreen;

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    hBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    hTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B' },
    profileCard: { backgroundColor: '#fff', alignItems: 'center', paddingVertical: 24, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    avatarWrapper: { position: 'relative', marginBottom: 12 },
    avatarCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#DBEAFE' },
    onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 22, height: 22, borderRadius: 11, borderWidth: 3, borderColor: '#fff' },
    driverName: { fontSize: 20, fontWeight: '800', color: '#1E293B', marginBottom: 2 },
    ownerName: { fontSize: 13, color: '#64748B', fontWeight: '500', marginBottom: 6 },
    tmidRow: { flexDirection: 'row', alignItems: 'center' },
    tmidText: { fontSize: 13, color: '#64748B', fontWeight: '500' },
    tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    tabItem: { flex: 1, alignItems: 'center', paddingVertical: 12, position: 'relative' },
    tabLabel: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
    tabLabelActive: { color: Colors.primary, fontWeight: '700' },
    tabUnderline: { position: 'absolute', bottom: 0, left: 12, right: 12, height: 2.5, backgroundColor: Colors.primary, borderRadius: 2 },
    footer: { flexDirection: 'row', padding: 16, gap: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#F1F5F9' },
    ivrBtn: { flex: 1, height: 50, borderRadius: 14, borderWidth: 1.5, borderColor: Colors.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
    ivrText: { color: Colors.primary, fontWeight: '700', fontSize: 14 },
    manualBtn: { flex: 1, height: 50, borderRadius: 14, backgroundColor: Colors.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
    manualText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});

const sec = StyleSheet.create({
    card: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 14, borderRadius: 18, padding: 16, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    title: { fontSize: 12, fontWeight: '800', color: '#64748B', letterSpacing: 0.6 },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 10 },
    fieldRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
    fieldLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '600', letterSpacing: 0.4, flex: 1 },
    fieldValue: { fontSize: 14, fontWeight: '700', color: '#1E293B', textAlign: 'right', flex: 1.4 },
});

const pl = StyleSheet.create({
    sectionTitle: { fontSize: 16, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
    sectionSub: { fontSize: 13, color: '#64748B', lineHeight: 18 },
    card: { backgroundColor: '#fff', padding: 18, borderRadius: 20, borderWidth: 1, borderColor: '#F1F5F9', shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 3, position: 'relative', marginHorizontal: 16 },
    activeCard: { borderColor: '#10B981', backgroundColor: '#F0FDF4' },
    activeBadge: { position: 'absolute', top: -10, right: 20, backgroundColor: '#10B981', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 4, zIndex: 10 },
    activeBadgeText: { color: '#FFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
    planTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    planTypeLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
    planName: { fontSize: 20, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
    planPrice: { fontSize: 32, fontWeight: '800', color: '#1E293B' },
    planPeriod: { fontSize: 14, fontWeight: '600', color: '#64748B' },
    crownBox: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    divider: { height: 1, backgroundColor: '#E2E8F0', marginTop: 18, marginBottom: 18 },
    metaRow: { flexDirection: 'row', gap: 24 },
    metaItem: { flex: 1 },
    metaLabel: { fontSize: 10, fontWeight: '700', color: '#94A3B8', letterSpacing: 0.5, marginBottom: 4 },
    metaValue: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
    upgradeBtn: { marginTop: 20, height: 50, backgroundColor: Colors.primary, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    upgradeBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
    featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
    featureText: { fontSize: 14, fontWeight: '600', color: '#475569' },
});
