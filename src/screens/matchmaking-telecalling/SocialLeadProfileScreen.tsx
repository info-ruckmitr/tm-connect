import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    ActivityIndicator,
    Image as RNImage,
    Alert,
    Clipboard,
    Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';
import { matchmakingTelecallingApi, api, IVR_CONFIG } from '../../services/api';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { useAppSelector } from '../../store';

export interface SocialLeadProfileScreenProps {
    navigation?: any;
    route?: any;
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

const FieldRow = ({ label, value, color }: { label: string; value?: any; color?: string }) => (
    <View style={sec.fieldRow}>
        <Text style={sec.fieldLabel}>{label}</Text>
        <Text style={[sec.fieldValue, color ? { color } : {}]}>{String(value || '—')}</Text>
    </View>
);

// ─── Transporter Profile Tabs ─────────────────────────────────────────────────
const TransporterProfileTab = ({ profile }: { profile: any }) => {
    const formatArray = (arr: any) => {
        if (Array.isArray(arr)) return arr.join(', ');
        return arr || '—';
    };

    const formatKm = (km: string) => {
        const kmMap: Record<string, string> = {
            'less_1000': '<1000 km',
            '1000_3000': '1-3K km',
            '3000_5000': '3-5K km',
            '5000_10000': '5-10K km',
            '10000_plus': '10K+ km',
        };
        return kmMap[km] || km;
    };

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <InfoSection iconName="person" title="PERSONAL INFORMATION">
                <FieldRow label="FULL NAME" value={profile.name} />
                <FieldRow label="EMAIL" value={profile.email} />
                <FieldRow label="PHONE" value={profile.mobile} />
            </InfoSection>
            <InfoSection iconName="business" title="COMPANY INFORMATION">
                <FieldRow label="TRANSPORT NAME" value={profile.Transport_Name || '—'} color={Colors.primary} />
                <FieldRow label="YEAR OF ESTB." value={profile.Year_of_Establishment} />
                <FieldRow label="VEHICLE TYPES" value={formatArray(profile.vehicle_type_names)} />
            </InfoSection>
            <InfoSection iconName="location" title="OFFICE ADDRESS">
                <FieldRow label="ADDRESS" value={profile.address || '—'} />
                <FieldRow label="OFFICE" value={profile.office_address || '—'} />
                <FieldRow label="CITY" value={profile.city || '—'} />
                <FieldRow label="STATE" value={profile.state_name || profile.states || '—'} />
                <FieldRow label="PINCODE" value={profile.pincode || '—'} />
            </InfoSection>
        </ScrollView>
    );
};

const TransporterOperationsTab = ({ profile }: { profile: any }) => {
    const formatArray = (arr: any) => {
        if (Array.isArray(arr)) return arr.join(', ');
        return arr || '—';
    };

    const formatKm = (km: string) => {
        const kmMap: Record<string, string> = {
            'less_1000': '<1000 km',
            '1000_3000': '1-3K km',
            '3000_5000': '3-5K km',
            '5000_10000': '5-10K km',
            '10000_plus': '10K+ km',
        };
        return kmMap[km] || km;
    };

    return (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
            <InfoSection iconName="bus" title="FLEET & SEGMENT">
                <FieldRow label="FLEET SIZE" value={profile.Fleet_Size} color="#3B82F6" />
                <FieldRow label="OPERATIONAL SEGMENT" value={formatArray(profile.Operational_Segment)} />
                <FieldRow label="AVERAGE KM" value={formatKm(profile.Average_KM)} />
            </InfoSection>
            <InfoSection iconName="map" title="COVERAGE">
                <FieldRow label="OPERATING STATES" value={profile.operating_states || '—'} />
                <FieldRow label="COVERAGE AREA" value={profile.coverage_area || '—'} />
                <FieldRow label="SPECIFIC ROUTES" value={formatArray(profile.routes)} />
            </InfoSection>
        </ScrollView>
    );
};

const TransporterDocumentsTab = ({ profile, verification }: { profile: any; verification: any }) => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="document-lock" title="LEGAL DOCUMENTS">
            <FieldRow label="PAN NUMBER" value={profile.PAN_Number} />
            <FieldRow label="PAN STATUS" value={verification.pan_verification} color={verification.pan_verification === 'Verified' ? '#10B981' : '#F59E0B'} />
            <FieldRow label="GST NUMBER" value={profile.GST_Number || '—'} />
            <FieldRow label="GST STATUS" value={verification.gst_verification} color={verification.gst_verification === 'Verified' ? '#10B981' : '#F59E0B'} />
            <FieldRow label="RC STATUS" value={verification.rc_verification} color={verification.rc_verification === 'Verified' ? '#10B981' : '#F59E0B'} />
            <FieldRow label="OVERALL VERIFICATION" value={verification.overall_status} color={verification.overall_status === 'Verified' ? '#10B981' : '#F59E0B'} />
        </InfoSection>
        <InfoSection iconName="time-outline" title="TIMESTAMPS">
            <FieldRow label="CREATED AT" value={profile.Created_at} />
            <FieldRow label="UPDATED AT" value={profile.Updated_at} />
        </InfoSection>
    </ScrollView>
);

// ─── Driver Profile Tabs ──────────────────────────────────────────────────────
const DriverProfileTab = ({ profile }: { profile: any }) => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="person" title="PERSONAL INFORMATION">
            <FieldRow label="FULL NAME" value={profile.name} />
            <FieldRow label="EMAIL" value={profile.email} />
            <FieldRow label="FATHER'S NAME" value={profile.Father_Name} />
            <FieldRow label="DATE OF BIRTH" value={profile.DOB} />
            <FieldRow label="GENDER" value={profile.Sex} />
            <FieldRow label="MARITAL STATUS" value={profile.Marital_Status} />
            <FieldRow label="EDUCATION" value={profile.Highest_Education} />
        </InfoSection>
        <InfoSection iconName="location" title="ADDRESS INFORMATION">
            <FieldRow label="ADDRESS" value={profile.address} />
            <FieldRow label="CITY" value={profile.city} />
            <FieldRow label="STATE" value={profile.state_name || profile.states} />
            <FieldRow label="PINCODE" value={profile.pincode} />
        </InfoSection>
        <InfoSection iconName="card" title="LICENSE DOCUMENTS">
            <FieldRow label="LICENSE NUMBER" value={profile.License_Number} />
            <FieldRow label="LICENSE EXPIRY" value={profile.Expiry_date_of_License} color="#10B981" />
            <FieldRow label="LICENSE TYPE" value={profile.Type_of_License} />
            <FieldRow label="ENDORSEMENT" value={profile.licence_endorsement} />
        </InfoSection>
        <InfoSection iconName="cash" title="SALARY INFORMATION">
            <FieldRow label="CURRENT MONTHLY INCOME" value={profile.Current_Monthly_Income} />
            <FieldRow label="EXPECTED MONTHLY INCOME" value={profile.Expected_Monthly_Income} color={Colors.primary} />
        </InfoSection>
        <InfoSection iconName="briefcase" title="JOB PREFERENCES">
            <FieldRow label="JOB PLACEMENT" value={profile.job_placement} />
            <FieldRow label="PREVIOUS EMPLOYER" value={profile.previous_employer} />
            <FieldRow label="DRIVING EXPERIENCE" value={profile.Driving_Experience ? `${profile.Driving_Experience} Years` : null} />
        </InfoSection>
        <InfoSection iconName="car" title="VEHICLE INFORMATION">
            <FieldRow label="VEHICLE TYPE" value={Array.isArray(profile.vehicle_type_names) ? profile.vehicle_type_names.join(', ') : profile.vehicle_type_names} />
        </InfoSection>
    </ScrollView>
);

// ─── Driver Training Tab ──────────────────────────────────────────────────────
const DriverTrainingTab = ({ training }: { training: any }) => {
    if (!training || !training.videos) {
        return (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
                <InfoSection iconName="school" title="TRAINING STATUS">
                    <FieldRow label="STATUS" value="No training data available" />
                </InfoSection>
            </ScrollView>
        );
    }

    const { progress_summary, videos } = training;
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
            {videos.map((v: any, i: number) => (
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

// ─── Driver Verification Tab ──────────────────────────────────────────────────
const DriverVerificationTab = ({ profile, verification }: { profile: any; verification: any }) => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 130, paddingTop: 12 }}>
        <InfoSection iconName="shield-checkmark" title="DOCUMENT VERIFICATION">
            <FieldRow label="DL VERIFICATION" value={verification.dl_verification || 'Pending'} color={verification.dl_verification === 'Verified' ? '#10B981' : '#F59E0B'} />
            <FieldRow label="PAN VERIFICATION" value={verification.pan_verification || 'Pending'} color={verification.pan_verification === 'Verified' ? '#10B981' : '#F59E0B'} />
            <FieldRow label="COURT CHECK" value={verification.court_verification || 'Pending'} color={verification.court_verification === 'Verified' ? '#10B981' : '#F59E0B'} />
            <FieldRow label="DAV CHECK" value={verification.dav_verification || 'Pending'} color={verification.dav_verification === 'Verified' ? '#10B981' : '#F59E0B'} />
        </InfoSection>
    </ScrollView>
);

// ─── Driver Plan Tab ──────────────────────────────────────────────────────────
const DriverPlanTab = ({ plan }: { plan: any }) => {
    const hasActivePlan = plan?.status === 'Active' || plan?.status === '1';
    const currentPrice = plan?.amount ? parseFloat(plan.amount) : 0;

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
                    <Text style={pl.sectionSub}>Active plan expires on: <Text style={{ color: '#1E293B', fontWeight: '700' }}>{plan?.expiry || 'N/A'}</Text></Text>
                ) : (
                    <Text style={pl.sectionSub}>Choose the plan that best fits your needs</Text>
                )}
            </View>

            {/* Plan Cards */}
            {plans.map((planItem, index) => (
                <View
                    key={index}
                    style={[
                        pl.card,
                        planItem.isActive && {
                            borderWidth: 2,
                            borderColor: planItem.color,
                            backgroundColor: planItem.activeBg,
                        }
                    ]}
                >
                    {/* Active Badge */}
                    {planItem.isActive && (
                        <View style={[pl.activeBadge, { backgroundColor: planItem.color }]}>
                            <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
                            <Text style={pl.activeBadgeText}>CURRENT PLAN</Text>
                        </View>
                    )}

                    <View style={pl.planTopRow}>
                        <View>
                            <Text style={[pl.activePlanLabel, { color: planItem.color }]}>{planItem.label}</Text>
                            <Text style={pl.planName}>{planItem.name}</Text>
                            <Text style={pl.planPrice}>{planItem.price}<Text style={pl.planPeriod}>/Year</Text></Text>
                        </View>
                        <View style={[pl.crownBox, { backgroundColor: planItem.bgColor }]}>
                            <FontAwesome6
                                name={planItem.icon as any}
                                size={22}
                                color={planItem.color}
                                iconStyle="solid"
                            />
                        </View>
                    </View>
                    <View style={pl.divider} />
                    {planItem.features.map((feature, i) => (
                        <View key={i} style={pl.featureRow}>
                            <Ionicons name="checkmark-circle" size={15} color={planItem.color} />
                            <Text style={pl.featureText}>{feature}</Text>
                        </View>
                    ))}
                </View>
            ))}
        </ScrollView>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const SocialLeadProfileScreen = ({
    navigation,
    route,
}: SocialLeadProfileScreenProps) => {
    const { scale } = useResponsiveScale();
    const { user } = useAppSelector((state: any) => state.auth);
    const [loading, setLoading] = useState(true);
    const [profileData, setProfileData] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState(0);

    // Get mobile and source from route params
    const mobile = route?.params?.item?.mobile;
    const source = route?.params?.item?.source || 'Social Media Lead';

    const fetchSocialLeadProfile = useCallback(async () => {
        if (!mobile) {
            setError('No mobile number provided');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const response = await matchmakingTelecallingApi.leads.getSocialLeadProfile(mobile);

            console.log('Social Lead Profile Response:', JSON.stringify(response, null, 2));

            if (response.data?.status || response.success) {
                const data = response.data?.data || response.data;

                if (data?.profile) {
                    setProfileData(data);
                } else if (data && Object.keys(data).length > 0) {
                    setProfileData({ profile: data });
                } else {
                    setError('User not registered yet');
                }
            } else {
                const errorMessage = response.data?.message || response.message || 'Failed to fetch profile';
                if (errorMessage.toLowerCase().includes('not found') || errorMessage.toLowerCase().includes('not registered')) {
                    setError('User not registered yet');
                } else {
                    setError(errorMessage);
                }
            }
        } catch (err: any) {
            console.error('Error fetching social lead profile:', err);
            const errorMessage = err.message || 'An unexpected error occurred';

            if (err.response?.status === 404 || errorMessage.toLowerCase().includes('not found')) {
                setError('User not registered yet');
            } else {
                setError(errorMessage);
            }
        } finally {
            setLoading(false);
        }
    }, [mobile]);

    useEffect(() => {
        fetchSocialLeadProfile();
    }, [fetchSocialLeadProfile]);

    if (loading) {
        return (
            <SafeAreaView style={[s.safeArea, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={{ marginTop: 12, color: '#64748B', fontWeight: '600' }}>Loading profile...</Text>
            </SafeAreaView>
        );
    }

    if (error || !profileData) {
        const isNotRegistered = error === 'User not registered yet';

        return (
            <SafeAreaView style={[s.safeArea, { justifyContent: 'center', alignItems: 'center', padding: 20 }]}>
                <View style={s.errorContainer}>
                    <View style={[s.errorIconBox, { backgroundColor: isNotRegistered ? '#FEF3C7' : '#FEE2E2' }]}>
                        <Ionicons
                            name={isNotRegistered ? 'person-add' : 'alert-circle'}
                            size={64}
                            color={isNotRegistered ? '#F59E0B' : '#EF4444'}
                        />
                    </View>
                    <Text style={s.errorTitle}>
                        {isNotRegistered ? 'User Not Registered' : 'Error'}
                    </Text>
                    <Text style={s.errorMessage}>
                        {isNotRegistered
                            ? 'This lead has not registered on the platform yet. They may register in the future.'
                            : error || 'Profile not found'}
                    </Text>
                    {isNotRegistered && (
                        <View style={s.infoBox}>
                            <Ionicons name="information-circle" size={16} color="#3B82F6" />
                            <Text style={s.infoText}>You can still contact them via phone or try again later</Text>
                        </View>
                    )}
                    <TouchableOpacity
                        style={s.retryBtn}
                        onPress={() => {
                            if (isNotRegistered) {
                                navigation?.goBack();
                            } else {
                                fetchSocialLeadProfile();
                            }
                        }}
                    >
                        <Text style={s.retryText}>
                            {isNotRegistered ? 'Go Back' : 'Retry'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const profile = profileData?.profile || profileData;
    const verification = profileData?.verification || {};
    const profileImageUrl = profile.images ? `https://truckmitr.com/public/${profile.images}` : null;
    const isTransporter = profile.role === 'transporter';
    const isDriver = profile.role === 'driver';

    // Determine tabs based on role
    const TABS = isTransporter
        ? ['Profile', 'Operations', 'Documents']
        : ['Profile', 'Training', 'Verification', 'Plan'];

    const renderContent = () => {
        if (isTransporter) {
            switch (activeTab) {
                case 0: return <TransporterProfileTab profile={profile} />;
                case 1: return <TransporterOperationsTab profile={profile} />;
                case 2: return <TransporterDocumentsTab profile={profile} verification={verification} />;
                default: return <TransporterProfileTab profile={profile} />;
            }
        } else if (isDriver) {
            switch (activeTab) {
                case 0: return <DriverProfileTab profile={profile} />;
                case 1: return <DriverTrainingTab training={profileData?.training} />;
                case 2: return <DriverVerificationTab profile={profile} verification={verification} />;
                case 3: return <DriverPlanTab plan={profileData?.plan} />;
                default: return <DriverProfileTab profile={profile} />;
            }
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
                <Text style={s.hTitle}>{isTransporter ? 'Transporter' : 'Driver'} Profile</Text>
                <TouchableOpacity style={s.hBtn}>
                    <Ionicons name="ellipsis-vertical" size={scale(22)} color="#1E293B" />
                </TouchableOpacity>
            </View>

            {/* Profile Card */}
            <View style={s.profileCard}>
                <View style={s.avatarWrapper}>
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
                </View>
                <Text style={s.leadName}>{profile.name || 'Unknown'}</Text>
                <TouchableOpacity style={s.uniqueIdRow}>
                    <Text style={s.uniqueIdText}>{profile.unique_id}</Text>
                    <TouchableOpacity
                        onPress={() => {
                            Clipboard.setString(profile.unique_id);
                            Alert.alert('Copied', `ID ${profile.unique_id} copied to clipboard`);
                        }}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <FontAwesome6 name="copy" size={12} color="#94A3B8" />
                    </TouchableOpacity>
                </TouchableOpacity>
                {/* <TouchableOpacity style={s.mobileRow}>
                    <Text style={s.mobileText}>{profile.mobile}</Text>
                    <TouchableOpacity
                        onPress={() => {
                            Clipboard.setString(profile.mobile);
                            Alert.alert('Copied', `Mobile ${profile.mobile} copied to clipboard`);
                        }}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <FontAwesome6 name="copy" size={12} color="#94A3B8" />
                    </TouchableOpacity>
                </TouchableOpacity> */}

                {/* Profile Completion */}
                {profile.profile_completion_percentage && (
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
                )}

                {/* Call Buttons */}
                <View style={s.callButtonsContainer}>
                    <TouchableOpacity
                        style={s.manualCallBtn}
                        onPress={async () => {
                            try {
                                const phoneNumber = profile.mobile;
                                if (!phoneNumber) {
                                    Alert.alert('Error', 'Phone number not available');
                                    return;
                                }

                                const reqBody = {
                                    user_id: String(profile.id),
                                    user_name: profile.name,
                                    user_mobile: profile.mobile,
                                    user_tm_id: profile.unique_id,
                                    assigned_to: String(user?.id || ''),
                                    assigned_name: user?.name,
                                    assigned_number: user?.mobile,
                                    did_number: IVR_CONFIG.getDidNumber(user?.emp_for),
                                    process: source || 'Social Media Lead',
                                    call_type: 'manual',
                                    job_id: ''
                                };

                                console.log('[Social Lead Manual Call] Payload:', JSON.stringify(reqBody, null, 2));
                                const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);
                                console.log('[Social Lead Manual Call] Response:', JSON.stringify(response.data, null, 2));

                                if (response.success || response.data?.success) {
                                    const callLogId = response.data?.call_log_id || response.data?.id || response.data?.data?.id;

                                    await savePendingFeedback({
                                        leadData: profile,
                                        callType: 'manual',
                                        timestamp: Date.now(),
                                        callLogId: String(callLogId || '')
                                    });

                                    Linking.openURL(`tel:${phoneNumber}`);

                                    navigation?.navigate('MatchmakingFeedback', {
                                        leadData: profile,
                                        callType: 'manual',
                                        callLogId: String(callLogId || ''),
                                        returnRoute: 'SocialLeadProfile'
                                    });
                                } else {
                                    Alert.alert('Error', response.data?.message || 'Failed to initiate call');
                                }
                            } catch (error) {
                                console.error('Error initiating manual call:', error);
                                Alert.alert('Error', 'Failed to initiate manual call');
                            }
                        }}
                    >
                        <FontAwesome6 name="phone" size={16} color="#FFFFFF" iconStyle="solid" />
                        <Text style={s.manualCallBtnText}>Manual Call</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={s.ivrCallBtn}
                        onPress={async () => {
                            try {
                                const reqBody = {
                                    user_id: String(profile.id),
                                    user_name: profile.name,
                                    user_mobile: profile.mobile,
                                    user_tm_id: profile.unique_id,
                                    assigned_to: String(user?.id || ''),
                                    assigned_name: user?.name,
                                    assigned_number: user?.mobile,
                                    did_number: IVR_CONFIG.getDidNumber(user?.emp_for),
                                    process: source || 'Social Media Lead',
                                    call_type: 'ivr',
                                    job_id: ''
                                };

                                console.log('[Social Lead IVR Call] Payload:', JSON.stringify(reqBody, null, 2));
                                const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);
                                console.log('[Social Lead IVR Call] Response:', JSON.stringify(response.data, null, 2));

                                if (response.success || response.data?.success) {
                                    const callLogId = response.data?.call_log_id || response.data?.id || response.data?.data?.id;
                                    const phoneToCall = response.data?.phone;

                                    await savePendingFeedback({
                                        leadData: profile,
                                        callType: 'ivr',
                                        timestamp: Date.now(),
                                        callLogId: String(callLogId || '')
                                    });

                                    if (phoneToCall) {
                                        Linking.openURL(`tel:${phoneToCall}`);
                                    }

                                    setTimeout(() => {
                                        navigation?.navigate('MatchmakingFeedback', {
                                            leadData: profile,
                                            callType: 'ivr',
                                            callLogId: String(callLogId || ''),
                                            returnRoute: 'SocialLeadProfile'
                                        });
                                    }, 800);
                                } else {
                                    Alert.alert('Error', response.data?.message || 'Failed to initiate IVR call');
                                }
                            } catch (error) {
                                console.error('Error initiating IVR call:', error);
                                Alert.alert('Error', 'An error occurred while initiating IVR call');
                            }
                        }}
                    >
                        <FontAwesome6 name="headset" size={16} color="#3B82F6" iconStyle="solid" />
                        <Text style={s.ivrCallBtnText}>IVR Call</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Tab Bar */}
            {TABS.length > 1 && (
                <View style={s.tabBar}>
                    {TABS.map((tab, index) => (
                        <TouchableOpacity key={index} style={s.tabItem} onPress={() => setActiveTab(index)} activeOpacity={0.7}>
                            <Text style={[s.tabLabel, activeTab === index && s.tabLabelActive]}>{tab}</Text>
                            {activeTab === index && <View style={s.tabUnderline} />}
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {/* Content */}
            <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
                {renderContent()}
            </View>
        </SafeAreaView>
    );
};

export default SocialLeadProfileScreen;

// ─── Styles ──────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    hBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
    hTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B' },
    profileCard: { backgroundColor: '#fff', alignItems: 'center', paddingVertical: 24, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    avatarWrapper: { position: 'relative', marginBottom: 12 },
    avatarCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#E2E8F0' },
    leadName: { fontSize: 20, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
    uniqueIdRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    uniqueIdText: { fontSize: 13, color: '#64748B', fontWeight: '500', marginRight: 6 },
    mobileRow: { flexDirection: 'row', alignItems: 'center' },
    mobileText: { fontSize: 13, color: '#64748B', fontWeight: '500', marginRight: 6 },
    completionWrapper: { marginTop: 16, width: '70%', alignItems: 'center' },
    completionBarBg: { height: 6, backgroundColor: '#F1F5F9', borderRadius: 3, width: '100%', overflow: 'hidden' },
    completionBarFill: { height: '100%', backgroundColor: '#10B981', borderRadius: 3 },
    completionText: { fontSize: 11, fontWeight: '700', color: '#64748B', marginTop: 6 },
    callButtonsContainer: { flexDirection: 'row', gap: 10, marginTop: 16, paddingHorizontal: 16 },
    manualCallBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, paddingVertical: 12, borderRadius: 14, gap: 8 },
    manualCallBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
    ivrCallBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF6FF', paddingVertical: 12, borderRadius: 14, borderWidth: 1, borderColor: '#DBEAFE', gap: 8 },
    ivrCallBtnText: { color: '#3B82F6', fontSize: 14, fontWeight: '700' },
    tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    tabItem: { flex: 1, alignItems: 'center', paddingVertical: 12, position: 'relative' },
    tabLabel: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
    tabLabelActive: { color: Colors.primary, fontWeight: '700' },
    tabUnderline: { position: 'absolute', bottom: 0, left: 12, right: 12, height: 2.5, backgroundColor: Colors.primary, borderRadius: 2 },
    retryBtn: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 12, backgroundColor: Colors.primary, borderRadius: 8 },
    retryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    errorContainer: { alignItems: 'center', justifyContent: 'center' },
    errorIconBox: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    errorTitle: { fontSize: 20, fontWeight: '800', color: '#1E293B', marginBottom: 8 },
    errorMessage: { fontSize: 14, color: '#64748B', textAlign: 'center', marginBottom: 16, lineHeight: 20 },
    infoBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#EFF6FF', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, marginBottom: 20, gap: 8, borderWidth: 1, borderColor: '#DBEAFE' },
    infoText: { fontSize: 12, color: '#3B82F6', fontWeight: '600', flex: 1 },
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
    moduleTitle: { fontSize: 13, fontWeight: '700', color: '#1E293B' },
    moduleDur: { fontSize: 11, color: '#94A3B8', marginTop: 4 },
    doneBadge: { backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    doneText: { fontSize: 11, fontWeight: '700', color: '#10B981' },
    pendingBadge: { backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    pendingText: { fontSize: 11, fontWeight: '700', color: '#F59E0B' },
});

// InfoSection styles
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
    divider: { height: 1, backgroundColor: '#F1F5F9', marginBottom: 12, marginTop: 4 },
    featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
    featureText: { fontSize: 13, color: '#475569', fontWeight: '500' },
    sectionTitle: { fontSize: 16, fontWeight: '800', color: '#1E293B', marginBottom: 4 },
    sectionSub: { fontSize: 13, color: '#64748B', lineHeight: 18 },
});
