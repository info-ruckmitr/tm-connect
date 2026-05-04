import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, StyleSheet, ScrollView,
    TouchableOpacity, StatusBar, ActivityIndicator, Image as RNImage,
    Linking, Alert, Clipboard, Modal, Dimensions,
    NativeModules, TextInput, PermissionsAndroid, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';
import { api, LeadProfile, LeadTraining, LeadVerification, LeadPlan, LeadDetail } from '../../services/api';
import { matchmakingTelecallingApi } from '../../services/api';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { formatDate } from '../../utils/leadHelper';
import { launchImageLibrary } from 'react-native-image-picker';

const getImageUrl = (path?: string | null): string | null => {
    if (!path) return null;
    if (path.startsWith('http') || path.startsWith('file:') || path.startsWith('content:')) return path;
    return `https://truckmitr.com/public/${path}`;
};

export interface DriverProfileScreenProps {
    navigation?: any;
    route?: any;
    onManualCall?: () => void;
    onIvrCall?: () => void;
    showCallButtons?: boolean;
}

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

const FieldRow = ({ label, value, color, editable, onChangeText, keyboardType, isMultiline }: { label: string; value?: any; color?: string; editable?: boolean; onChangeText?: (text: string) => void; keyboardType?: any; isMultiline?: boolean }) => (
    <View style={sec.fieldRow}>
        <Text style={sec.fieldLabel}>{label}</Text>
        {editable ? (
            <TextInput
                style={[sec.fieldValueInput, color ? { color } : {}]}
                value={String(value || '')}
                onChangeText={onChangeText}
                placeholder={`Enter ${label.toLowerCase()}`}
                keyboardType={keyboardType || 'default'}
                multiline={isMultiline}
                placeholderTextColor="#CBD5E1"
            />
        ) : (
            <Text style={[sec.fieldValue, color ? { color } : {}]}>{String(value || '—')}</Text>
        )}
    </View>
);

// ─── Profile Tab ──────────────────────────────────────────────────────────────
const ProfileTab = ({ p, isEditing, onFieldChange, setPreviewImage, onPhotoSelect, onPanPhotoSelect, onLicenseBackPhotoSelect }: {
    p: LeadProfile;
    isEditing: boolean;
    onFieldChange: (field: keyof LeadProfile, value: any) => void;
    setPreviewImage: (url: string | null) => void;
    onPhotoSelect: () => void;
    onPanPhotoSelect: () => void;
    onLicenseBackPhotoSelect: () => void;
}) => (

    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="person" title="PERSONAL INFORMATION">
            <FieldRow label="FULL NAME" value={p.name} editable={isEditing} onChangeText={(val) => onFieldChange('name', val)} />
            <FieldRow label="EMAIL" value={p.email} editable={isEditing} onChangeText={(val) => onFieldChange('email', val)} keyboardType="email-address" />
            <FieldRow label="FATHER'S NAME" value={p.Father_Name} editable={isEditing} onChangeText={(val) => onFieldChange('Father_Name', val)} />
            <FieldRow label="DATE OF BIRTH" value={isEditing ? p.DOB : formatDate(p.DOB)} editable={isEditing} onChangeText={(val) => onFieldChange('DOB', val)} />
            <FieldRow label="GENDER" value={p.Sex} editable={isEditing} onChangeText={(val) => onFieldChange('Sex', val)} />
            <FieldRow label="MARITAL STATUS" value={p.Marital_Status} editable={isEditing} onChangeText={(val) => onFieldChange('Marital_Status', val)} />
            <FieldRow label="EDUCATION" value={p.Highest_Education} editable={isEditing} onChangeText={(val) => onFieldChange('Highest_Education', val)} />
        </InfoSection>
        <InfoSection iconName="location" title="ADDRESS INFORMATION">
            <FieldRow label="ADDRESS" value={p.address} editable={isEditing} onChangeText={(val) => onFieldChange('address', val)} isMultiline />
            <FieldRow label="CITY" value={p.city} editable={isEditing} onChangeText={(val) => onFieldChange('city', val)} />
            <FieldRow label="STATE" value={p.state_name} editable={isEditing} onChangeText={(val) => onFieldChange('state_name', val)} />
            <FieldRow label="PINCODE" value={p.pincode} editable={isEditing} onChangeText={(val) => onFieldChange('pincode', val)} keyboardType="numeric" />
        </InfoSection>
        <InfoSection iconName="card" title="LICENSE DOCUMENTS">
            <FieldRow label="LICENSE NUMBER" value={p.License_Number} editable={isEditing} onChangeText={(val) => onFieldChange('License_Number', val)} />
            <FieldRow label="LICENSE EXPIRY" value={isEditing ? p.Expiry_date_of_License : formatDate(p.Expiry_date_of_License)} color="#10B981" editable={isEditing} onChangeText={(val) => onFieldChange('Expiry_date_of_License', val)} />
            <FieldRow label="LICENSE TYPE" value={p.Type_of_License} editable={isEditing} onChangeText={(val) => onFieldChange('Type_of_License', val)} />
            <FieldRow label="ENDORSEMENT" value={p.licence_endorsement} editable={isEditing} onChangeText={(val) => onFieldChange('licence_endorsement', val)} />
            {isEditing && (
                <View style={[sec.fieldRow, { borderBottomWidth: 0 }]}>
                    <Text style={sec.fieldLabel}>LICENSE PHOTO (FRONT)</Text>
                    <TouchableOpacity style={sec.uploadBtn} onPress={onPhotoSelect}>
                        <Ionicons name="camera" size={16} color={Colors.primary} />
                        <Text style={sec.uploadText}>Select Photo</Text>
                    </TouchableOpacity>
                </View>
            )}
            {p.Driving_License && (
                <View style={{ marginTop: 8 }}>
                    {!isEditing && <Text style={sec.imgLabel}>LICENSE FRONT</Text>}
                    <TouchableOpacity onPress={() => setPreviewImage(getImageUrl(p.Driving_License))}>
                        <RNImage
                            source={{ uri: getImageUrl(p.Driving_License) || undefined }}
                            style={{ width: '100%', height: 150, borderRadius: 12, backgroundColor: '#F1F5F9' }}
                            resizeMode="cover"
                        />
                    </TouchableOpacity>
                </View>
            )}
            {isEditing && (
                <View style={[sec.fieldRow, { borderBottomWidth: 0, marginTop: 8 }]}>
                    <Text style={sec.fieldLabel}>LICENSE PHOTO (BACK)</Text>
                    <TouchableOpacity style={sec.uploadBtn} onPress={onLicenseBackPhotoSelect}>
                        <Ionicons name="camera" size={16} color="#6366F1" />
                        <Text style={[sec.uploadText, { color: '#6366F1' }]}>Select Photo</Text>
                    </TouchableOpacity>
                </View>
            )}
            {p.Driving_License_Back && (
                <View style={{ marginTop: 8 }}>
                    {!isEditing && <Text style={sec.imgLabel}>LICENSE BACK</Text>}
                    <TouchableOpacity onPress={() => setPreviewImage(getImageUrl(p.Driving_License_Back))}>
                        <RNImage
                            source={{ uri: getImageUrl(p.Driving_License_Back) || undefined }}
                            style={{ width: '100%', height: 150, borderRadius: 12, backgroundColor: '#F1F5F9' }}
                            resizeMode="cover"
                        />
                    </TouchableOpacity>
                </View>
            )}
        </InfoSection>
        <InfoSection iconName="document-text" title="PAN DOCUMENTS">
            <FieldRow label="PAN NUMBER" value={p.PAN_Number} editable={isEditing} onChangeText={(val) => onFieldChange('PAN_Number', val)} />
            {isEditing && (
                <View style={[sec.fieldRow, { borderBottomWidth: 0 }]}>
                    <Text style={sec.fieldLabel}>PAN PHOTO</Text>
                    <TouchableOpacity
                        style={sec.uploadBtn}
                        onPress={onPanPhotoSelect}
                    >
                        <Ionicons name="camera" size={16} color="#F59E0B" />
                        <Text style={[sec.uploadText, { color: '#F59E0B' }]}>Select Photo</Text>
                    </TouchableOpacity>
                </View>
            )}
            {p.PAN_Image && (
                <View style={{ marginTop: 10, alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => setPreviewImage(getImageUrl(p.PAN_Image))}>
                        <RNImage
                            source={{ uri: getImageUrl(p.PAN_Image) || undefined }}
                            style={{ width: '100%', height: 150, borderRadius: 12, backgroundColor: '#F1F5F9' }}
                            resizeMode="cover"
                        />
                    </TouchableOpacity>
                </View>
            )}
        </InfoSection>
        <InfoSection iconName="cash" title="SALARY INFORMATION">
            <FieldRow label="CURRENT MONTHLY INCOME" value={p.Current_Monthly_Income} editable={isEditing} onChangeText={(val) => onFieldChange('Current_Monthly_Income', val)} keyboardType="numeric" />
            <FieldRow label="EXPECTED MONTHLY INCOME" value={p.Expected_Monthly_Income} color={Colors.primary} editable={isEditing} onChangeText={(val) => onFieldChange('Expected_Monthly_Income', val)} keyboardType="numeric" />
        </InfoSection>
        <InfoSection iconName="briefcase" title="JOB PREFERENCES">
            <FieldRow label="JOB PLACEMENT" value={p.job_placement} editable={isEditing} onChangeText={(val) => onFieldChange('job_placement', val)} />
            <FieldRow label="PREVIOUS EMPLOYER" value={p.previous_employer} editable={isEditing} onChangeText={(val) => onFieldChange('previous_employer', val)} />
            <FieldRow label="DRIVING EXPERIENCE" value={p.Driving_Experience ? `${p.Driving_Experience} Years` : null} editable={isEditing} onChangeText={(val) => onFieldChange('Driving_Experience', val.replace(' Years', ''))} keyboardType="numeric" />
        </InfoSection>
    </ScrollView>
);

// ─── Training Tab ─────────────────────────────────────────────────────────────
const TrainingTab = ({ t }: { t: LeadTraining }) => {

    const { progress_summary, videos } = t;
    const done = progress_summary.completed_modules;
    const total = progress_summary.total_modules;
    const pct = progress_summary.completion_percentage;
    const VIDEO_BASE_URL = 'https://truckmitr.com/public/';

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <View style={tr.progressCard}>
                <View style={tr.progressTop}>
                    <View>
                        <Text style={tr.progressTitle}>Training Progress</Text>
                        <Text style={tr.progressSub}>{done} of {total} modules completed</Text>
                    </View>
                    <View style={tr.iconBox}>
                        <FontAwesome6 name="graduation-cap" size={22} color={Colors.primary} iconStyle="solid" />
                    </View>
                </View>
                <View style={tr.barBg}>
                    <View style={[tr.barFill, { width: `${pct}%` as any }]} />
                </View>
                <Text style={tr.pctLabel}>{pct}% Complete</Text>
            </View>
            {videos.map((v, i) => (
                <View key={i} style={tr.moduleCard}>
                    <View style={[tr.moduleIcon, { backgroundColor: v.is_completed ? '#DCFCE7' : '#F1F5F9' }]}>
                        {v.thumbnail ? (
                            <RNImage
                                source={{ uri: `${VIDEO_BASE_URL}${v.thumbnail}` }}
                                style={tr.videoThumbnail}
                                resizeMode="cover"
                            />
                        ) : (
                            <Ionicons name={v.is_completed ? 'checkmark-circle' : 'play-circle'} size={26} color={v.is_completed ? '#10B981' : '#94A3B8'} />
                        )}
                    </View>
                    <View style={{ flex: 1, marginLeft: 14 }}>
                        <Text style={tr.moduleTitle} numberOfLines={2}>{v.title}</Text>
                        <Text style={tr.moduleDur}>Module {v.module} • {v.status_label}</Text>
                    </View>
                    {v.is_completed
                        ? <View style={tr.doneBadge}><Text style={tr.doneText}>Done</Text></View>
                        : <View style={tr.pendingBadge}><Text style={tr.pendingText}>Pending</Text></View>
                    }
                </View>
            ))}
        </ScrollView>
    );
};

// ─── Verify Tab ───────────────────────────────────────────────────────────────
const VerifyTab = ({ v, p, setPreviewImage }: { v: LeadVerification, p: LeadProfile, setPreviewImage: (url: string | null) => void }) => {

    const docs = [
        {
            label: 'Driving License',
            icon: 'card-outline',
            number: p.License_Number,
            verified: v.dl_verification === 'Verified',
            status: v.dl_verification,
            image: p.Driving_License
        },
        {
            label: 'PAN Card',
            icon: 'document-text-outline',
            number: p.PAN_Number || '—',
            verified: v.pan_verification === 'Verified',
            status: v.pan_verification,
            image: p.PAN_Image
        },
        { label: 'Court Check', icon: 'shield-checkmark-outline', number: '—', verified: v.court_verification === 'Verified', status: v.court_verification },
        { label: 'DAV Check', icon: 'location-outline', number: '—', verified: v.dav_verification === 'Verified', status: v.dav_verification },
    ];
    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
                <Text style={vr.heading}>Document Verification</Text>
                <Text style={vr.sub}>Verify driver documents to ensure compliance and authenticity.</Text>
            </View>
            {docs.map((doc, i) => (
                <View key={i} style={vr.card}>
                    <View style={vr.cardRow}>
                        <TouchableOpacity
                            onPress={() => doc.image && setPreviewImage(getImageUrl(doc.image))}
                            style={[vr.iconBox, { backgroundColor: doc.verified ? '#DCFCE7' : doc.status === 'Pending' ? '#FEF3C7' : '#F1F5F9' }]}
                        >
                            {doc.image ? (
                                <RNImage
                                    source={{ uri: getImageUrl(doc.image) || undefined }}
                                    style={vr.docImage}
                                    resizeMode="cover"
                                />
                            ) : (
                                <Ionicons name={doc.icon as any} size={22} color={doc.verified ? '#10B981' : doc.status === 'Pending' ? '#F59E0B' : '#94A3B8'} />
                            )}
                        </TouchableOpacity>
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={vr.docLabel}>{doc.label}</Text>
                            <Text style={vr.docNumber}>{doc.number || 'Not provided'}</Text>
                        </View>
                        <View style={[vr.badge, { backgroundColor: doc.verified ? '#DCFCE7' : doc.status === 'Pending' ? '#FEF3C7' : '#FEE2E2' }]}>
                            <Ionicons name={doc.verified ? 'checkmark-circle' : 'close-circle'} size={13} color={doc.verified ? '#10B981' : doc.status === 'Pending' ? '#F59E0B' : '#EF4444'} />
                            <Text style={[vr.badgeText, { color: doc.verified ? '#10B981' : doc.status === 'Pending' ? '#F59E0B' : '#EF4444' }]}>{doc.status}</Text>
                        </View>
                    </View>
                </View>
            ))}
        </ScrollView>
    );
};

// ─── Plan Tab ─────────────────────────────────────────────────────────────────
const PlanTab = ({ pln, p }: { pln: LeadPlan; p: LeadProfile }) => {
    const hasActivePlan = pln.status === 'Active' || pln.status === '1';
    const currentPrice = pln.amount ? parseFloat(pln.amount) : 0;

    const plans = [
        {
            price: '₹99',
            amount: 99,
            name: 'Basic Plan',
            label: 'BASIC',
            icon: 'star',
            color: '#10B981',
            bgColor: '#DCFCE7',
            activeBg: '#F0FDF4',
            features: ['Apply to 5 jobs'],
            isActive: hasActivePlan && Math.round(currentPrice) === 99
        },
        {
            price: '₹199',
            amount: 199,
            name: 'Standard Plan',
            label: 'STANDARD',
            icon: 'certificate',
            color: '#3B82F6',
            bgColor: '#DBEAFE',
            activeBg: '#EFF6FF',
            features: ['Apply to 20 jobs', 'DL Verification', 'PAN Verification'],
            isActive: hasActivePlan && Math.round(currentPrice) === 199
        },
        {
            price: '₹499',
            amount: 499,
            name: 'Premium Plan',
            label: 'PREMIUM',
            icon: 'crown',
            color: '#6366F1',
            bgColor: '#EEF2FF',
            activeBg: '#F5F3FF',
            features: [
                'Unlimited job applications',
                'PAN Verification',
                'DL Verification',
                'Court Check',
                'Address Verification',
            ],
            isActive: hasActivePlan && Math.round(currentPrice) === 499
        },
        {
            price: '₹49',
            amount: 49,
            name: 'Legacy Plan',
            label: 'LEGACY',
            icon: 'crown',
            color: '#6366F1',
            bgColor: '#EEF2FF',
            activeBg: '#F5F3FF',
            features: [
                'Unlimited job applications',
                'No Verification',
            ],
            isActive: hasActivePlan && [49, 1].includes(Math.round(currentPrice))
        },
    ];

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>

            {/* Plan Header */}
            <View style={{ paddingHorizontal: 16, marginTop: 8, marginBottom: 12 }}>
                <Text style={pl.sectionTitle}>Subscription Plans</Text>
                {hasActivePlan ? (
                    <Text style={pl.sectionSub}>Active plan expires on: <Text style={{ color: '#1E293B', fontWeight: '700' }}>{pln.expiry || 'N/A'}</Text></Text>
                ) : (
                    <Text style={pl.sectionSub}>Choose the plan that best fits your needs</Text>
                )}
            </View>

            {/* Plan Cards */}
            {plans.map((plan, index) => (
                <View
                    key={index}
                    style={[
                        pl.card,
                        plan.isActive && {
                            borderWidth: 2,
                            borderColor: plan.color,
                            backgroundColor: plan.activeBg,
                        }
                    ]}
                >
                    {/* Active Badge */}
                    {plan.isActive && (
                        <View style={[pl.activeBadge, { backgroundColor: plan.color }]}>
                            <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                            <Text style={pl.activeBadgeText}>CURRENT PLAN</Text>
                        </View>
                    )}

                    <View style={pl.planTopRow}>
                        <View>
                            <Text style={[pl.activePlanLabel, { color: plan.color }]}>{plan.label}</Text>
                            <Text style={pl.planName}>{plan.name}</Text>
                            <Text style={pl.planPrice}>{plan.price}<Text style={pl.planPeriod}>/Year</Text></Text>
                        </View>
                        <View style={[pl.crownBox, { backgroundColor: plan.bgColor }]}>
                            <FontAwesome6
                                name={plan.icon as any}
                                size={22}
                                color={plan.color}
                                iconStyle="solid"
                            />
                        </View>
                    </View>
                    <View style={pl.divider} />
                    {plan.features.map((feature, i) => (
                        <View key={i} style={pl.featureRow}>
                            <Ionicons name="checkmark-circle" size={15} color={plan.color} />
                            <Text style={pl.featureText}>{feature}</Text>
                        </View>
                    ))}

                </View>
            ))}
        </ScrollView>
    );
};

// ─── Applied Jobs Tab ─────────────────────────────────────────────────────────
const AppliedJobsTab = ({ jobs }: { jobs: any[] }) => {
    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
                <Text style={aj.heading}>Applied Jobs History</Text>
                <Text style={aj.sub}>Track all job applications and their current selection status.</Text>
            </View>

            {!jobs || jobs.length === 0 ? (
                <View style={aj.emptyState}>
                    <Ionicons name="briefcase-outline" size={48} color="#CBD5E1" />
                    <Text style={aj.emptyText}>No jobs applied yet</Text>
                </View>
            ) : (
                jobs.map((job, i) => (
                    <View key={i} style={aj.card}>
                        <View style={aj.cardHeader}>
                            <View style={aj.jobIdBadge}>
                                <Text style={aj.jobIdText}>{job.job_id}</Text>
                            </View>
                            <View style={[aj.statusBadge, {
                                backgroundColor: job.selection_status === 'Selected' ? '#DCFCE7' :
                                    ['Not Selected', 'Not_selected'].includes(job.selection_status) ? '#FEE2E2' : '#F1F5F9'
                            }]}>
                                <Text style={[aj.statusText, {
                                    color: job.selection_status === 'Selected' ? '#10B981' :
                                        ['Not Selected', 'Not_selected'].includes(job.selection_status) ? '#EF4444' : '#64748B'
                                }]}>{job.selection_status}</Text>
                            </View>
                        </View>

                        <Text style={aj.jobTitle} numberOfLines={2}>{job.job_title}</Text>

                        <View style={aj.infoGrid}>
                            <View style={aj.infoItem}>
                                <Ionicons name="location-outline" size={14} color="#64748B" />
                                <Text style={aj.infoText} numberOfLines={1}>{job.job_location}</Text>
                            </View>
                            <View style={aj.infoItem}>
                                <Ionicons name="calendar-outline" size={14} color="#64748B" />
                                <Text style={aj.infoText}>Applied: {job.applied_at?.split(' ')[0]}</Text>
                            </View>
                        </View>

                        <View style={aj.divider} />

                        <View style={aj.footerRow}>
                            <View style={aj.transporterInfo}>
                                <Text style={aj.transLabel}>Transporter</Text>
                                <Text style={aj.transName} numberOfLines={1}>{job.transporter?.name || 'TruckMitr Direct'}</Text>
                                {job.assigned_name && (
                                    <Text style={aj.assignedText}>Processed by: <Text style={{ color: '#6366F1', fontWeight: '800' }}>{job.assigned_name}</Text></Text>
                                )}
                            </View>
                        </View>
                    </View>
                ))
            )}
        </ScrollView>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const TABS = ['Profile', 'Training', 'Verification', 'Plan', 'Applied Jobs'] as const;
type TabName = typeof TABS[number];

const DriverProfileScreen = ({
    navigation, route, onManualCall, onIvrCall, showCallButtons = true,
}: DriverProfileScreenProps) => {
    const { scale } = useResponsiveScale();
    const [activeTab, setActiveTab] = useState<TabName>('Profile');
    const [loading, setLoading] = useState(true);
    const [apiData, setApiData] = useState<LeadDetail | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedProfile, setEditedProfile] = useState<LeadProfile | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);


    // Get driver ID from route params
    const driverId = route?.params?.driverData?.id;

    const fetchDriverDetails = useCallback(async () => {
        if (!driverId) {
            setError('No driver ID provided');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const response = await api.leads.getById(String(driverId));

            // Note: apiClient returns { success, data, message }
            // Where 'data' is the whole JSON response object.
            // Based on user provided JSON, the actual data is inside result.data
            if (response.success && response.data) {
                if (response.data?.data) {
                    setApiData(response.data?.data);
                } else if (response.data?.profile) {
                    // Fallback if the interceptor already extracted the data field
                    setApiData(response.data as any);
                } else {
                    setError('Unexpected data format');
                }
            } else {
                setError(response.error || 'Failed to fetch driver details');
            }
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    }, [driverId]);

    useEffect(() => {
        fetchDriverDetails();
    }, [fetchDriverDetails]);

    // Prevent screenshots/screen recording for security
    useFocusEffect(
        useCallback(() => {
            const SecurityModule = NativeModules.SecurityModule;
            if (SecurityModule) {
                SecurityModule.enableSecure();
            }
            return () => {
                if (SecurityModule) {
                    SecurityModule.disableSecure();
                }
            };
        }, [])
    );

    if (loading) {
        return (
            <SafeAreaView style={[s.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={{ marginTop: 12, color: '#64748B', fontWeight: '600' }}>Loading details...</Text>
            </SafeAreaView>
        );
    }

    if (error || !apiData) {
        return (
            <SafeAreaView style={[s.safeArea, { justifyContent: 'center', alignItems: 'center', padding: 20 }]}>
                <Ionicons name="alert-circle" size={64} color="#EF4444" />
                <Text style={{ fontSize: 18, fontWeight: '700', color: '#1E293B', marginTop: 16 }}>Error</Text>
                <Text style={{ fontSize: 14, color: '#64748B', textAlign: 'center', marginTop: 8 }}>{error || 'Data not found'}</Text>
                <TouchableOpacity style={s.manualBtn} onPress={fetchDriverDetails}>
                    <Text style={s.manualText}>Retry</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    const { profile, training, verification, plan } = apiData;
    const profileImageUrl = getImageUrl(profile.images);

    const handleFieldChange = (field: keyof LeadProfile, value: any) => {
        if (editedProfile) {
            setEditedProfile({ ...editedProfile, [field]: value });
        }
    };

    const handleSave = async () => {
        if (!editedProfile || !apiData) return;
        setIsSaving(true);

        // Backend expects d-m-Y (e.g. 15-03-1990); DB stores Y-m-d (e.g. 1990-03-15)
        const toBackendDate = (date?: string | null): string | undefined => {
            if (!date) return undefined;
            // Already in d-m-Y format (user typed it that way or it was already converted)
            if (/^\d{2}-\d{2}-\d{4}$/.test(date)) return date;
            // Convert from Y-m-d → d-m-Y
            if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
                const [y, m, d] = date.split('-');
                return `${d}-${m}-${y}`;
            }
            return undefined; // unrecognised format — skip
        };

        try {
            const response = await matchmakingTelecallingApi.profile.update({
                user_id: editedProfile.id,
                name: editedProfile.name,
                email: editedProfile.email || undefined,
                state: editedProfile.state_name || undefined,
                city: editedProfile.city || undefined,
                address: editedProfile.address || undefined,
                dob: toBackendDate(editedProfile.DOB),
                License_Number: editedProfile.License_Number || undefined,
                expiry_date_of_license: toBackendDate(editedProfile.Expiry_date_of_License),
                Driving_Experience: editedProfile.Driving_Experience || undefined,
                licence_endorsement: Array.isArray(editedProfile.licence_endorsement)
                    ? editedProfile.licence_endorsement
                    : undefined,
                Driving_License: editedProfile.Driving_License || undefined,
                Driving_License_Back: editedProfile.Driving_License_Back || undefined,
                pan_image: editedProfile.PAN_Image || undefined,
            });

            if (response.success) {
                setApiData({ ...apiData, profile: editedProfile });
                setIsEditing(false);
                Alert.alert('Success', 'Profile updated successfully!');
            } else {
                Alert.alert('Error', response.error || 'Failed to update profile. Please try again.');
            }
        } catch (err: any) {
            Alert.alert('Error', err.message || 'An unexpected error occurred.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setEditedProfile(apiData?.profile || null);
        setIsEditing(false);
    };

    const requestMediaPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                // For Android 13+ (API level 33+)
                if (Platform.Version >= 33) {
                    const granted = await PermissionsAndroid.requestMultiple([
                        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
                        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
                    ]);
                    return (
                        granted['android.permission.READ_MEDIA_IMAGES'] === PermissionsAndroid.RESULTS.GRANTED &&
                        granted['android.permission.READ_MEDIA_VIDEO'] === PermissionsAndroid.RESULTS.GRANTED
                    );
                } else {
                    // For Android 12 and below
                    const granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
                        {
                            title: 'Media Access Permission',
                            message: 'TruckMitr needs access to your gallery to upload license photos.',
                            buttonNeutral: 'Ask Me Later',
                            buttonNegative: 'Cancel',
                            buttonPositive: 'OK',
                        },
                    );
                    return granted === PermissionsAndroid.RESULTS.GRANTED;
                }
            } catch (err) {
                console.warn(err);
                return false;
            }
        }
        return true;
    };

    const handlePhotoSelect = async () => {
        const hasPermission = await requestMediaPermission();
        if (!hasPermission) {
            Alert.alert('Permission Denied', 'Gallery access is required to upload photos.');
            return;
        }
        const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
        if (result.didCancel) return;
        if (result.errorCode) { Alert.alert('Error', result.errorMessage || 'Failed to open gallery'); return; }
        if (result.assets && result.assets.length > 0 && result.assets[0].uri && editedProfile) {
            setEditedProfile({ ...editedProfile, Driving_License: result.assets[0].uri });
        }
    };

    const handlePanPhotoSelect = async () => {
        const hasPermission = await requestMediaPermission();
        if (!hasPermission) {
            Alert.alert('Permission Denied', 'Gallery access is required to upload photos.');
            return;
        }
        const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
        if (result.didCancel) return;
        if (result.errorCode) { Alert.alert('Error', result.errorMessage || 'Failed to open gallery'); return; }
        if (result.assets && result.assets.length > 0 && result.assets[0].uri && editedProfile) {
            setEditedProfile({ ...editedProfile, PAN_Image: result.assets[0].uri });
        }
    };

    const handleLicenseBackPhotoSelect = async () => {
        const hasPermission = await requestMediaPermission();
        if (!hasPermission) {
            Alert.alert('Permission Denied', 'Gallery access is required to upload photos.');
            return;
        }
        const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
        if (result.didCancel) return;
        if (result.errorCode) { Alert.alert('Error', result.errorMessage || 'Failed to open gallery'); return; }
        if (result.assets && result.assets.length > 0 && result.assets[0].uri && editedProfile) {
            setEditedProfile({ ...editedProfile, Driving_License_Back: result.assets[0].uri });
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'Profile': return <ProfileTab p={isEditing && editedProfile ? editedProfile : profile} isEditing={isEditing} onFieldChange={handleFieldChange} setPreviewImage={setPreviewImage} onPhotoSelect={handlePhotoSelect} onPanPhotoSelect={handlePanPhotoSelect} onLicenseBackPhotoSelect={handleLicenseBackPhotoSelect} />;
            case 'Training': return <TrainingTab t={training} />;
            case 'Verification': return <VerifyTab v={verification} p={profile} setPreviewImage={setPreviewImage} />;
            case 'Plan': return <PlanTab pln={plan} p={profile} />;
            case 'Applied Jobs': return <AppliedJobsTab jobs={apiData.applied_jobs || []} />;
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
                <Text style={s.hTitle}>{isEditing ? 'Edit Profile' : 'Driver Profile'}</Text>
                {!isEditing ? (
                    <TouchableOpacity style={s.hBtn} onPress={() => {
                        setEditedProfile(profile);
                        setIsEditing(true);
                    }}>
                        <Ionicons name="create-outline" size={scale(24)} color={Colors.primary} />
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity style={s.hBtn} onPress={handleCancel}>
                        <Ionicons name="close" size={scale(26)} color="#EF4444" />
                    </TouchableOpacity>
                )}
            </View>

            {/* Profile Card */}
            <View style={s.profileCard}>
                <TouchableOpacity
                    style={s.avatarWrapper}
                    onPress={() => profileImageUrl && setPreviewImage(profileImageUrl)}
                >
                    <View style={s.avatarCircle}>
                        {profileImageUrl ? (
                            <RNImage
                                source={{ uri: profileImageUrl }}
                                style={{ width: '100%', height: '100%', borderRadius: 45 }}
                                resizeMode="cover"
                            />
                        ) : (
                            <Ionicons name="person" size={scale(44)} color="#94A3B8" />
                        )}
                    </View>
                    <View style={[s.onlineDot, { backgroundColor: profile.status === '1' ? '#10B981' : '#CBD5E1' }]} />
                </TouchableOpacity>
                <Text style={s.driverName}>{profile.name || '—'}</Text>
                <TouchableOpacity style={s.tmidRow}>
                    <Text style={s.tmidText}>{profile.unique_id}</Text>
                    <TouchableOpacity
                        onPress={() => {
                            Clipboard.setString(profile.unique_id);
                            Alert.alert('Copied', `TMID ${profile.unique_id} copied to clipboard`);
                        }}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <FontAwesome6 name="copy" size={12} color="#94A3B8" />
                    </TouchableOpacity>
                </TouchableOpacity>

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

                {/* Profile Completion Highlight */}
                <View style={s.completionWrapper}>
                    <View style={s.completionBarBg}>
                        <View
                            style={[
                                s.completionBarFill,
                                { width: `${profile.profile_completion_percentage}%` }
                            ]}
                        />
                    </View>
                    <Text style={s.completionText}>
                        {profile.profile_completion_percentage}% Profile Completed
                    </Text>
                </View>
            </View>

            {/* Tab Bar */}
            <View style={s.tabBarContainer}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={s.tabBar}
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

            {/* Image Preview Modal */}
            <Modal
                visible={!!previewImage}
                transparent={true}
                onRequestClose={() => setPreviewImage(null)}
                animationType="fade"
            >
                <TouchableOpacity
                    style={s.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setPreviewImage(null)}
                >
                    <View style={s.modalContent}>
                        <TouchableOpacity style={s.closeBtn} onPress={() => setPreviewImage(null)}>
                            <Ionicons name="close" size={30} color="white" />
                        </TouchableOpacity>
                        {previewImage && (
                            <RNImage
                                source={{ uri: previewImage }}
                                style={s.fullImage}
                                resizeMode="contain"
                            />
                        )}
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Floating Action/Footer Button when editing */}
            {isEditing && (
                <View style={s.editFooter}>
                    <TouchableOpacity
                        style={[s.saveBtn, isSaving && { opacity: 0.7 }]}
                        onPress={handleSave}
                        disabled={isSaving}
                    >
                        {isSaving ? (
                            <ActivityIndicator size="small" color="white" />
                        ) : (
                            <Ionicons name="checkmark" size={24} color="white" />
                        )}
                        <Text style={s.saveText}>{isSaving ? 'Saving...' : 'Save Profile'}</Text>
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    );
};

export default DriverProfileScreen;

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    hBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    hTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B' },
    profileCard: { backgroundColor: '#fff', alignItems: 'center', paddingVertical: 24, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    avatarWrapper: { position: 'relative', marginBottom: 12 },
    avatarCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#E2E8F0' },
    onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 22, height: 22, borderRadius: 11, borderWidth: 3, borderColor: '#fff' },
    driverName: { fontSize: 20, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
    tmidRow: { flexDirection: 'row', alignItems: 'center' },
    tmidText: { fontSize: 13, color: '#64748B', fontWeight: '500', marginRight: 6 },
    tabBarContainer: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    tabBar: { flexDirection: 'row', paddingHorizontal: 4 },
    tabItem: { paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', position: 'relative' },
    tabLabel: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
    tabLabelActive: { color: Colors.primary, fontWeight: '700' },
    tabUnderline: { position: 'absolute', bottom: 0, left: 16, right: 16, height: 2.5, backgroundColor: Colors.primary, borderRadius: 2 },
    footer: { flexDirection: 'row', padding: 16, gap: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#F1F5F9' },
    ivrBtn: { flex: 1, height: 50, borderRadius: 14, borderWidth: 1.5, borderColor: Colors.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
    ivrText: { color: Colors.primary, fontWeight: '700', fontSize: 14 },
    manualBtn: { flex: 1, height: 50, borderRadius: 14, backgroundColor: Colors.primary, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
    manualText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    completionWrapper: { marginTop: 16, width: '70%', alignItems: 'center' },
    completionBarBg: { height: 6, backgroundColor: '#F1F5F9', borderRadius: 3, width: '100%', overflow: 'hidden' },
    completionBarFill: { height: '100%', backgroundColor: '#10B981', borderRadius: 3 },
    completionText: { fontSize: 11, fontWeight: '700', color: '#64748B', marginTop: 6 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
    fullImage: { width: '90%', height: '80%' },
    closeBtn: { position: 'absolute', top: 40, right: 20, zIndex: 10 },
    editFooter: { position: 'absolute', bottom: 30, left: 20, right: 20, zIndex: 100 },
    saveBtn: { backgroundColor: Colors.primary, height: 56, borderRadius: 28, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 8 },
    saveText: { color: 'white', fontWeight: '800', fontSize: 16 },
});

// InfoSection styles
const sec = StyleSheet.create({
    card: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 14, borderRadius: 18, padding: 16, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    title: { fontSize: 12, fontWeight: '800', color: '#64748B', letterSpacing: 0.6 },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 10 },
    fieldRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
    fieldLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '600', letterSpacing: 0.4, flex: 1 },
    fieldValue: { fontSize: 13, fontWeight: '700', color: '#1E293B', textAlign: 'right', flex: 1.4 },
    fieldValueInput: { fontSize: 13, fontWeight: '700', color: Colors.primary, textAlign: 'right', flex: 1.4, padding: 0, height: 25 },
    uploadBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#EFF6FF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    uploadText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
    imgLabel: { fontSize: 11, fontWeight: '700', color: '#64748B', letterSpacing: 0.4, marginBottom: 6, marginTop: 4 },
});

// Training tab styles
const tr = StyleSheet.create({
    progressCard: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 14, borderRadius: 18, padding: 18, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
    progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    progressTitle: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
    progressSub: { fontSize: 12, color: '#64748B', marginTop: 2 },
    iconBox: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center' },
    barBg: { height: 8, backgroundColor: '#F1F5F9', borderRadius: 10, overflow: 'hidden' },
    barFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 10 },
    pctLabel: { fontSize: 12, color: '#64748B', marginTop: 6, textAlign: 'right', fontWeight: '600' },
    videoThumbnail: { width: 48, height: 48, borderRadius: 14 },
    moduleCard: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 10, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 1 },
    moduleIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    moduleTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 3 },
    moduleDur: { fontSize: 12, color: '#94A3B8', fontWeight: '500' },
    doneBadge: { backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    pendingBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    doneText: { color: '#10B981', fontSize: 12, fontWeight: '700' },
    pendingText: { color: '#94A3B8', fontSize: 12, fontWeight: '700' },
});

// Verify tab styles
const vr = StyleSheet.create({
    heading: { fontSize: 16, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
    sub: { fontSize: 13, color: '#64748B', lineHeight: 18 },
    card: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 12, borderRadius: 18, padding: 16, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
    cardRow: { flexDirection: 'row', alignItems: 'center' },
    iconBox: { width: 46, height: 46, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    docLabel: { fontSize: 13, fontWeight: '700', color: '#1E293B', marginBottom: 2 },
    docNumber: { fontSize: 12, color: '#64748B', fontWeight: '500' },
    badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    badgeText: { fontSize: 11, fontWeight: '700' },
    docImage: { width: 46, height: 46, borderRadius: 14 },
});

// Plan tab styles
const pl = StyleSheet.create({
    card: { backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 14, borderRadius: 18, padding: 18, shadowColor: '#94A3B8', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2, position: 'relative' },
    activeBadge: { position: 'absolute', top: -8, right: 16, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, zIndex: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 3 },
    activeBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
    planTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
    activePlanLabel: { fontSize: 10, color: '#6366F1', fontWeight: '800', letterSpacing: 1, marginBottom: 4 },
    planName: { fontSize: 20, fontWeight: '800', color: '#1E293B' },
    planPrice: { fontSize: 28, fontWeight: '800', color: '#1E293B', marginTop: 4 },
    planPeriod: { fontSize: 14, fontWeight: '600', color: '#64748B' },
    crownBox: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center' },
    renewRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 },
    renewText: { fontSize: 12, color: '#64748B', fontWeight: '500' },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 12, marginTop: 4 },
    featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
    featureText: { fontSize: 13, color: '#475569', fontWeight: '500' },
    upgradeBtn: { marginTop: 16, height: 50, backgroundColor: '#6366F1', borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    upgradeBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    viewSubText: { color: '#6366F1', fontWeight: '600', fontSize: 13 },
    sectionTitle: { fontSize: 16, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
    sectionSub: { fontSize: 13, color: '#64748B', lineHeight: 18 },
    bonusRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
    bonusIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FFFBEB', justifyContent: 'center', alignItems: 'center' },
    bonusTitle: { fontSize: 15, fontWeight: '800', color: '#1E293B', flex: 1 },
    bonusProgressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    bonusProgressLabel: { fontSize: 12, color: '#64748B', fontWeight: '500' },
    bonusPct: { fontSize: 12, fontWeight: '800', color: Colors.primary },
    barBg: { height: 8, backgroundColor: '#F1F5F9', borderRadius: 10, overflow: 'hidden', marginBottom: 8 },
    barFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 10 },
    bonusSub: { fontSize: 12, color: '#94A3B8', lineHeight: 17 },
    earningsHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
    earningsIcon: { width: 38, height: 38, borderRadius: 11, backgroundColor: '#DCFCE7', justifyContent: 'center', alignItems: 'center' },
    earningsTitle: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
    viewHistText: { color: Colors.primary, fontSize: 12, fontWeight: '700' },
    totalLabel: { fontSize: 12, color: '#94A3B8', fontWeight: '500', textAlign: 'center' },
    totalAmt: { fontSize: 32, fontWeight: '800', color: '#1E293B', textAlign: 'center', marginBottom: 14, marginTop: 2 },
    breakRow: { flexDirection: 'row', backgroundColor: '#F8FAFC', borderRadius: 14, padding: 14, marginBottom: 14 },
    breakItem: { flex: 1, alignItems: 'center' },
    breakLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '700', letterSpacing: 0.5, marginBottom: 4 },
    breakValue: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
    breakDivider: { width: 1, backgroundColor: '#E2E8F0' },
    withdrawBtn: { height: 50, backgroundColor: '#1E293B', borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 },
    withdrawText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    weekendBanner: { marginHorizontal: 16, marginBottom: 14, borderRadius: 18, padding: 20, backgroundColor: '#EEF2FF', flexDirection: 'row', alignItems: 'center' },
    weekendTitle: { fontSize: 15, fontWeight: '800', color: '#4338CA', marginBottom: 4 },
    weekendSub: { fontSize: 12, color: '#6366F1', lineHeight: 18 },
});

// Applied Jobs tab styles
const aj = StyleSheet.create({
    heading: { fontSize: 16, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
    sub: { fontSize: 13, color: '#64748B', lineHeight: 18 },
    card: {
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginBottom: 14,
        borderRadius: 18,
        padding: 16,
        shadowColor: '#94A3B8',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 8,
        elevation: 2
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    jobIdBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    jobIdText: { fontSize: 11, fontWeight: '700', color: '#64748B' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    statusText: { fontSize: 11, fontWeight: '800' },
    jobTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 12, lineHeight: 22 },
    infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
    infoItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    infoText: { fontSize: 12, color: '#64748B', fontWeight: '500' },
    divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 14 },
    footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    transporterInfo: { flex: 1 },
    transLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '700', letterSpacing: 0.5, marginBottom: 2 },
    transName: { fontSize: 14, fontWeight: '700', color: '#334155' },
    assignedText: { fontSize: 11, color: '#64748B', marginTop: 2, fontWeight: '500' },
    callBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center' },
    emptyState: { alignItems: 'center', marginTop: 40, opacity: 0.5 },
    emptyText: { marginTop: 12, fontSize: 14, color: '#64748B', fontWeight: '600' },
});
