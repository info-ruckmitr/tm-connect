import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    Image,
    Modal,
    ScrollView,
    Platform,
    Alert,
    Linking,
    Clipboard,
} from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '../../../theme/colors';
import { matchmakingTelecallingApi, API_CONFIG, IVR_CONFIG } from '../../../services/api';
import { savePendingFeedback } from '../../../utils/feedbackHelper';
import { useAppSelector } from '../../../store';

// Reusable Status Badge Color Helper
const getStatusBadgeColor = (status: string) => {
    const statusLower = status?.toLowerCase() || '';
    if (statusLower === 'accepted' || statusLower === 'completed' || statusLower === 'hired' || statusLower === 'selected') {
        return { bg: '#DCFCE7', text: '#16A34A' };
    }
    if (statusLower === 'pending' || statusLower === 'shortlisted' || statusLower === 'scheduled') {
        return { bg: '#FEF3C7', text: '#D97706' };
    }
    if (statusLower === 'reached' || statusLower === 'in progress' || statusLower === 'ongoing') {
        return { bg: '#DBEAFE', text: '#3B82F6' };
    }
    if (statusLower === 'rejected' || statusLower === 'failed' || statusLower === 'cancelled') {
        return { bg: '#FEE2E2', text: '#DC2626' };
    }
    return { bg: '#F1F5F9', text: '#64748B' };
};

const LeadCard = React.memo(({ item, navigation, user, onRefresh, onShowPendingFeedback }: { item: any, navigation: any, user: any, onRefresh?: () => void, onShowPendingFeedback?: (data: any) => void }) => {
    const [showPipelineModal, setShowPipelineModal] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
    const [statusLoading, setStatusLoading] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
    const [selectedDateForCustom, setSelectedDateForCustom] = useState(new Date());
    const [selectedTimeForCustom, setSelectedTimeForCustom] = useState('12:30 PM');
    const [interviewType, setInterviewType] = useState<'online' | 'physical'>('online');
    const [datePickerFor, setDatePickerFor] = useState<'start' | 'end'>('start');

    const imageUrl = item.images ? `${API_CONFIG.IMAGE_BASE_URL}${item.images}` : null;
    const screeningStatus = item.screening?.status?.toLowerCase() || '';

    const isPositiveStatus = (status: string | null | undefined) => {
        const s = status?.toLowerCase();
        return s === 'selected' || s === 'interview scheduled' || s === 'screening completed' || s === 'matched' || s === 'accepted' || s === 'screening done';
    };

    const isNegativeStatus = (status: string | null | undefined) => {
        const s = status?.toLowerCase();
        return s === 'not_selected' || s === 'rejected' || s === 'cancelled' || s === 'failed';
    };

    const currentMatchStatus = item.pipeline_status;
    const useGreenTheme = isPositiveStatus(currentMatchStatus) || screeningStatus === 'accepted' || screeningStatus === 'shortlisted';
    const useRedTheme = isNegativeStatus(currentMatchStatus) || screeningStatus === 'rejected';
    const useYellowTheme = item.screening && !useGreenTheme && !useRedTheme;
    const consentSent = item.interview?.location_id !== null && item.interview?.location_id !== undefined;

    const openDatePicker = (type: 'online' | 'physical', dateFor: 'start' | 'end' = 'start') => {
        setInterviewType(type);
        setDatePickerFor(dateFor);
        setSelectedDateForCustom(new Date());
        setSelectedTimeForCustom('12:30 PM');
        setShowCustomDatePicker(true);
    };

    const generateTimeSlots = () => {
        const times = [];
        for (let hour = 0; hour < 24; hour++) {
            for (let minute = 0; minute < 60; minute += 30) {
                const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
                const ampm = hour < 12 ? 'AM' : 'PM';
                const time12 = `${hour12.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} ${ampm}`;
                times.push({ time12, hour24: hour, minute24: minute });
            }
        }
        return times;
    };

    const formatDateForDisplay = (date: Date) => {
        const months = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];
        return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
    };

    const handleCustomDateTimeConfirm = async () => {
        const [time, ampm] = selectedTimeForCustom.split(' ');
        const [hours, minutes] = time.split(':');
        let hour24 = parseInt(hours);
        if (ampm === 'PM' && hour24 !== 12) hour24 += 12;
        else if (ampm === 'AM' && hour24 === 12) hour24 = 0;

        const combinedDateTime = new Date(selectedDateForCustom);
        combinedDateTime.setHours(hour24, parseInt(minutes), 0, 0);

        setShowCustomDatePicker(false);
        await updateInterviewTiming(combinedDateTime);
    };

    const updateInterviewTiming = async (dateTime: Date, physicalDateType?: 'start' | 'end' | 'both') => {
        try {
            const year = dateTime.getFullYear();
            const month = String(dateTime.getMonth() + 1).padStart(2, '0');
            const day = String(dateTime.getDate()).padStart(2, '0');
            const hours = String(dateTime.getHours()).padStart(2, '0');
            const minutes = String(dateTime.getMinutes()).padStart(2, '0');
            const seconds = String(dateTime.getSeconds()).padStart(2, '0');
            const formattedDateTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

            const updateParams: any = {
                user_id: parseInt(item.driver_id),
                transporter_id: 0, // Greenline specific might not need transporter id here or it's handled backend
                job_id: item.job_id,
            };

            if (interviewType === 'online') {
                updateParams.online_interview_timing = formattedDateTime;
            } else {
                if (datePickerFor === 'start') updateParams.physical_interview_start_date = formattedDateTime;
                else updateParams.physical_interview_end_date = formattedDateTime;
            }

            const response = await matchmakingTelecallingApi.interview.update(updateParams);
            if (response.success || response.data?.status) {
                Alert.alert('Success', 'Interview timing updated');
                onRefresh?.();
            } else {
                Alert.alert('Error', response.data?.message || 'Failed to update timing');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to update timing');
        }
    };

    const handleCall = async (type: 'manual' | 'ivr') => {
        if (!item.mobile) {
            Alert.alert('Error', 'Mobile number not available');
            return;
        }

        const reqBody: any = {
            user_id: String(item.driver_id),
            user_name: item.name,
            user_mobile: item.mobile,
            user_tm_id: item.unique_id,
            assigned_to: String(user?.id || 0),
            assigned_name: user?.name || '',
            assigned_number: user?.mobile || '',
            did_number: IVR_CONFIG.getDidNumber(user?.emp_for),
            process: `Greenline Applicant - ${type === 'manual' ? 'Manual' : 'IVR'}`,
            call_type: type,
            job_id: item.job_id,
        };

        try {
            const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);

            if (response.data?.success === false) {
                onShowPendingFeedback?.(response.data);
                return;
            }

            const callLogId = response.data?.call_log_id || response.data?.id || response.data?.data?.id;

            await savePendingFeedback({
                leadData: {
                    id: item.driver_id,
                    name: item.name,
                    mobile: item.mobile,
                    role: 'driver',
                    tmid: item.unique_id,
                    job_id: item.job_id,
                    job_title: item.job_title,
                },
                callType: type,
                timestamp: Date.now(),
                callLogId: callLogId ? String(callLogId) : '',
            });

            if (type === 'manual') {
                const dialerNumber = String(item.mobile).replace(/[^\d+]/g, '');
                Linking.openURL(`tel:${dialerNumber}`);
            } else if (response.data?.phone) {
                const dialerNumber = String(response.data.phone).replace(/[^\d+]/g, '');
                Linking.openURL(`tel:${dialerNumber}`);
            }

            // Standardize navigation with a delay to allow dialer to trigger properly
            setTimeout(() => {
                navigation.navigate('ApplicantFeedback', {
                    leadData: {
                        id: item.driver_id,
                        name: item.name,
                        mobile: item.mobile,
                        role: 'driver',
                        tmid: item.unique_id,
                        job_id: item.job_id,
                        job_title: item.job_title,
                    },
                    callType: type,
                    callLogId: callLogId ? String(callLogId) : undefined,
                    isJobMatching: true,
                    isIvrCall: type === 'ivr',
                });
            }, type === 'manual' ? 500 : 800);
        } catch (error) {
            Alert.alert('Error', 'Failed to initiate call');
        }
    };

    return (
        <View style={[
            styles.leadCard,
            useGreenTheme && styles.leadCardMatched,
            useRedTheme && styles.leadCardRejected,
            useYellowTheme && styles.leadCardScreening,
            consentSent && styles.leadCardConsentSent
        ]}>
            {consentSent && (
                <View style={styles.consentBadge}>
                    <FontAwesome6 name="crown" size={10} color="#FFFFFF" iconStyle="solid" />
                    <Text style={styles.consentBadgeText}>CONSENT SENT</Text>
                </View>
            )}
            <View style={styles.leadHeader}>
                <View style={styles.leadProfileRow}>
                    <View style={[styles.avatarPlaceholder, useGreenTheme && styles.avatarMatched]}>
                        {imageUrl ? (
                            <Image source={{ uri: imageUrl }} style={styles.avatarImage} />
                        ) : (
                            <FontAwesome6 name="user" size={20} color={useGreenTheme ? "#10B981" : "#94A3B8"} iconStyle="solid" />
                        )}
                    </View>
                    <View style={styles.leadInfo}>
                        <Text style={styles.leadName}>{item.name}</Text>
                        <TouchableOpacity onPress={() => {
                            Clipboard.setString(item.unique_id);
                            Alert.alert('Copied', 'TMID copied to clipboard');
                        }} style={styles.leadIdRow}>
                            <Text style={styles.leadId}>{item.unique_id}</Text>
                            <FontAwesome6 name="copy" size={12} color={Colors.primary} iconStyle="solid" />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={styles.headerRightSection}>
                    <TouchableOpacity style={styles.statusUpdateButton} onPress={() => setShowStatusModal(true)}>
                        <FontAwesome6 name="flag" size={14} color="#FFFFFF" iconStyle="solid" />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.jobTitleBox}>
                <Text style={styles.jobTitleLabel}>JOB TITLE</Text>
                <Text style={styles.jobTitleValue}>{item.job_title}</Text>
            </View>

            <View style={styles.leadStatsGrid}>
                <View style={styles.statGridItem}>
                    <Text style={styles.gridLabel}>STATE</Text>
                    <Text style={styles.gridValue}>{item.state || 'N/A'}</Text>
                </View>
                <View style={styles.statGridItem}>
                    <Text style={styles.gridLabel}>AGE</Text>
                    <Text style={styles.gridValue}>{item.age}</Text>
                </View>
                <View style={styles.statGridItem}>
                    <Text style={styles.gridLabel}>EXP</Text>
                    <Text style={styles.gridValue}>{item.experience}</Text>
                </View>
                <View style={styles.statGridItem}>
                    <Text style={styles.gridLabel}>INCOME</Text>
                    <Text style={styles.gridValue}>{item.income}</Text>
                </View>
            </View>

            <View style={styles.leadMetaContainer}>
                <View style={styles.metaLeft}>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={10} color="#3B82F6" iconStyle="solid" />
                        <Text style={styles.metaText}>Last Call: <Text style={styles.metaBold}>{item.last_call || 'Never'}</Text></Text>
                    </View>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={10} color={item.feedback ? '#10B981' : '#F59E0B'} iconStyle="solid" />
                        <Text style={styles.metaText}>Feedback: <Text style={styles.metaBold}>{item.feedback || 'No feedback'}</Text></Text>
                    </View>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={10} color={Colors.secondary} iconStyle="solid" />
                        <Text style={styles.metaText}>Applied: <Text style={styles.metaBold}>{item.applied_at}</Text></Text>
                    </View>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={10} color="#10B981" iconStyle="solid" />
                        <Text style={styles.metaText}>Subscription: <Text style={styles.metaBold}>{item.subscription || 'None'}</Text></Text>
                    </View>
                </View>
                <View style={styles.metaRight}>
                    <View style={styles.metaButtonsRow}>
                        <TouchableOpacity
                            style={[styles.metaBtn, styles.historyBtn]}
                            onPress={() => navigation.navigate('CallHistory', {
                                customer: { ...item, id: item.driver_id, tmid: item.unique_id, role: 'DRIVER' },
                                module: 'matchmaking'
                            })}
                        >
                            <Ionicons name="time" size={14} color="#64748B" />
                            <Text style={styles.historyBtnText}>History</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.metaBtn, styles.pipelineBtn]} onPress={() => setShowPipelineModal(true)}>
                            <Ionicons name="git-network" size={14} color="#10B981" />
                            <Text style={styles.pipelineBtnText}>Pipeline</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.metaButtonsRow}>
                        <TouchableOpacity style={[styles.metaBtn, styles.profileBtn]} onPress={() => navigation.navigate('DriverProfile', { driverData: { ...item, id: item.driver_id, tmId: item.unique_id } })}>
                            <Ionicons name="eye" size={14} color="#3B82F6" />
                            <Text style={styles.profileBtnText}>Profile</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.metaBtn, styles.screeningBtn]}
                            onPress={() => navigation.navigate('ScreeningResults', {
                                driverId: item.driver_id,
                                driverName: item.name,
                                driverTmId: item.unique_id
                            })}
                        >
                            <Ionicons name="clipboard" size={14} color="#8B5CF6" />
                            <Text style={styles.screeningBtnText}>Screen</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {item.pipeline_status && (
                <View style={styles.pipelineStatusContainer}>
                    <View style={styles.pipelineStatusHeader}>
                        <Ionicons name="git-network" size={12} color="#10B981" />
                        <Text style={styles.pipelineStatusLabel}>GREENLINE PIPELINE</Text>
                    </View>
                    <View style={styles.pipelineStatusBadge}>
                        <View style={[styles.pipelineStatusDot, { backgroundColor: getStatusBadgeColor(item.pipeline_status).text }]} />
                        <Text style={styles.pipelineStatusText}>{item.pipeline_status}</Text>
                    </View>
                    {item.screening && (
                        <View style={styles.pipelineSubBadge}>
                            <FontAwesome6 name="clipboard-check" size={10} color="#3B82F6" iconStyle="solid" />
                            <Text style={styles.pipelineSubText}>Screening: {item.screening.result}% - {item.screening.telecaller_status}</Text>
                        </View>
                    )}
                </View>
            )}

            <View style={styles.leadActions}>
                <TouchableOpacity style={styles.manualCallBtn} onPress={() => handleCall('manual')}>
                    <FontAwesome6 name="phone" size={16} color="#FFFFFF" iconStyle="solid" />
                    <Text style={styles.manualCallBtnText}>Manual</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.ivrCallBtn} onPress={() => handleCall('ivr')}>
                    <FontAwesome6 name="headset" size={16} color="#3B82F6" iconStyle="solid" />
                    <Text style={styles.ivrCallBtnText}>IVR</Text>
                </TouchableOpacity>
            </View>

            {/* Pipeline Modal */}
            <Modal visible={showPipelineModal} transparent animationType="slide" onRequestClose={() => setShowPipelineModal(false)}>
                <View style={styles.modalOverlay}>
                    <TouchableOpacity style={styles.modalOverlayTouchable} onPress={() => setShowPipelineModal(false)} />
                    <View style={styles.pipelineModalContent}>
                        <View style={styles.pipelineModalHeader}>
                            <View style={styles.pipelineModalHandle} />
                            <Text style={styles.pipelineModalTitle}>Greenline Pipeline</Text>
                            <Text style={styles.pipelineModalSubtitle}>{item.name}</Text>
                        </View>
                        <ScrollView contentContainerStyle={styles.pipelineModalScrollContent}>
                            {/* Step 1: Application */}
                            <View style={styles.pipelineStep}>
                                <View style={styles.pipelineStepLeft}>
                                    <View style={[styles.pipelineStepIcon, { backgroundColor: '#10B981' }]}>
                                        <FontAwesome6 name="check" size={14} color="#FFFFFF" iconStyle="solid" />
                                    </View>
                                    <View style={styles.pipelineStepLine} />
                                </View>
                                <View style={styles.pipelineStepRight}>
                                    <Text style={styles.pipelineStepTitle}>Application Submitted</Text>
                                    <Text style={styles.pipelineStepTime}>{item.applied_at}</Text>
                                </View>
                            </View>

                            {/* Step 2: Screening */}
                            <View style={styles.pipelineStep}>
                                <View style={styles.pipelineStepLeft}>
                                    <View style={[styles.pipelineStepIcon, { backgroundColor: item.screening ? '#10B981' : '#E2E8F0' }]}>
                                        <FontAwesome6 name={item.screening ? "check" : "clipboard-check"} size={14} color={item.screening ? "#FFFFFF" : "#94A3B8"} iconStyle="solid" />
                                    </View>
                                    <View style={styles.pipelineStepLine} />
                                </View>
                                <View style={styles.pipelineStepRight}>
                                    <Text style={styles.pipelineStepTitle}>Screening</Text>
                                    {item.screening ? (
                                        <View style={styles.pipelineStepDetails}>
                                            <Text style={styles.pipelineDetailText}>Score: {item.screening.result}%</Text>
                                            <Text style={styles.pipelineDetailText}>Status: {item.screening.status}</Text>
                                            <Text style={styles.pipelineStepTime}>{item.screening.screened_at}</Text>
                                        </View>
                                    ) : <Text style={styles.pipelineStepPending}>Pending</Text>}
                                </View>
                            </View>

                            {/* Step 3: Online Interview */}
                            <View style={styles.pipelineStep}>
                                <View style={styles.pipelineStepLeft}>
                                    <View style={[styles.pipelineStepIcon, { backgroundColor: item.interview?.online_interview_status ? '#10B981' : '#E2E8F0' }]}>
                                        <FontAwesome6 name={item.interview?.online_interview_status ? "check" : "video"} size={14} color={item.interview?.online_interview_status ? "#FFFFFF" : "#94A3B8"} iconStyle="solid" />
                                    </View>
                                    <View style={styles.pipelineStepLine} />
                                </View>
                                <View style={styles.pipelineStepRight}>
                                    <Text style={styles.pipelineStepTitle}>Online Interview</Text>
                                    {item.interview?.online_interview_timing ? (
                                        <View style={styles.pipelineStepDetails}>
                                            <Text style={styles.pipelineDetailText}>Scheduled: {item.interview.online_interview_timing}</Text>
                                            <TouchableOpacity style={styles.rescheduleBtn} onPress={() => openDatePicker('online')}>
                                                <Text style={styles.rescheduleBtnText}>Update Time</Text>
                                            </TouchableOpacity>
                                        </View>
                                    ) : <Text style={styles.pipelineStepPending}>Pending</Text>}
                                </View>
                            </View>
                        </ScrollView>
                        <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowPipelineModal(false)}>
                            <Text style={styles.modalCloseBtnText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Status Modal */}
            <Modal visible={showStatusModal} transparent animationType="fade" onRequestClose={() => setShowStatusModal(false)}>
                <View style={styles.statusModalOverlay}>
                    <View style={styles.statusModalContent}>
                        <Text style={styles.statusModalTitle}>Update Status</Text>
                        {['Pending', 'Selected', 'Not Selected', 'Rejected'].map(s => (
                            <TouchableOpacity key={s} style={[styles.statusOption, selectedStatus === s && styles.statusOptionSelected]} onPress={() => setSelectedStatus(s)}>
                                <Text style={styles.statusOptionText}>{s}</Text>
                            </TouchableOpacity>
                        ))}
                        <View style={styles.statusModalActions}>
                            <TouchableOpacity style={styles.statusCancelBtn} onPress={() => setShowStatusModal(false)}>
                                <Text style={styles.statusCancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.statusConfirmBtn} onPress={async () => {
                                if (!selectedStatus) return;
                                setStatusLoading(true);
                                try {
                                    const statusMap: any = { 'Pending': 'pending', 'Selected': 'selected', 'Not Selected': 'not_selected', 'Rejected': 'rejected' };
                                    const res = await matchmakingTelecallingApi.jobs.updateStatus({
                                        job_id: item.job_id,
                                        match_status: statusMap[selectedStatus],
                                        transporter_id: 0,
                                        transporter_tm_id: 'NA',
                                        driver_id: item.driver_id,
                                        driver_tm_id: item.unique_id,
                                        assigned_to: user.id,
                                        assigned_name: user.name
                                    });
                                    if (res.success) {
                                        Alert.alert('Success', 'Status updated');
                                        setShowStatusModal(false);
                                        onRefresh?.();
                                    }
                                } catch (e) { } finally { setStatusLoading(false); }
                            }}>
                                {statusLoading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.statusConfirmBtnText}>Confirm</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Date Time Pickers */}
            {showCustomDatePicker && (
                <Modal visible={showCustomDatePicker} transparent animationType="fade">
                    <View style={styles.datePickerOverlay}>
                        <View style={styles.datePickerContent}>
                            <Text style={styles.datePickerTitle}>Update Interview Time</Text>
                            <TouchableOpacity style={styles.dateInput} onPress={() => setShowDatePicker(true)}>
                                <Text>{formatDateForDisplay(selectedDateForCustom)}</Text>
                            </TouchableOpacity>
                            <ScrollView style={styles.timeList}>
                                {generateTimeSlots().map(t => (
                                    <TouchableOpacity key={t.time12} style={[styles.timeSlot, selectedTimeForCustom === t.time12 && styles.timeSlotSelected]} onPress={() => setSelectedTimeForCustom(t.time12)}>
                                        <Text>{t.time12}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                            <View style={styles.datePickerActions}>
                                <TouchableOpacity onPress={() => setShowCustomDatePicker(false)} style={styles.datePickerCancel}><Text>Cancel</Text></TouchableOpacity>
                                <TouchableOpacity onPress={handleCustomDateTimeConfirm} style={styles.datePickerConfirm}><Text style={{ color: '#FFF' }}>Confirm</Text></TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            )}

            {showDatePicker && (
                <DateTimePicker
                    value={selectedDateForCustom}
                    mode="date"
                    display="default"
                    onChange={(e, d) => {
                        setShowDatePicker(false);
                        if (d) setSelectedDateForCustom(d);
                    }}
                />
            )}
        </View>
    );
});

const GreenlineJobApplicants = ({ navigation }: any) => {
    const { user } = useAppSelector(state => state.auth);
    const [applicants, setApplicants] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [cursor, setCursor] = useState<string | undefined>(undefined);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [totalApplicants, setTotalApplicants] = useState<number>(0);

    const fetchApplicants = useCallback(async (isInitial = true) => {
        if (isInitial) setLoading(true);
        else setLoadingMore(true);

        try {
            const params: any = { limit: 10 };
            if (!isInitial && cursor) params.cursor = cursor;

            const response = await matchmakingTelecallingApi.jobs.getGreenlineApplicants(params);

            if (response.success && response.data) {
                const newApplicants = response.data.data || [];
                if (isInitial) setApplicants(newApplicants);
                else setApplicants(prev => [...prev, ...newApplicants]);

                if (response.data.total_applicants !== undefined) {
                    setTotalApplicants(response.data.total_applicants);
                }

                if (response.data.pagination) {
                    setCursor(response.data.pagination.next_cursor);
                    setHasMore(response.data.pagination.has_more);
                } else {
                    setHasMore(false);
                }
            }
        } catch (error) {
            console.error('Error fetching greenline applicants:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [cursor]);

    useEffect(() => {
        fetchApplicants(true);
    }, []);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchApplicants(true);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && cursor) {
            fetchApplicants(false);
        }
    };

    if (loading && !refreshing) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text style={styles.loadingText}>Fetching Greenline applicants...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={applicants}
                keyExtractor={(item) => item.application_id || item.driver_id + item.job_id}
                renderItem={({ item }) => (
                    <LeadCard
                        item={item}
                        navigation={navigation}
                        user={user}
                        onRefresh={handleRefresh}
                    />
                )}
                ListHeaderComponent={applicants.length > 0 ? (
                    <Text style={styles.resultsHeader}>ALL APPLICANTS ({totalApplicants})</Text>
                ) : null}
                contentContainerStyle={styles.listContent}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={loadingMore ? <ActivityIndicator size="small" color="#3B82F6" style={{ marginVertical: 20 }} /> : null}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="people-outline" size={60} color="#CBD5E1" />
                        <Text style={styles.emptyText}>No greenline applicants found</Text>
                    </View>
                }
            />
        </View>
    );
};

export default GreenlineJobApplicants;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    listContent: { paddingHorizontal: 16, paddingVertical: 16, paddingBottom: 100 },
    resultsHeader: { fontSize: 13, fontWeight: '800', color: '#64748B', marginBottom: 16, marginTop: 4 },
    leadCard: {
        backgroundColor: '#FFFFFF',
        marginBottom: 16,
        borderRadius: 24,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        elevation: 2,
    },
    leadCardMatched: { backgroundColor: '#F0FDF4', borderColor: '#10B981', borderWidth: 2 },
    leadCardRejected: { backgroundColor: '#FEE2E2', borderColor: '#EF4444', borderWidth: 2 },
    leadCardScreening: { backgroundColor: '#FEF3C7', borderColor: '#F59E0B', borderWidth: 2 },
    leadCardConsentSent: { backgroundColor: '#E0F2FE', borderColor: '#0EA5E9', borderWidth: 2 },
    leadHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
    leadProfileRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    avatarPlaceholder: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    avatarMatched: { backgroundColor: '#DCFCE7', borderColor: '#10B981', borderWidth: 1 },
    avatarImage: { width: '100%', height: '100%', borderRadius: 22 },
    consentBadge: {
        position: 'absolute',
        top: 0,
        left: 0,
        backgroundColor: '#0EA5E9',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderTopLeftRadius: 22,
        borderBottomRightRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        zIndex: 10,
    },
    consentBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: 0.5,
    },
    leadInfo: { flex: 1 },
    leadName: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
    leadIdRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
    leadId: { fontSize: 12, color: '#64748B', marginRight: 6 },
    headerRightSection: { flexDirection: 'row', alignItems: 'center' },
    statusUpdateButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F59E0B', justifyContent: 'center', alignItems: 'center' },
    jobTitleBox: { backgroundColor: '#F8FAFC', padding: 8, borderRadius: 8, marginBottom: 12, borderLeftWidth: 3, borderLeftColor: '#3B82F6' },
    jobTitleLabel: { fontSize: 10, fontWeight: '800', color: '#94A3B8', marginBottom: 2 },
    jobTitleValue: { fontSize: 13, fontWeight: '700', color: '#1E293B' },
    leadStatsGrid: { flexDirection: 'row', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', marginBottom: 12 },
    statGridItem: { flex: 1 },
    gridLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '800' },
    gridValue: { fontSize: 12, fontWeight: '700', color: '#0F172A', marginTop: 2 },
    leadMetaContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    metaLeft: { flex: 1 },
    metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
    dot: { marginRight: 8 },
    metaText: { fontSize: 11, color: '#64748B' },
    metaBold: { fontWeight: '700', color: '#0F172A' },
    metaRight: { gap: 8, alignItems: 'flex-end' },
    metaButtonsRow: { flexDirection: 'row', gap: 8 },
    metaBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, minWidth: 85 },
    profileBtn: { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' },
    pipelineBtn: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
    historyBtn: { backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' },
    screeningBtn: { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' },
    profileBtnText: { fontSize: 11, fontWeight: '700', color: '#3B82F6', marginLeft: 4 },
    pipelineBtnText: { fontSize: 11, fontWeight: '700', color: '#10B981', marginLeft: 4 },
    historyBtnText: { fontSize: 11, fontWeight: '700', color: '#64748B', marginLeft: 4 },
    screeningBtnText: { fontSize: 11, fontWeight: '700', color: '#8B5CF6', marginLeft: 4 },
    pipelineStatusContainer: { backgroundColor: '#F0FDF4', borderRadius: 12, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#BBF7D0' },
    pipelineStatusHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
    pipelineStatusLabel: { fontSize: 10, fontWeight: '800', color: '#10B981' },
    pipelineStatusBadge: { flexDirection: 'row', alignItems: 'center' },
    pipelineStatusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
    pipelineStatusText: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
    pipelineSubBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
    pipelineSubText: { fontSize: 11, color: '#475569' },
    leadActions: { flexDirection: 'row', gap: 12 },
    manualCallBtn: { flex: 1, height: 48, borderRadius: 24, backgroundColor: '#3B82F6', flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
    manualCallBtnText: { color: '#FFF', fontWeight: '700', marginLeft: 8 },
    ivrCallBtn: { flex: 1, height: 48, borderRadius: 24, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E2E8F0', flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
    ivrCallBtnText: { color: '#3B82F6', fontWeight: '700', marginLeft: 8 },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    loadingText: { marginTop: 12, color: '#64748B', fontWeight: '600' },
    emptyContainer: { flex: 1, alignItems: 'center', paddingVertical: 100 },
    emptyText: { marginTop: 16, color: '#94A3B8', fontWeight: '600', fontSize: 16 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalOverlayTouchable: { ...StyleSheet.absoluteFillObject },
    pipelineModalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 30, maxHeight: '80%' },
    pipelineModalHeader: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    pipelineModalHandle: { width: 40, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 12 },
    pipelineModalTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
    pipelineModalSubtitle: { fontSize: 14, color: '#64748B' },
    pipelineModalScrollContent: { padding: 20 },
    pipelineStep: { flexDirection: 'row' },
    pipelineStepLeft: { alignItems: 'center', marginRight: 16 },
    pipelineStepIcon: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', zIndex: 2 },
    pipelineStepLine: { width: 2, flex: 1, backgroundColor: '#E2E8F0' },
    pipelineStepRight: { flex: 1, paddingBottom: 24 },
    pipelineStepTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
    pipelineStepTime: { fontSize: 11, color: '#94A3B8', marginTop: 4 },
    pipelineStepPending: { fontSize: 12, color: '#94A3B8', fontStyle: 'italic' },
    pipelineStepDetails: { backgroundColor: '#F8FAFC', padding: 10, borderRadius: 8, marginTop: 8 },
    pipelineDetailText: { fontSize: 12, color: '#444', marginBottom: 2 },
    rescheduleBtn: { marginTop: 8, padding: 8, backgroundColor: '#EFF6FF', borderRadius: 6, alignSelf: 'flex-start' },
    rescheduleBtnText: { color: '#3B82F6', fontSize: 11, fontWeight: '700' },
    modalCloseBtn: { margin: 20, height: 48, backgroundColor: '#3B82F6', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    modalCloseBtnText: { color: '#FFF', fontWeight: '700' },
    statusModalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    statusModalContent: { backgroundColor: '#FFF', borderRadius: 20, padding: 20 },
    statusModalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 20, textAlign: 'center' },
    statusOption: { padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 10 },
    statusOptionSelected: { borderColor: '#3B82F6', backgroundColor: '#EFF6FF' },
    statusOptionText: { fontWeight: '600', color: '#475569' },
    statusModalActions: { flexDirection: 'row', gap: 12, marginTop: 10 },
    statusCancelBtn: { flex: 1, height: 48, justifyContent: 'center', alignItems: 'center' },
    statusCancelBtnText: { color: '#64748B', fontWeight: '700' },
    statusConfirmBtn: { flex: 1, height: 48, backgroundColor: '#3B82F6', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    statusConfirmBtnText: { color: '#FFF', fontWeight: '700' },
    datePickerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    datePickerContent: { backgroundColor: '#FFF', borderRadius: 20, padding: 20, maxHeight: '80%' },
    datePickerTitle: { fontSize: 16, fontWeight: '800', marginBottom: 15 },
    dateInput: { padding: 12, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, marginBottom: 15 },
    timeList: { maxHeight: 200, marginBottom: 15 },
    timeSlot: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    timeSlotSelected: { backgroundColor: '#EFF6FF' },
    datePickerActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 15 },
    datePickerCancel: { padding: 10 },
    datePickerConfirm: { padding: 10, backgroundColor: '#3B82F6', borderRadius: 6 },
});
