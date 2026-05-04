import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Clipboard, Alert } from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';

export const PostedJobCard = ({
    item,
    navigation,
    onCallPress,
    applicantsLabel = 'Applicants'
}: {
    item: any;
    navigation: any;
    onCallPress: (item: any) => void;
    applicantsLabel?: string;
}) => (
    <View style={[
        styles.postedJobCard,
        item.plan_type === 'Standard' && styles.cardStandard,
        item.plan_type === 'Premium' && styles.cardPremium,
        item.plan_type === 'Super Premium' && styles.cardSuper
    ]}>
        <View style={styles.postedJobHeader}>
            <TouchableOpacity
                style={styles.postedJobHero}
                onPress={() => {
                    if (item.transporter_id) {
                        navigation.navigate('TransporterProfile', {
                            transporterData: {
                                id: item.transporter_id,
                                name: item.transporter_name,
                                unique_id: item.transporter_tm_id,
                            }
                        });
                    }
                }}
            >
                <View style={styles.jobIconContainer}>
                    <FontAwesome6 name="briefcase" size={20} color="#3B82F6" iconStyle="solid" />
                    {item.plan_type === 'Super Premium' && (
                        <Ionicons
                            name="flashlight"
                            size={12}
                            color="#FFFFFF"
                            style={{
                                position: 'absolute',
                                top: -2,
                                right: -2,
                                backgroundColor: '#F59E0B',
                                borderRadius: 6,
                                padding: 2
                            }}
                        />
                    )}
                </View>
                <View style={styles.postedJobTitleGroup}>
                    <Text style={styles.postedJobTitle} numberOfLines={2}>{item.job_title}</Text>
                    <View style={styles.jobIdRow}>
                        <Text style={styles.jobIdSubText}>{item.job_id || item.tm_job_id}</Text>
                        <TouchableOpacity 
                            style={styles.copyBtn}
                            onPress={() => {
                                const jobId = item.job_id || item.tm_job_id;
                                Clipboard.setString(jobId);
                                Alert.alert('Copied', `Job ID ${jobId} copied to clipboard`);
                            }}
                        >
                            <Ionicons name="copy" size={12} color="#3B82F6" />
                        </TouchableOpacity>
                        <Text style={styles.jobIdSubText}> • </Text>
                        <Text style={styles.transporterText}>{item.transporter_name || item.tm_user_id || item.user_id}</Text>
                    </View>
                </View>
            </TouchableOpacity>
            <View style={[
                styles.jobBadge,
                String(item.status || '').toUpperCase() === 'OPEN' && styles.statusOpen,
                String(item.status || '').toUpperCase() === 'CLOSED' && styles.statusClosed,
                String(item.status || '').toUpperCase() === 'EXPIRED' && styles.statusExpired
            ]}>
                <Text style={[
                    styles.jobBadgeText,
                    String(item.status || '').toUpperCase() === 'OPEN' && styles.statusTextOpen,
                    String(item.status || '').toUpperCase() === 'CLOSED' && styles.statusTextClosed,
                    String(item.status || '').toUpperCase() === 'EXPIRED' && styles.statusTextExpired
                ]}>{String(item.status || 'OPEN').toUpperCase()}</Text>
            </View>
        </View>

        <View style={styles.postedJobMainGrid}>
            <View style={styles.gridRow}>
                <View style={styles.gridItem}>
                    <View style={styles.gridLabelRow}>
                        <Ionicons name="location-outline" size={14} color="#64748B" />
                        <Text style={styles.gridLabel}>LOCATION</Text>
                    </View>
                    <Text style={styles.gridValue} numberOfLines={1}>{item.location || item.job_location || 'N/A'}</Text>
                </View>
                <View style={styles.gridItem}>
                    <View style={styles.gridLabelRow}>
                        <Ionicons name="card-outline" size={14} color="#64748B" />
                        <Text style={styles.gridLabel}>LICENSE</Text>
                    </View>
                    <Text style={styles.gridValue}>{item.license_type || item.Type_of_License || 'N/A'}</Text>
                </View>
            </View>

            <View style={styles.gridRow}>
                <View style={styles.gridItem}>
                    <View style={styles.gridLabelRow}>
                        <Ionicons name="cash-outline" size={14} color="#64748B" />
                        <Text style={styles.gridLabel}>SALARY</Text>
                    </View>
                    <Text style={styles.gridValue}>{item.salary_range || item.Salary_Range || 'N/A'}</Text>
                </View>
                <View style={styles.gridItem}>
                    <View style={styles.gridLabelRow}>
                        <Ionicons name="time-outline" size={14} color="#64748B" />
                        <Text style={styles.gridLabel}>EXP. REQUIRED</Text>
                    </View>
                    <Text style={styles.gridValue}>{item.experience_required || item.Required_Experience || 'N/A'}</Text>
                </View>
            </View>
        </View>

        <View style={styles.postedJobFeatures}>
            <View style={styles.featureItem}>
                <Ionicons name="home-outline" size={14} color="#059669" />
                <Text style={styles.featureText}>Stay: {item.benefits?.stay || item.rahane_ki_suvidha || 'N/A'}</Text>
            </View>
            <View style={styles.featureItem}>
                <Ionicons name="fast-food-outline" size={14} color="#059669" />
                <Text style={styles.featureText}>Food: {item.benefits?.food || item.food_allowance || 'N/A'}</Text>
            </View>
            <View style={styles.featureItem}>
                <Ionicons name="shield-checkmark-outline" size={14} color="#059669" />
                <Text style={styles.featureText}>ESI/PF: {item.benefits?.esi_pf || item.esi_pf || 'N/A'}</Text>
            </View>
        </View>

        <View style={styles.postedJobFooter}>
            <View style={styles.assigneeContainer}>
                <Text style={styles.footerLabel}>Assigned to:</Text>
                <Text style={styles.footerValue}>{item.assigned_to || 'N/A'}</Text>
            </View>
            <View style={styles.postedDateRow}>
                <Text style={styles.footerLabel}>Deadline:</Text>
                <Text style={[styles.footerValue, { color: '#EF4444' }]}>
                    {item.deadline || item.Application_Deadline
                        ? (() => {
                            try {
                                const date = new Date(item.deadline || item.Application_Deadline);
                                const day = String(date.getDate()).padStart(2, '0');
                                const month = date.toLocaleDateString('en-GB', { month: 'short' });
                                const year = date.getFullYear();
                                return `${day} ${month} ${year}`;
                            } catch (e) {
                                return item.deadline || item.Application_Deadline;
                            }
                        })()
                        : 'N/A'
                    }
                </Text>
            </View>
        </View>

        <View style={styles.postedJobActions}>
            <TouchableOpacity
                style={styles.manageBtn}
                onPress={() => navigation.navigate('JobApplicants', {
                    jobTitle: item.job_title,
                    jobId: item.job_id || item.tm_job_id,
                    jobData: item // Pass the complete job object
                })}
            >
                <Text style={styles.manageBtnText}>{applicantsLabel} ({item.applicants_count || 0})</Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.viewDetailsBtn}
                onPress={() => onCallPress(item)}
            >
                <Ionicons name="call-outline" size={20} color="#475569" />
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.viewDetailsBtn}
                onPress={() => navigation.navigate('JobDetails', { job: item })}
            >
                <Ionicons name="eye-outline" size={20} color="#475569" />
            </TouchableOpacity>
        </View>
    </View>
);

const styles = StyleSheet.create({
    postedJobCard: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 15,
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8
    },
    cardStandard: {
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E8F0',
    },
    cardPremium: {
        backgroundColor: '#F5F3FF',
        borderColor: '#8B5CF6',
    },
    cardSuper: {
        backgroundColor: '#FFFBEB',
        borderColor: '#F59E0B',
    },
    postedJobHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16
    },
    postedJobHero: {
        flexDirection: 'row',
        flex: 1,
        gap: 12
    },
    jobIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#EFF6FF',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
    },
    flashlightBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: '#F59E0B',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#FFFFFF'
    },
    postedJobTitleGroup: {
        flex: 1
    },
    postedJobTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 4
    },
    jobIdRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4
    },
    jobIdSubText: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500'
    },
    copyBtn: {
        padding: 4,
        marginLeft: 2
    },
    transporterText: {
        fontSize: 12,
        color: '#3B82F6',
        fontWeight: '600'
    },
    postedJobMainGrid: {
        gap: 12,
        marginBottom: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#F1F5F9'
    },
    gridRow: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    gridItem: {
        flex: 1
    },
    gridLabelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4
    },
    gridLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 0.5
    },
    gridValue: {
        fontSize: 12,
        fontWeight: '600',
        color: '#334155'
    },
    postedJobFeatures: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 16
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0FDF4',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        gap: 6,
        borderWidth: 1,
        borderColor: '#DCFCE7'
    },
    featureText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#166534'
    },
    postedJobFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
        backgroundColor: '#F8FAFC',
        padding: 12,
        borderRadius: 12
    },
    assigneeContainer: {
        flex: 1
    },
    postedDateRow: {
        alignItems: 'flex-end'
    },
    footerLabel: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '600',
        marginBottom: 2
    },
    footerValue: {
        fontSize: 13,
        fontWeight: '700',
        color: '#1E293B'
    },
    postedJobActions: {
        flexDirection: 'row',
        gap: 10
    },
    manageBtn: {
        flex: 1,
        backgroundColor: '#2563EB',
        height: 48,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    },
    manageBtnText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#FFFFFF'
    },
    viewDetailsBtn: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
        alignItems: 'center',
        justifyContent: 'center'
    },
    jobBadge: {
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#DBEAFE'
    },
    jobBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#2563EB',
        letterSpacing: 0.5
    },
    statusOpen: {
        backgroundColor: '#DCFCE7',
        borderColor: '#BBF7D0'
    },
    statusTextOpen: {
        color: '#16A34A'
    },
    statusClosed: {
        backgroundColor: '#FEE2E2',
        borderColor: '#FECACA'
    },
    statusTextClosed: {
        color: '#DC2626'
    },
    statusExpired: {
        backgroundColor: '#F1F5F9',
        borderColor: '#E2E8F0'
    },
    statusTextExpired: {
        color: '#525861ff'
    }
});
