import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Clipboard, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../../theme/colors';
import { useResponsiveScale } from '../../../hooks/responsive';
import { api } from '../../../services/api';
import { formatDate } from '../../../utils/leadHelper';
import { PostedJobCard } from '../../matchmaking-telecalling/components/PostedJobCard';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface TransporterData {
    id?: number;
    assigned_to?: string;
    unique_id?: string;
    sub_id?: string | null;
    role?: string;
    name?: string;
    name_eng?: string;
    mobile?: string;
    email?: string;
    city?: string | null;
    states?: string;
    state_name?: string;
    pincode?: string | null;
    address?: string | null;
    images?: string | null;
    Transport_Name?: string | null;
    Year_of_Establishment?: string;
    association_name?: string | null;
    association_type?: string | null;
    office_address?: string | null;
    Fleet_Size?: string;
    Operational_Segment?: string[];
    Average_KM?: string;
    operating_states?: string | null;
    coverage_area?: string | null;
    routes?: string[];
    Registered_ID?: string | null;
    registration_number?: string | null;
    PAN_Number?: string;
    GST_Number?: string | null;
    Created_at?: string;
    Updated_at?: string;
    status?: string;
    vehicle_type_names?: string[];
    profile_completion_percentage?: number;
    job_counts?: {
        total_jobs: number;
        standard_jobs: number;
        standard_amount: number;
        premium_jobs: number;
        premium_amount: number;
        super_premium_jobs: number;
        super_premium_amount: number;
    };
    name_poc?: string | null;
    phone_poc?: string | null;
    company_registration_type?: string | null;
}

export interface TransporterPlan {
    status?: string;
    amount?: string;
    date?: string;
    expiry?: string;
    latest_payment?: any;
}

export interface TransporterVerification {
    gst_verification?: string;
    pan_verification?: string;
    rc_verification?: string;
    overall_status?: string;
}

export interface TransporterFullData {
    profile: TransporterData;
    plan: TransporterPlan;
    verification: TransporterVerification;
    posted_jobs_count?: number;
    posted_jobs?: any[];
}

export interface TransporterProfileScreenProps {
    navigation?: any;
    route?: any;
    transporterFullData?: TransporterFullData;
}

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
    tabBarContainer: {
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9'
    },
    tabBarScroll: {
        paddingHorizontal: 15,
        gap: 10,
    },
    tabItem: {
        paddingHorizontal: 8,
        paddingVertical: 12,
        position: 'relative',
        alignItems: 'center',
        marginRight: 10,
    },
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
    card: { backgroundColor: '#fff', padding: 18, borderRadius: 20, borderWidth: 1, borderColor: '#F1F5F9', shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 3, position: 'relative', marginHorizontal: 16, marginTop: 10 },
    activeCard: { borderColor: '#10B981', backgroundColor: '#F0FDF4' },
    activeBadge: {
        position: 'absolute',
        top: -10,
        right: 15,
        backgroundColor: '#10B981',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
        gap: 4,
        zIndex: 10,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    activeBadgeText: { color: '#FFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
    planTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
    badgeRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 6 },
    planTypeLabel: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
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
    totalJobsCard: {
        backgroundColor: '#fff',
        borderRadius: 18,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#94A3B8',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    totalJobsInfo: {
        flex: 1,
        alignItems: 'center',
    },
    totalJobsLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: '#64748B',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    totalJobsCount: {
        fontSize: 22,
        fontWeight: '900',
        color: '#1E293B',
    },
    statsDivider: {
        width: 1,
        height: 30,
        backgroundColor: '#E2E8F0',
    },
    jobStatBadgeInline: {
        backgroundColor: '#64748B',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    jobStatText: {
        color: '#fff',
        fontSize: 8,
        fontWeight: '900',
        letterSpacing: 0.3,
    },
    amountHighlight: {
        marginTop: 15,
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    amountLabel: {
        fontSize: 11,
        fontWeight: '800',
        color: '#64748B',
        letterSpacing: 0.5,
    },
    amountValue: {
        fontSize: 20,
        fontWeight: '900',
        color: '#0F172A',
    },
});

// ─── Shared sub-components ────────────────────────────────────────────────────
const InfoSection = ({ iconName, title, children }: { iconName: any; title: string; children: React.ReactNode }) => (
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

const FieldRow = ({ label, value, color }: { label: string; value?: string; color?: string }) => (
    <View style={sec.fieldRow}>
        <Text style={sec.fieldLabel}>{label}</Text>
        <Text style={[sec.fieldValue, color ? { color } : {}]}>{value || '—'}</Text>
    </View>
);

// ─── Profile Tab ──────────────────────────────────────────────────────────────
const ProfileTab = ({ d }: { d: TransporterData }) => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="person" title="PERSONAL INFORMATION">
            <FieldRow label="FULL NAME" value={d.name} />
            <FieldRow label="EMAIL" value={d.email} />
            {/* <FieldRow label="PHONE" value={d.mobile} /> */}
        </InfoSection>
        <InfoSection iconName="business" title="COMPANY INFORMATION">
            <FieldRow label="TRANSPORT NAME" value={d.Transport_Name || '—'} color={Colors.primary} />
            <FieldRow label="YEAR OF ESTB." value={d.Year_of_Establishment} />
            <FieldRow label="VEHICLE TYPES" value={d.vehicle_type_names?.join(', ') || '—'} />
            {/* <FieldRow label="ASSOCIATION" value={d.association_name || '—'} /> */}
            {/* <FieldRow label="ASSOC. TYPE" value={d.association_type || '—'} /> */}
        </InfoSection>
        <InfoSection iconName="location" title="OFFICE ADDRESS">
            <FieldRow label="ADDRESS" value={d.address || '—'} />
            <FieldRow label="OFFICE" value={d.office_address || '—'} />
            <FieldRow label="CITY" value={d.city || '—'} />
            <FieldRow label="STATE" value={d.state_name || d.states || '—'} />
            <FieldRow label="PINCODE" value={d.pincode || '—'} />
        </InfoSection>

        {(d.name_poc || d.phone_poc) && (
            <InfoSection iconName="people" title="POINT OF CONTACT">
                <FieldRow label="POC NAME" value={d.name_poc || '—'} color={Colors.primary} />
                <FieldRow label="POC PHONE" value={d.phone_poc || '—'} />
            </InfoSection>
        )}
    </ScrollView>
);

// ─── Operations Tab ─────────────────────────────────────────────────────────────
const OperationsTab = ({ d }: { d: TransporterData }) => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="bus" title="FLEET & SEGMENT">
            <FieldRow label="FLEET SIZE" value={d.Fleet_Size} color="#3B82F6" />
            <FieldRow label="OPERATIONAL SEGMENT" value={Array.isArray(d.Operational_Segment) ? d.Operational_Segment.join(', ') : d.Operational_Segment} />
            <FieldRow label="AVERAGE KM" value={d.Average_KM} />
        </InfoSection>
        <InfoSection iconName="map" title="COVERAGE">
            <FieldRow label="OPERATING STATES" value={d.operating_states || '—'} />
            <FieldRow label="COVERAGE AREA" value={d.coverage_area || '—'} />
            <FieldRow label="SPECIFIC ROUTES" value={Array.isArray(d.routes) ? d.routes.join(', ') : d.routes} />
        </InfoSection>
    </ScrollView>
);

// ─── Documents Tab ───────────────────────────────────────────────────────────────
const DocumentsTab = ({ d, v }: { d: TransporterData, v: TransporterVerification }) => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="document-lock" title="LEGAL DOCUMENTS">
            {/* <FieldRow label="PAN NUMBER" value={d.PAN_Number} color="#10B981" /> */}
            <FieldRow label="PAN STATUS" value={v.pan_verification} color={v.pan_verification === 'Verified' ? '#10B981' : '#F59E0B'} />
            <FieldRow label="GST STATUS" value={v.gst_verification} color={v.gst_verification === 'Verified' ? '#10B981' : '#F59E0B'} />
            <FieldRow label="RC STATUS" value={v.rc_verification} color={v.rc_verification === 'Verified' ? '#10B981' : '#F59E0B'} />
            <FieldRow label="VERIFICATION" value={v.overall_status} color={v.overall_status === 'Verified' ? '#10B981' : '#F59E0B'} />
        </InfoSection>
        <InfoSection iconName="time-outline" title="TIMESTAMPS">
            <FieldRow label="Registered AT" value={formatDate(d.Created_at)} />
            <FieldRow label="Profile Update" value={formatDate(d.Updated_at)} />
        </InfoSection>
    </ScrollView>
);

// ─── Plan Tab ─────────────────────────────────────────────────────────────────
const PlanTab = ({ p }: { p: TransporterPlan }) => {
    const hasActivePlan = p.status === 'Active' || p.status === '1';
    const currentAmount = p.amount ? Math.round(parseFloat(p.amount)) : 0;

    // Same conditions as Driver profile: Status check + Amount check
    const isBusinessActive = hasActivePlan && currentAmount === 499;
    const isLegacyActive = hasActivePlan && currentAmount === 99;

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <View style={{ paddingHorizontal: 16, marginTop: 8, marginBottom: 16 }}>
                <Text style={pl.sectionTitle}>Subscription Details</Text>
                {hasActivePlan ? (
                    <Text style={pl.sectionSub}>Active plan expires on: <Text style={{ color: '#1E293B', fontWeight: '700' }}>{p.expiry || 'N/A'}</Text></Text>
                ) : (
                    <Text style={pl.sectionSub}>Manage your business premium subscription</Text>
                )}
            </View>

            {/* Business Subscription Card */}
            <View style={[pl.card, isBusinessActive && pl.activeCard]}>
                {isBusinessActive && (
                    <View style={pl.activeBadge}>
                        <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                        <Text style={pl.activeBadgeText}>CURRENT PLAN</Text>
                    </View>
                )}

                <View style={pl.planTopRow}>
                    <View>
                        <Text style={[pl.planTypeLabel, { color: isBusinessActive ? '#10B981' : '#64748B' }]}>
                            {isBusinessActive ? 'PREMIUM BUSINESS' : 'NO ACTIVE PLAN'}
                        </Text>
                        <Text style={pl.planName}>Standard Transporter</Text>
                        <Text style={pl.planPrice}>₹499<Text style={pl.planPeriod}>/Quarter</Text></Text>
                    </View>
                    <View style={[pl.crownBox, { backgroundColor: isBusinessActive ? '#DCFCE7' : '#F1F5F9' }]}>
                        <FontAwesome6
                            name="crown"
                            size={22}
                            color={isBusinessActive ? '#10B981' : '#94A3B8'}
                            iconStyle="solid"
                        />
                    </View>
                </View>

                <View style={pl.divider} />

                <View style={pl.metaRow}>
                    <View style={pl.metaItem}>
                        <Text style={pl.metaLabel}>STATUS</Text>
                        <Text style={[pl.metaValue, { color: isBusinessActive ? '#10B981' : '#EF4444' }]}>
                            {isBusinessActive ? p.status : 'No Active Plan'}
                        </Text>
                    </View>
                    {isBusinessActive && p.expiry && (
                        <View style={pl.metaItem}>
                            <Text style={pl.metaLabel}>EXPIRY DATE</Text>
                            <Text style={pl.metaValue}>{p.expiry}</Text>
                        </View>
                    )}
                </View>

                {isBusinessActive && p.date && (
                    <View style={[pl.metaRow, { marginTop: 12 }]}>
                        <View style={pl.metaItem}>
                            <Text style={pl.metaLabel}>PURCHASE DATE</Text>
                            <Text style={pl.metaValue}>{p.date}</Text>
                        </View>
                    </View>
                )}

            </View>

            {/* Business Subscription Card */}
            <View style={[pl.card, isLegacyActive && pl.activeCard]}>
                {isLegacyActive && (
                    <View style={pl.activeBadge}>
                        <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                        <Text style={pl.activeBadgeText}>CURRENT PLAN</Text>
                    </View>
                )}

                <View style={pl.planTopRow}>
                    <View>
                        <Text style={[pl.planTypeLabel, { color: isLegacyActive ? '#10B981' : '#64748B' }]}>
                            {isLegacyActive ? 'PREMIUM BUSINESS' : 'NO ACTIVE PLAN'}
                        </Text>
                        <Text style={pl.planName}>Legacy Transporter</Text>
                        <Text style={pl.planPrice}>₹99<Text style={pl.planPeriod}>/Quarter</Text></Text>
                    </View>
                    <View style={[pl.crownBox, { backgroundColor: isLegacyActive ? '#DCFCE7' : '#F1F5F9' }]}>
                        <FontAwesome6
                            name="crown"
                            size={22}
                            color={isLegacyActive ? '#10B981' : '#94A3B8'}
                            iconStyle="solid"
                        />
                    </View>
                </View>

                <View style={pl.divider} />

                <View style={pl.metaRow}>
                    <View style={pl.metaItem}>
                        <Text style={pl.metaLabel}>STATUS</Text>
                        <Text style={[pl.metaValue, { color: isLegacyActive ? '#10B981' : '#EF4444' }]}>
                            {isLegacyActive ? p.status : 'No Active Plan'}
                        </Text>
                    </View>
                    {isLegacyActive && p.expiry && (
                        <View style={pl.metaItem}>
                            <Text style={pl.metaLabel}>EXPIRY DATE</Text>
                            <Text style={pl.metaValue}>{p.expiry}</Text>
                        </View>
                    )}
                </View>

                {isLegacyActive && p.date && (
                    <View style={[pl.metaRow, { marginTop: 12 }]}>
                        <View style={pl.metaItem}>
                            <Text style={pl.metaLabel}>PURCHASE DATE</Text>
                            <Text style={pl.metaValue}>{p.date}</Text>
                        </View>
                    </View>
                )}

            </View>
        </ScrollView>
    );
};

// ─── Jobs Tab ─────────────────────────────────────────────────────────────────
const JobsTab = ({ p, j }: { p: TransporterPlan, j: TransporterData['job_counts'] }) => {
    const hasActivePlan = p.status === 'Active' || p.status === '1';
    const currentAmount = p.amount ? Math.round(parseFloat(p.amount)) : 0;

    const isStandardJobActive = hasActivePlan && currentAmount === 0;
    const isPremiumJobActive = hasActivePlan && currentAmount === 1999;
    const isSuperPremiumJobActive = hasActivePlan && currentAmount === 2999;

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <View style={{ paddingHorizontal: 16, marginTop: 10, marginBottom: 16 }}>
                <View style={pl.totalJobsCard}>
                    <View style={pl.totalJobsInfo}>
                        <Text style={pl.totalJobsLabel}>TOTAL JOBS POSTED</Text>
                        <Text style={pl.totalJobsCount}>{j?.total_jobs || 0}</Text>
                    </View>
                    <View style={pl.statsDivider} />
                    <View style={pl.totalJobsInfo}>
                        <Text style={pl.totalJobsLabel}>ACTIVE SUBSCRIPTION</Text>
                        <Text style={[pl.totalJobsCount, { fontSize: 13, color: hasActivePlan ? '#10B981' : '#EF4444' }]}>
                            {hasActivePlan ? 'ACTIVE' : 'NONE'}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={{ paddingHorizontal: 16, marginTop: 8, marginBottom: 12 }}>
                <Text style={pl.sectionTitle}>Available Job Posting Plans</Text>
                <Text style={pl.sectionSub}>Pick a posting type based on your hiring needs</Text>
            </View>

            {/* Standard Job Plan Card */}
            <View style={[pl.card, isStandardJobActive && pl.activeCard]}>
                {isStandardJobActive && (
                    <View style={pl.activeBadge}>
                        <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                        <Text style={pl.activeBadgeText}>CURRENT PLAN</Text>
                    </View>
                )}

                <View style={pl.planTopRow}>
                    <View style={{ flex: 1 }}>
                        <View style={pl.badgeRow}>
                            <Text style={[pl.planTypeLabel, { color: '#64748B' }]}>SELF MANAGED</Text>
                            <View style={pl.jobStatBadgeInline}>
                                <Text style={pl.jobStatText}>{j?.standard_jobs || 0} POSTED</Text>
                            </View>
                        </View>
                        <Text style={pl.planName}>Standard Job</Text>
                        <Text style={pl.planPrice}>₹0<Text style={pl.planPeriod}>/Driver</Text></Text>
                    </View>
                    <View style={[pl.crownBox, { backgroundColor: '#F1F5F9' }]}>
                        <Ionicons name="person-outline" size={24} color="#64748B" />
                    </View>
                </View>

                <View style={pl.amountHighlight}>
                    <Ionicons name="wallet-outline" size={18} color="#64748B" style={{ marginRight: 8 }} />
                    <Text style={pl.amountLabel}>REVENUE: </Text>
                    <Text style={pl.amountValue}>₹{j?.standard_amount || 0}</Text>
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
            </View>

            {/* Premium Job Plan Card (7 Days) */}
            <View style={[
                pl.card,
                { borderColor: '#8B5CF6', backgroundColor: '#F5F3FF', marginTop: 16 },
                isPremiumJobActive && { borderWidth: 2, borderColor: '#8B5CF6' }
            ]}>
                {isPremiumJobActive ? (
                    <View style={[pl.activeBadge, { backgroundColor: '#8B5CF6' }]}>
                        <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                        <Text style={pl.activeBadgeText}>CURRENT PLAN</Text>
                    </View>
                ) : (
                    <View style={[pl.activeBadge, { backgroundColor: '#8B5CF6' }]}>
                        <Ionicons name="star" size={12} color="#FFF" />
                        <Text style={pl.activeBadgeText}>MOST POPULAR</Text>
                    </View>
                )}

                <View style={pl.planTopRow}>
                    <View style={{ flex: 1 }}>
                        <View style={pl.badgeRow}>
                            <Text style={[pl.planTypeLabel, { color: '#8B5CF6' }]}>TRUCKMITR MANAGED (7 DAY)</Text>
                            <View style={[pl.jobStatBadgeInline, { backgroundColor: '#8B5CF6' }]}>
                                <Text style={pl.jobStatText}>{j?.premium_jobs || 0} POSTED</Text>
                            </View>
                        </View>
                        <Text style={pl.planName}>Premium Job</Text>
                        <Text style={pl.planPrice}>₹1999<Text style={pl.planPeriod}>/Driver</Text></Text>
                    </View>
                    <View style={[pl.crownBox, { backgroundColor: '#EDE9FE' }]}>
                        <FontAwesome6 name="shield-halved" size={20} color="#8B5CF6" iconStyle="solid" />
                    </View>
                </View>

                <View style={[pl.amountHighlight, { backgroundColor: '#EDE9FE' }]}>
                    <Ionicons name="cash-outline" size={18} color="#8B5CF6" style={{ marginRight: 8 }} />
                    <Text style={[pl.amountLabel, { color: '#8B5CF6' }]}>REVENUE: </Text>
                    <Text style={[pl.amountValue, { color: '#8B5CF6' }]}>₹{j?.premium_amount || 0}</Text>
                </View>

                <View style={pl.divider} />
                <View style={pl.featureRow}>
                    <Ionicons name="time-outline" size={18} color="#8B5CF6" />
                    <Text style={pl.featureText}>Driver provided within 7 days</Text>
                </View>
                <View style={pl.featureRow}>
                    <Ionicons name="checkmark-circle" size={18} color="#8B5CF6" />
                    <Text style={pl.featureText}>Dedicated Job Manager</Text>
                </View>
            </View>

            {/* Express Job Plan Card (4 Days) */}
            <View style={[
                pl.card,
                { borderColor: '#F59E0B', backgroundColor: '#FFFBEB', marginTop: 16 },
                isSuperPremiumJobActive && { borderWidth: 2, borderColor: '#F59E0B' }
            ]}>
                {isSuperPremiumJobActive ? (
                    <View style={[pl.activeBadge, { backgroundColor: '#F59E0B' }]}>
                        <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                        <Text style={pl.activeBadgeText}>CURRENT PLAN</Text>
                    </View>
                ) : (
                    <View style={[pl.activeBadge, { backgroundColor: '#F59E0B' }]}>
                        <Ionicons name="flashlight" size={12} color="#FFF" />
                        <Text style={pl.activeBadgeText}>FASTEST HIRE</Text>
                    </View>
                )}

                <View style={pl.planTopRow}>
                    <View style={{ flex: 1 }}>
                        <View style={pl.badgeRow}>
                            <Text style={[pl.planTypeLabel, { color: '#F59E0B' }]}>TRUCKMITR EXPRESS (4 DAY)</Text>
                            <View style={[pl.jobStatBadgeInline, { backgroundColor: '#F59E0B' }]}>
                                <Text style={pl.jobStatText}>{j?.super_premium_jobs || 0} POSTED</Text>
                            </View>
                        </View>
                        <Text style={pl.planName}>Super Premium Job</Text>
                        <Text style={pl.planPrice}>₹2999<Text style={pl.planPeriod}>/Driver</Text></Text>
                    </View>
                    <View style={[pl.crownBox, { backgroundColor: '#FEF3C7' }]}>
                        <FontAwesome6 name="bolt-lightning" size={20} color="#F59E0B" iconStyle="solid" />
                    </View>
                </View>

                <View style={[pl.amountHighlight, { backgroundColor: '#FEF3C7' }]}>
                    <FontAwesome6 name="coins" size={16} color="#F59E0B" style={{ marginRight: 8 }} iconStyle="solid" />
                    <Text style={[pl.amountLabel, { color: '#F59E0B' }]}>REVENUE: </Text>
                    <Text style={[pl.amountValue, { color: '#F59E0B' }]}>₹{j?.super_premium_amount || 0}</Text>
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

// ─── Posted Jobs Tab ────────────────────────────────────────────────────────
const PostedJobsTab = ({ jobs, navigation }: { jobs: any[], navigation: any }) => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <View style={{ paddingHorizontal: 16, marginTop: 8, marginBottom: 16 }}>
            <Text style={pl.sectionTitle}>Posted Jobs</Text>
            <Text style={pl.sectionSub}>All jobs listed by this transporter</Text>
        </View>

        {jobs && jobs.length > 0 ? (
            jobs.map((job, idx) => (
                <PostedJobCard
                    key={job.job_id || idx}
                    item={{
                        ...job,
                        applicants_count: job.applicants?.total || 0,
                        status: job.job_status || 'Open',
                        location: job.job_location,
                        assigned_to: job.assigned_name
                    }}
                    navigation={navigation}
                    onCallPress={() => { }}
                    showCallIcon={false}
                    showViewIcon={false}
                />
            ))
        ) : (
            <View style={{ padding: 40, alignItems: 'center' }}>
                <Ionicons name="briefcase-outline" size={48} color="#CBD5E1" />
                <Text style={{ marginTop: 12, color: '#94A3B8', fontWeight: '600' }}>No jobs posted yet</Text>
            </View>
        )}
    </ScrollView>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const TABS = ['Profile', 'Operations', 'Documents', 'Plan', 'Jobs', 'Posted Jobs'] as const;
type TabName = typeof TABS[number];

const TransporterProfileScreen = ({
    navigation, route, transporterFullData: propsFullData
}: TransporterProfileScreenProps) => {
    const { scale } = useResponsiveScale();
    const [activeTab, setActiveTab] = useState<TabName>('Profile');
    const [loading, setLoading] = useState(true);
    const [apiData, setApiData] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    // Get transporter ID from route params
    // In some cases it might be under 'id' or 'transporterData.id'
    const transporterId = route?.params?.transporterData?.id || route?.params?.transporter?.id;

    const fetchTransporterDetails = useCallback(async () => {
        if (!transporterId) {
            // If we don't have an ID, we'll try to use the passed data as is
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const response = await api.leads.getById(String(transporterId));
            if (response.success && response.data) {
                // The API usually returns result.data or response.data.data
                const data = response.data?.data || response.data;
                setApiData(data);
            } else {
                setError(response.error || 'Failed to fetch details');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    }, [transporterId]);

    useEffect(() => {
        fetchTransporterDetails();
    }, [fetchTransporterDetails]);

    const routeFullData = route?.params?.transporterData as TransporterFullData;
    const fullData = apiData || propsFullData || routeFullData;
    const profile = fullData?.profile || (fullData as any) || {};
    const plan = fullData?.plan || (profile?.latest_payment ? {
        status: profile.latest_payment.payment_status === 'captured' ? 'Active' : 'Expired',
        amount: profile.latest_payment.amount,
        expiry: 'N/A' // Not always available in payment object
    } : { status: 'No Active Plan' });
    const verification = fullData?.verification || { overall_status: 'Pending' };

    const displayTmid = profile.unique_id || profile.tmid || '—';

    const handleCopyId = () => {
        if (displayTmid !== '—') {
            Clipboard.setString(displayTmid);
            Alert.alert('Copied', 'Transporter ID copied to clipboard');
        }
    };

    if (loading && transporterId) {
        return (
            <SafeAreaView style={[s.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={{ marginTop: 12, color: '#64748B', fontWeight: '600' }}>Loading details...</Text>
            </SafeAreaView>
        );
    }

    const renderContent = () => {
        switch (activeTab) {
            case 'Profile': return <ProfileTab d={profile} />;
            case 'Operations': return <OperationsTab d={profile} />;
            case 'Documents': return <DocumentsTab d={profile} v={verification} />;
            case 'Plan': return <PlanTab p={plan} />;
            case 'Jobs': return <JobsTab p={plan} j={profile.job_counts} />;
            case 'Posted Jobs': return <PostedJobsTab jobs={fullData?.posted_jobs || []} navigation={navigation} />;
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
                <Text style={s.driverName}>{profile.Transport_Name || profile.name || '—'}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Text style={s.ownerName}>Owned by {profile.name}</Text>
                    <Text style={[s.ownerName, { marginHorizontal: 6, opacity: 0.5 }]}>•</Text>
                    <TouchableOpacity style={s.tmidRow} onPress={handleCopyId}>
                        <Text style={s.tmidText}>TMID: {displayTmid}</Text>
                        <Ionicons name="copy-outline" size={scale(12)} color="#94A3B8" style={{ marginLeft: 4 }} />
                    </TouchableOpacity>
                </View>
                {/* Mobile Last 4 Digits with Copy */}
                <TouchableOpacity style={[s.tmidRow, { marginTop: 4 }]}>
                    <Text style={s.tmidText}>Phone: ******{profile.mobile?.slice(-4) || '—'}</Text>
                    <TouchableOpacity
                        onPress={() => {
                            if (profile.mobile) {
                                Clipboard.setString(profile.mobile);
                                Alert.alert('Copied', `Phone number ******${profile.mobile?.slice(-4) || '—'} copied to clipboard`);
                            }
                        }}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <FontAwesome6 name="copy" size={12} color="#94A3B8" />
                    </TouchableOpacity>
                </TouchableOpacity>
            </View>
            {/* Tab Bar - Slideable */}
            <View style={s.tabBarContainer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={s.tabBarScroll}
                >
                    {TABS.map(tab => (
                        <TouchableOpacity
                            key={tab}
                            style={s.tabItem}
                            onPress={() => setActiveTab(tab)}
                            activeOpacity={0.7}
                        >
                            <Text style={[s.tabLabel, activeTab === tab && s.tabLabelActive]}>{tab}</Text>
                            {activeTab === tab && <View style={s.tabUnderline} />}
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Content */}
            <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
                {renderContent()}
            </View>

            {/* Footer Actions */}
            {/* <View style={s.footer}>
                <TouchableOpacity style={s.ivrBtn}>
                    <FontAwesome6 name="envelope" size={15} color={Colors.primary} iconStyle="solid" />
                    <Text style={s.ivrText}>Email</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.manualBtn}>
                    <Ionicons name="call" size={scale(18)} color="white" />
                    <Text style={s.manualText}>Manual Call</Text>
                </TouchableOpacity>
            </View> */}
        </SafeAreaView >
    );
};

export default TransporterProfileScreen;


