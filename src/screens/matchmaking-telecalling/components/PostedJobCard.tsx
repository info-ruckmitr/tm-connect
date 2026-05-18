import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Clipboard,
    Alert,
    Modal,
    Pressable,
    ActivityIndicator,
    FlatList,
} from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { matchmakingTelecallingApi } from '../../../services/api';

// ─── Telecaller Assignment Bottom Sheet ──────────────────────────────────────

interface Telecaller {
    id: number;
    name: string;
}

interface AssignBottomSheetProps {
    visible: boolean;
    onClose: () => void;
    currentAssignee: string;
    jobId: string;
}

const AssignBottomSheet = ({ visible, onClose, currentAssignee, jobId }: AssignBottomSheetProps) => {
    const [telecallers, setTelecallers] = useState<Telecaller[]>([]);
    const [loading, setLoading] = useState(false);
    const [isAssigning, setIsAssigning] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    const fetchTelecallers = useCallback(async () => {
        if (!visible) return;
        try {
            setLoading(true);
            // Uses matchmakingTelecallingApi → endpoint defined in config.ts
            // apiClient wraps the raw JSON body under .data
            // Raw body shape: { success: true, data: [ { id, name }, ... ] }
            const response = await matchmakingTelecallingApi.telecallers.getAll();
            const rawBody = (response as any)?.data;          // raw JSON body
            const list = Array.isArray(rawBody?.data)
                ? rawBody.data                                 // { success, data: [...] }
                : Array.isArray(rawBody)
                    ? rawBody                                  // data is the array itself
                    : [];
            setTelecallers(list);
        } catch (e) {
            Alert.alert('Error', 'Failed to load matchmaking experts.');
        } finally {
            setLoading(false);
        }
    }, [visible]);

    React.useEffect(() => {
        if (visible) {
            fetchTelecallers();
            setSelectedId(null);
        }
    }, [visible]);

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(w => w[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    };

    const avatarColors = ['#3B82F6', '#8B5CF6', '#059669', '#F59E0B', '#EF4444', '#06B6D4', '#EC4899'];

    const getColor = (id: number) => avatarColors[id % avatarColors.length];

    const renderItem = ({ item }: { item: Telecaller }) => {
        const isSelected = selectedId === item.id;
        const isCurrentAssignee = item.name === currentAssignee;
        return (
            <TouchableOpacity
                style={[bs.expertRow, isSelected && bs.expertRowSelected]}
                onPress={() => setSelectedId(isSelected ? null : item.id)}
                activeOpacity={0.75}
            >
                <View style={[bs.avatar, { backgroundColor: getColor(item.id) }]}>
                    <Text style={bs.avatarText}>{getInitials(item.name)}</Text>
                </View>
                <View style={bs.expertInfo}>
                    <Text style={bs.expertName}>{item.name}</Text>
                    {isCurrentAssignee && (
                        <View style={bs.currentBadge}>
                            <Text style={bs.currentBadgeText}>Currently Assigned</Text>
                        </View>
                    )}
                </View>
                <View style={[bs.radioOuter, isSelected && bs.radioOuterSelected]}>
                    {isSelected && <View style={bs.radioInner} />}
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <Pressable style={bs.overlay} onPress={onClose}>
                <View style={bs.sheet} onStartShouldSetResponder={() => true}>
                    {/* Drag Handle */}
                    <View style={bs.handle} />

                    {/* Header */}
                    <View style={bs.header}>
                        <View style={bs.headerLeft}>
                            <View style={bs.headerIconBox}>
                                <Ionicons name="people" size={20} color="#3B82F6" />
                            </View>
                            <View>
                                <Text style={bs.headerTitle}>Assign Expert</Text>
                                <Text style={bs.headerSub}>Select a matchmaking expert</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={bs.closeBtn} onPress={onClose}>
                            <Ionicons name="close" size={20} color="#64748B" />
                        </TouchableOpacity>
                    </View>

                    {/* Content */}
                    {loading ? (
                        <View style={bs.loaderContainer}>
                            <ActivityIndicator size="large" color="#3B82F6" />
                            <Text style={bs.loaderText}>Loading experts…</Text>
                        </View>
                    ) : telecallers.length === 0 ? (
                        <View style={bs.emptyContainer}>
                            <Ionicons name="people-outline" size={48} color="#CBD5E1" />
                            <Text style={bs.emptyText}>No experts available</Text>
                        </View>
                    ) : (
                        <FlatList
                            data={telecallers}
                            keyExtractor={item => String(item.id)}
                            renderItem={renderItem}
                            contentContainerStyle={bs.listContent}
                            showsVerticalScrollIndicator={false}
                            ItemSeparatorComponent={() => <View style={bs.separator} />}
                        />
                    )}

                    {/* Footer */}
                    <View style={bs.footer}>
                        <TouchableOpacity style={bs.cancelBtn} onPress={onClose}>
                            <Text style={bs.cancelBtnText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[bs.assignBtn, (!selectedId || isAssigning) && bs.assignBtnDisabled]}
                            disabled={!selectedId || isAssigning}
                            onPress={() => {
                                const selected = telecallers.find(t => t.id === selectedId);
                                if (!selected) return;
                                Alert.alert(
                                    'Confirm Assignment',
                                    `Assign "${selected.name}" to this job?`,
                                    [
                                        { text: 'Cancel', style: 'cancel' },
                                        {
                                            text: 'Assign',
                                            style: 'default',
                                            onPress: async () => {
                                                try {
                                                    setIsAssigning(true);
                                                    const response = await matchmakingTelecallingApi.telecallers.assignJob({
                                                        job_id: jobId,
                                                        assigned_to: selected.id,
                                                    });
                                                    const body = (response as any)?.data;
                                                    const isSuccess = body?.success ?? response?.success ?? false;
                                                    const message = body?.message || response?.message || '';
                                                    if (isSuccess) {
                                                        Alert.alert('✅ Assigned', message || `"${selected.name}" assigned successfully.`);
                                                        onClose();
                                                    } else {
                                                        const errMsg = body?.error || body?.message || message || 'Failed to assign job.';
                                                        Alert.alert('Assignment Failed', errMsg);
                                                    }
                                                } catch (e: any) {
                                                    Alert.alert('Error', e?.message || 'Something went wrong. Please try again.');
                                                } finally {
                                                    setIsAssigning(false);
                                                }
                                            },
                                        },
                                    ]
                                );
                            }}
                        >
                            {isAssigning ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                                <>
                                    <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                                    <Text style={bs.assignBtnText}>Assign Expert</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Pressable>
        </Modal>
    );
};

// ─── PostedJobCard ────────────────────────────────────────────────────────────

export const PostedJobCard = ({
    item,
    navigation,
    onCallPress,
    applicantsLabel = 'Applicants',
    showCallIcon = true,
    showViewIcon = true
}: {
    item: any;
    navigation: any;
    onCallPress: (item: any) => void;
    applicantsLabel?: string;
    showCallIcon?: boolean;
    showViewIcon?: boolean;
}) => {
    const [assignSheetVisible, setAssignSheetVisible] = useState(false);

    return (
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

            {/* Called and Pending Call - Classic Style */}
            <View style={styles.callStatusRow}>
                <View style={styles.callStatusItem}>
                    <Text style={styles.callStatusLabel}>Called: </Text>
                    <Text style={styles.callStatusValue}>{item.called || 0}</Text>
                </View>
                <Text style={styles.callStatusSeparator}>|</Text>
                <View style={styles.callStatusItem}>
                    <Text style={styles.callStatusLabel}>Pending Call: </Text>
                    <Text style={styles.callStatusValue}>{item.pending_call || 0}</Text>
                </View>
            </View>

            <View style={styles.postedJobFooter}>
                {/* Tappable Assigned To */}
                <TouchableOpacity
                    style={styles.assigneeContainer}
                    onPress={() => setAssignSheetVisible(true)}
                    activeOpacity={0.7}
                >
                    <Text style={styles.footerLabel}>Assigned to:</Text>
                    <View style={styles.assigneeValueRow}>
                        <Text style={[styles.footerValue, styles.assigneeValueText]} numberOfLines={1}>
                            {item.assigned_to || 'N/A'}
                        </Text>
                        <View style={styles.assigneeChevron}>
                            <Ionicons name="chevron-down" size={12} color="#3B82F6" />
                        </View>
                    </View>
                </TouchableOpacity>

                <View style={styles.postedDateRow}>
                    <Text style={styles.footerLabel}>Deadline:</Text>
                    <Text style={[styles.footerValue, { color: '#EF4444' }]}>
                        {item.deadline || item.Application_Deadline
                            ? (() => {
                                try {
                                    const rawDate = item.deadline || item.Application_Deadline;
                                    if (!rawDate) return 'N/A';
                                    if (typeof rawDate === 'string' && /^\d{1,2}\s+[A-Za-z]{3}\s+\d{4}$/.test(rawDate.trim())) {
                                        return rawDate.trim();
                                    }
                                    const date = new Date(rawDate);
                                    if (isNaN(date.getTime())) return rawDate;
                                    const day = String(date.getDate()).padStart(2, '0');
                                    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                                    const month = monthNames[date.getMonth()];
                                    const year = date.getFullYear();
                                    return `${day} ${month} ${year}`;
                                } catch (e) {
                                    return item.deadline || item.Application_Deadline || 'N/A';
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
                        jobData: item
                    })}
                >
                    <Text style={styles.manageBtnText}>{applicantsLabel} ({item.applicants_count || 0})</Text>
                </TouchableOpacity>
                {showCallIcon && (
                    <TouchableOpacity
                        style={styles.viewDetailsBtn}
                        onPress={() => onCallPress(item)}
                    >
                        <Ionicons name="call-outline" size={20} color="#475569" />
                    </TouchableOpacity>
                )}
                {showViewIcon && (
                    <TouchableOpacity
                        style={styles.viewDetailsBtn}
                        onPress={() => navigation.navigate('JobDetails', { job: item })}
                    >
                        <Ionicons name="eye-outline" size={20} color="#475569" />
                    </TouchableOpacity>
                )}
            </View>

            {/* Assign Expert Bottom Sheet */}
            <AssignBottomSheet
                visible={assignSheetVisible}
                onClose={() => setAssignSheetVisible(false)}
                currentAssignee={item.assigned_to || ''}
                jobId={item.id || ''}
            />
        </View>
    );
};

// ─── Bottom Sheet Styles ──────────────────────────────────────────────────────

const bs = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    sheet: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        maxHeight: '75%',
        paddingTop: 12,
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#CBD5E1',
        alignSelf: 'center',
        marginBottom: 16,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    headerIconBox: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0F172A',
    },
    headerSub: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        marginTop: 2,
    },
    closeBtn: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loaderContainer: {
        paddingVertical: 48,
        alignItems: 'center',
        gap: 12,
    },
    loaderText: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
    },
    emptyContainer: {
        paddingVertical: 48,
        alignItems: 'center',
        gap: 12,
    },
    emptyText: {
        fontSize: 14,
        color: '#94A3B8',
        fontWeight: '500',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 4,
    },
    separator: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginHorizontal: 4,
    },
    expertRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderRadius: 14,
        gap: 14,
    },
    expertRowSelected: {
        backgroundColor: '#EFF6FF',
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 14,
        fontWeight: '800',
        color: '#FFFFFF',
    },
    expertInfo: {
        flex: 1,
        gap: 4,
    },
    expertName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0F172A',
    },
    currentBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#BBF7D0',
    },
    currentBadgeText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#16A34A',
    },
    radioOuter: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: '#CBD5E1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioOuterSelected: {
        borderColor: '#3B82F6',
    },
    radioInner: {
        width: 11,
        height: 11,
        borderRadius: 6,
        backgroundColor: '#3B82F6',
    },
    footer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 16,
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        backgroundColor: '#FFFFFF',
    },
    cancelBtn: {
        flex: 1,
        height: 52,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
    },
    cancelBtnText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#64748B',
    },
    assignBtn: {
        flex: 2,
        height: 52,
        borderRadius: 14,
        backgroundColor: '#2563EB',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    assignBtnDisabled: {
        backgroundColor: '#93C5FD',
        shadowOpacity: 0,
        elevation: 0,
    },
    assignBtnText: {
        fontSize: 15,
        fontWeight: '800',
        color: '#FFFFFF',
    },
});

// ─── Card Styles ──────────────────────────────────────────────────────────────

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
    callStatusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        marginBottom: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#E2E8F0'
    },
    callStatusItem: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    callStatusLabel: {
        fontSize: 13,
        fontWeight: '500',
        color: '#64748B'
    },
    callStatusValue: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A'
    },
    callStatusSeparator: {
        fontSize: 16,
        fontWeight: '300',
        color: '#CBD5E1',
        marginHorizontal: 16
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
    assigneeValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
    },
    assigneeValueText: {
        color: '#2563EB',
        flex: 1,
    },
    assigneeChevron: {
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#DBEAFE',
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
