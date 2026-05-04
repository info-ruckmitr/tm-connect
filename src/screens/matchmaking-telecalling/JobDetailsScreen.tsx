import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    ActivityIndicator,
} from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { matchmakingTelecallingApi } from '../../services/api';

const DetailRow = ({ label, value, icon, iconType = 'Ionicons' }: { label: string, value: any, icon: any, iconType?: 'Ionicons' | 'FontAwesome6' }) => (
    <View style={styles.detailRow}>
        <View style={styles.iconContainer}>
            {iconType === 'Ionicons' ? (
                <Ionicons name={icon} size={20} color="#64748B" />
            ) : (
                <FontAwesome6 name={icon} size={16} color="#64748B" iconStyle="solid" />
            )}
        </View>
        <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue}>{value || 'N/A'}</Text>
        </View>
    </View>
);

const SectionHeader = ({ title, icon }: { title: string, icon: any }) => (
    <View style={styles.sectionHeader}>
        <Ionicons name={icon} size={18} color="#3B82F6" />
        <Text style={styles.sectionTitle}>{title}</Text>
    </View>
);

const JobDetailsScreen = ({ navigation, route }: any) => {
    const { job: initialJob } = route.params;
    // Use the job_id string (like "TMJB00702")
    const jobId = initialJob?.job_id || initialJob?.tm_job_id;

    const [job, setJob] = useState<any>(initialJob);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch full job details
    const fetchJobDetails = useCallback(async () => {
        if (!jobId) {
            setError('Job ID not provided');
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            console.log('Fetching job details for job_id:', jobId);
            const response = await matchmakingTelecallingApi.jobs.getById(jobId);
            console.log('Job details response:', JSON.stringify(response, null, 2));
            
            if (response.success && response.data) {
                // Handle both possible response structures
                const jobData = response.data.data || response.data;
                console.log('Extracted job data:', jobData);
                setJob(jobData);
            } else {
                console.error('API returned error:', response);
                setError(response.error || 'Failed to load job details');
            }
        } catch (err: any) {
            console.error('Error fetching job details:', err);
            setError(err.message || 'Failed to load job details');
        } finally {
            setLoading(false);
        }
    }, [jobId]);

    useEffect(() => {
        fetchJobDetails();
    }, [fetchJobDetails]);

    if (loading) {
        return (
            <SafeAreaView style={styles.container} >
                <StatusBar barStyle="dark-content" />
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="arrow-back" size={24} color="#0F172A" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>Loading...</Text>
                    </View>
                </View>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Loading job details...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (error || !job) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="dark-content" />
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => navigation.goBack()}
                    >
                        <Ionicons name="arrow-back" size={24} color="#0F172A" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>Error</Text>
                    </View>
                </View>
                <View style={styles.centerContainer}>
                    <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
                    <Text style={styles.errorText}>{error || 'Job not found'}</Text>
                    <TouchableOpacity style={styles.retryBtn} onPress={fetchJobDetails}>
                        <Text style={styles.retryBtnText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const renderActionButtons = () => (
        <View style={styles.actionContainer}>
            <TouchableOpacity style={[styles.actionBtn, styles.editBtn]}>
                <Ionicons name="create-outline" size={20} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.copyBtn]}>
                <Ionicons name="copy-outline" size={20} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>Copy</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]}>
                <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>Delete</Text>
            </TouchableOpacity>
        </View>
    );

    // Helper function to format benefits
    const formatBenefit = (value: any) => {
        if (typeof value === 'boolean') return value ? 'Yes' : 'No';
        if (value === 'yes' || value === 'Yes') return 'Yes';
        if (value === 'no' || value === 'No') return 'No';
        return value || 'N/A';
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="arrow-back" size={24} color="#0F172A" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>{job.job_id || job.tm_job_id}</Text>
                    <Text style={styles.headerSubtitle} numberOfLines={2}>{job.job_title}</Text>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Status Card */}
                <View style={styles.statusCard}>
                    <View style={[
                        styles.statusBadge,
                        job.closed_job === 1 || job.closed_job === '1' ? styles.statusClosed :
                        job.status === 'URGENT' ? styles.statusUrgent : styles.statusOpen
                    ]}>
                        <Text style={[
                            styles.statusBadgeText,
                            job.closed_job === 1 || job.closed_job === '1' ? styles.statusTextClosed :
                            job.status === 'URGENT' ? styles.statusTextUrgent : styles.statusTextOpen
                        ]}>
                            {job.closed_job === 1 || job.closed_job === '1' ? 'CLOSED' : (job.status || 'OPEN')}
                        </Text>
                    </View>
                    <TouchableOpacity 
                        style={styles.idGroup}
                        onPress={() => {
                            if (job.transporter_id) {
                                navigation.navigate('TransporterProfile', {
                                    transporterData: {
                                        id: job.transporter_id,
                                        name: job.transporter_name,
                                        unique_id: job.transporter_tm_id,
                                        mobile: job.transporter_mobile
                                    }
                                });
                            }
                        }}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.idLabel}>Transporter</Text>
                        <Text style={styles.idValue}>{job.transporter_name || 'N/A'}</Text>
                        <Text style={styles.idSubValue}>{job.transporter_tm_id || ''}</Text>
                        {job.transporter_id && (
                            <Ionicons name="chevron-forward" size={16} color="#3B82F6" style={{ marginTop: 4 }} />
                        )}
                    </TouchableOpacity>
                </View>

                {/* Counts Card */}
                {job.counts && (
                    <View style={styles.countsCard}>
                        <TouchableOpacity 
                            style={styles.countItem}
                            onPress={() => navigation.navigate('JobApplicants', { 
                                jobId: jobId,
                                jobTitle: job.job_title,
                                jobData: job // Pass the complete job object
                            })}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="people-outline" size={20} color="#3B82F6" />
                            <Text style={styles.countValue}>{job.counts.applicants || 0}</Text>
                            <Text style={styles.countLabel}>Applicants</Text>
                        </TouchableOpacity>
                        <View style={styles.countDivider} />
                        <TouchableOpacity 
                            style={styles.countItem}
                            onPress={() => navigation.navigate('JobCallLogs', {
                                jobId: jobId,
                                jobTitle: job.job_title
                            })}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="call-outline" size={20} color="#10B981" />
                            <Text style={styles.countValue}>{job.counts.call_logs || 0}</Text>
                            <Text style={styles.countLabel}>Call Logs</Text>
                        </TouchableOpacity>
                        <View style={styles.countDivider} />
                        <TouchableOpacity 
                            style={styles.countItem}
                            onPress={() => navigation.navigate('MatchMakingHistory', {
                                jobId: jobId,
                                jobTitle: job.job_title
                            })}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="git-compare-outline" size={20} color="#F59E0B" />
                            <Text style={styles.countValue}>{job.counts.match_making || 0}</Text>
                            <Text style={styles.countLabel}>Matches</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Section: Basic Info */}
                <View style={styles.section}>
                    <SectionHeader title="Basic Information" icon="information-circle-outline" />
                    <DetailRow label="Job Title" value={job.job_title} icon="briefcase-outline" />
                    <DetailRow label="Location" value={`${job.job_location || job.location} ${job.area ? `(${job.area})` : ''}`} icon="location-outline" />
                    <DetailRow label="Pincode" value={job.pincode} icon="pin-outline" />
                    <DetailRow label="Route" value={job.route} icon="map-outline" />
                </View>

                {/* Section: Job Description */}
                <View style={styles.section}>
                    <SectionHeader title="Job Description" icon="document-text-outline" />
                    <View style={styles.descriptionBox}>
                        <Text style={styles.descriptionText}>{job.job_description || job.Job_Description || 'No description provided'}</Text>
                    </View>
                </View>

                {/* Section: Requirements */}
                <View style={styles.section}>
                    <SectionHeader title="Requirements" icon="shield-checkmark-outline" />
                    <DetailRow label="Experience Required" value={job.required_experience || job.Required_Experience} icon="time-outline" />
                    <DetailRow label="License Type" value={job.license_type || job.Type_of_License} icon="card-outline" />
                    <DetailRow label="Preferred Skills" value={job.preferred_skills || job.Preferred_Skills} icon="list-outline" />
                    <DetailRow label="Vehicle Type" value={job.vehicle_type} icon="truck" iconType="FontAwesome6" />
                    <DetailRow label="Drivers Required" value={job.number_of_drivers_required} icon="people-outline" />
                </View>

                {/* Section: Benefits & Perks */}
                <View style={styles.section}>
                    <SectionHeader title="Benefits & Perks" icon="gift-outline" />
                    <DetailRow label="Salary Range" value={job.salary_range || job.Salary_Range} icon="cash-outline" />
                    <DetailRow label="ESI / PF" value={formatBenefit(job.benefits?.esi_pf || job.esi_pf)} icon="shield-outline" />
                    <DetailRow label="Stay Facility" value={formatBenefit(job.benefits?.rahane_ki_suvidha || job.rahane_ki_suvidha)} icon="home-outline" />
                    <DetailRow 
                        label="Food Allowance" 
                        value={`${formatBenefit(job.benefits?.food_allowance || job.food_allowance)}${job.benefits?.food_allowance_desc ? ` (${job.benefits.food_allowance_desc})` : ''}`} 
                        icon="fast-food-outline" 
                    />
                    <DetailRow 
                        label="Trip Incentive" 
                        value={`${formatBenefit(job.benefits?.trip_incentive || job.trip_incentive)}${job.benefits?.trip_incentive_desc ? ` (${job.benefits.trip_incentive_desc})` : ''}`} 
                        icon="trending-up-outline" 
                    />
                    <DetailRow 
                        label="Mileage Expectation" 
                        value={`${formatBenefit(job.benefits?.mileage || job.mileage)}${job.benefits?.mileage_desc ? ` (${job.benefits.mileage_desc})` : ''}`} 
                        icon="speedometer-outline" 
                    />
                    <DetailRow 
                        label="FastTag/Road Kharcha" 
                        value={`${formatBenefit(job.benefits?.fast_tag_road_kharcha || job.fast_tag_road_kharcha)}${job.benefits?.fast_tag_road_kharcha_desc ? ` (${job.benefits.fast_tag_road_kharcha_desc})` : ''}`} 
                        icon="card-outline" 
                    />
                </View>

                {/* Section: Operational */}
                <View style={styles.section}>
                    <SectionHeader title="Operational Details" icon="settings-outline" />
                    <DetailRow label="Assigned Admin" value={job.assigned_admin?.name} icon="person-outline" />
                    <DetailRow label="Admin Email" value={job.assigned_admin?.email} icon="mail-outline" />
                    <DetailRow label="Job Management" value={job.job_management || job.Job_Management} icon="briefcase-outline" />
                    <DetailRow label="Active State" value={job.active_inactive === '1' || job.active_inactive === 1 ? 'Active' : 'Inactive'} icon="radio-button-on-outline" />
                    <DetailRow label="Closed Job" value={job.closed_job === 1 || job.closed_job === '1' ? 'Yes' : 'No'} icon="close-circle-outline" />
                </View>

                {/* Section: Timestamps */}
                <View style={styles.section}>
                    <SectionHeader title="Timestamps" icon="calendar-outline" />
                    <DetailRow label="Application Deadline" value={job.application_deadline || job.Application_Deadline} icon="alarm-outline" />
                    <DetailRow label="Created At" value={job.created_at || job.Created_at} icon="add-circle-outline" />
                    <DetailRow label="Updated At" value={job.updated_at || job.Updated_at} icon="refresh-outline" />
                    <DetailRow label="Post Date" value={job.post_date} icon="calendar-outline" />
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Sticky Actions */}
            {/* {renderActionButtons()} */}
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
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    headerTitleContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
    },
    headerSubtitle: {
        fontSize: 13,
        fontWeight: '500',
        color: '#64748B',
    },
    scrollContent: {
        padding: 16,
    },
    statusCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    statusBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
    },
    statusOpen: {
        backgroundColor: '#DCFCE7',
    },
    statusUrgent: {
        backgroundColor: '#FEE2E2',
    },
    statusBadgeText: {
        fontSize: 14,
        fontWeight: '800',
    },
    statusTextOpen: {
        color: '#16A34A',
    },
    statusTextUrgent: {
        color: '#DC2626',
    },
    idGroup: {
        alignItems: 'flex-end',
    },
    idLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    idValue: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0F172A',
        marginTop: 2,
    },
    idSubValue: {
        fontSize: 11,
        fontWeight: '600',
        color: '#3B82F6',
        marginTop: 2,
    },
    section: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 20,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0F172A',
        letterSpacing: 0.3,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#F1F5F9',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    detailContent: {
        flex: 1,
    },
    detailLabel: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        lineHeight: 20,
    },
    descriptionBox: {
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    descriptionText: {
        fontSize: 14,
        color: '#475569',
        lineHeight: 22,
        fontWeight: '500',
    },
    actionContainer: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        gap: 12,
    },
    actionBtn: {
        flex: 1,
        height: 50,
        borderRadius: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    editBtn: {
        backgroundColor: '#3B82F6',
    },
    copyBtn: {
        backgroundColor: '#8B5CF6',
    },
    deleteBtn: {
        backgroundColor: '#EF4444',
    },
    actionBtnText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    errorText: {
        marginTop: 16,
        fontSize: 16,
        color: '#64748B',
        fontWeight: '600',
        textAlign: 'center',
    },
    retryBtn: {
        marginTop: 20,
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: Colors.primary,
        borderRadius: 12,
    },
    retryBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    statusClosed: {
        backgroundColor: '#FEE2E2',
    },
    statusTextClosed: {
        color: '#DC2626',
    },
    countsCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 20,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    countItem: {
        alignItems: 'center',
        flex: 1,
    },
    countValue: {
        fontSize: 24,
        fontWeight: '800',
        color: '#0F172A',
        marginTop: 8,
    },
    countLabel: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '600',
        marginTop: 4,
    },
    countDivider: {
        width: 1,
        height: 40,
        backgroundColor: '#E2E8F0',
    },
});

export default JobDetailsScreen;
