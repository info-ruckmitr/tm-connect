import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    TextInput,
    StatusBar,
    Dimensions,
    Linking,
    Alert,
    Animated,
    ActivityIndicator,
    Image,
    Modal,
    Platform,
    ScrollView,
    Clipboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../../theme/colors';
import CallHistoryLogItem from '../../../components/CallHistoryLogItem';
import { matchmakingTelecallingApi, IVR_CONFIG } from '../../../services/api';
import { API_CONFIG } from '../../../services/api/config';
import { useAppSelector } from '../../../store';
import { savePendingFeedback } from '../../../utils/feedbackHelper';

const { width } = Dimensions.get('window');

/* ----------------------------- MOCK DATA ----------------------------- */
interface CallRecord {
    id: string;
    type: 'MANUAL_CALL' | 'IVR_CALL';
    status: 'Interested' | 'No Answer' | 'Callback Scheduled';
    dateTime: string;
    duration: string;
    assignedTo?: string;
    notes?: string;
    hasRecording?: boolean;
}

const CALL_HISTORY_DATA: CallRecord[] = [
    {
        id: '1',
        type: 'MANUAL_CALL',
        status: 'Interested',
        dateTime: '25 Oct, 02:30 PM',
        duration: 'Duration: 4m 20s',
        assignedTo: 'Assigned: Amit Sharma',
        notes: '"Driver is interested in the new fuel incentive program but wants to know about the payout cycle. Requested a follow-up next week."',
        hasRecording: true,
    },
    {
        id: '2',
        type: 'IVR_CALL',
        status: 'No Answer',
        dateTime: '24 Oct, 11:15 AM',
        duration: 'Duration: 0m 45s',
        assignedTo: 'System Generated',
        notes: 'No recording available',
        hasRecording: false,
    },
    {
        id: '3',
        type: 'MANUAL_CALL',
        status: 'Callback Scheduled',
        dateTime: '22 Oct, 09:00 AM',
        duration: 'Duration: 2m 10s',
        assignedTo: 'Assigned: Priya Verma',
        notes: '"Driver was driving. Requested to call back after 2 days at the same time."',
        hasRecording: true,
    },
];

const mockHistoryLog = [
    { id: 'H1', type: 'Outgoing', time: '10:30 AM', duration: '5:20', status: 'Completed', note: 'Discussed route' },
    { id: 'H2', type: 'Outgoing', time: '09:15 AM', duration: '0:00', status: 'Ring', note: 'No answer' },
    { id: 'H3', type: 'Incoming', time: 'Yesterday', duration: '12:45', status: 'Completed', note: 'Called for documents' },
];

/* ----------------------------- COMPONENTS ----------------------------- */
const DriverCard = ({ item, onHistoryPress, navigation, onIvrPress }: any) => (
    <View style={styles.leadCard}>
        <View style={styles.leadHeader}>
            <View style={styles.leadProfileRow}>
                <View style={styles.avatarPlaceholder}>
                    {item.images ? (
                        <Image
                            source={{ uri: `${API_CONFIG.IMAGE_BASE_URL}${item.images}` }}
                            style={styles.avatarImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <FontAwesome6 name="user" size={20} color="#94A3B8" iconStyle="solid" />
                    )}
                </View>
                <View style={styles.leadInfo}>
                    <Text style={styles.leadName}>{item.name}</Text>
                    <View style={styles.leadIdRow}>
                        <Text style={styles.leadId}>{item.tmid}</Text>
                        <FontAwesome6 name="copy" size={12} color="#94A3B8" iconStyle="solid" />
                    </View>
                </View>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <View style={[styles.statusBadge, {
                    backgroundColor: item.status === 'New' ? '#DCFCE7' :
                        item.status === 'Pending' ? '#FEF3C7' : '#FEE2E2'
                }]}>
                    <Text style={[styles.statusBadgeText, {
                        color: item.status === 'New' ? '#16A34A' :
                            item.status === 'Pending' ? '#D97706' : '#DC2626'
                    }]}>{item.status}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity
                        style={styles.ivrIconBtn}
                        onPress={() => onIvrPress && onIvrPress(item)}
                    >
                        <FontAwesome6 name="headset" size={12} color="#3B82F6" iconStyle="solid" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.ivrIconBtn, { borderColor: '#10B981' }]}
                        onPress={() => item.onManualPress && item.onManualPress(item)}
                    >
                        <FontAwesome6 name="phone" size={12} color="#10B981" iconStyle="solid" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>

        {/* Job Information - If Available */}
        {item.jobTitle && (
            <View style={styles.jobInfoSection}>
                <View style={styles.jobInfoSectionHeader}>
                    <FontAwesome6 name="briefcase" size={12} color="#10B981" iconStyle="solid" />
                    <Text style={styles.jobInfoSectionTitle}>Job Details</Text>
                </View>
                <Text style={styles.jobTitleInCard} numberOfLines={2}>{item.jobTitle}</Text>
                <Text style={styles.jobIdInCard}>Job ID: {item.jobId}</Text>
            </View>
        )}

        <View style={styles.leadStatsGrid}>
            <View style={styles.statGridItem}>
                <Text style={styles.gridLabel}>STATE</Text>
                <Text style={styles.gridValue}>{item.state}</Text>
            </View>
            <View style={styles.statGridItem}>
                <Text style={styles.gridLabel}>AGE</Text>
                <Text style={styles.gridValue}>{item.age}</Text>
            </View>
            <View style={styles.statGridItem}>
                <Text style={styles.gridLabel}>EXP</Text>
                <Text style={styles.gridValue}>{item.exp}</Text>
            </View>
            <View style={styles.statGridItem}>
                <Text style={styles.gridLabel}>INCOME</Text>
                <Text style={styles.gridValue}>{item.income}</Text>
            </View>
        </View>

        {/* Call Status Section */}
        {(item.call_status || item.feedback || item.lastCall) && (
            <View style={styles.callStatusSection}>
                <View style={styles.callStatusRow}>
                    <View style={styles.callStatusItem}>
                        <FontAwesome6 name="phone" size={10} color="#64748B" iconStyle="solid" />
                        <Text style={styles.callStatusItemLabel}>Call Status</Text>
                        <Text style={[styles.callStatusValue, {
                            color: item.call_status === 'connected' ? '#10B981' :
                                item.call_status === 'not_connected' ? '#EF4444' : '#F59E0B'
                        }]}>
                            {item.call_status?.replace('_', ' ') || 'N/A'}
                        </Text>
                    </View>
                    <View style={styles.callStatusItem}>
                        <FontAwesome6 name="clock" size={10} color="#64748B" iconStyle="solid" />
                        <Text style={styles.callStatusItemLabel}>Last Call</Text>
                        <Text style={styles.callStatusValue}>{item.lastCall || 'Never'}</Text>
                    </View>
                </View>
                {item.feedback && (
                    <View style={styles.feedbackRow}>
                        <FontAwesome6 name="comment" size={10} color="#10B981" iconStyle="solid" />
                        <Text style={styles.feedbackRowText} numberOfLines={2}>{item.feedback}</Text>
                    </View>
                )}
            </View>
        )}

        <View style={styles.leadMetaContainer}>
            <View style={styles.metaLeft}>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={10} color="#94A3B8" iconStyle="solid" />
                    <Text style={styles.metaText}>Registration: <Text style={styles.metaBold}>{item.registrationDate}</Text></Text>
                </View>
                {item.subscriptionDate && (
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={10} color="#10B981" iconStyle="solid" />
                        <Text style={styles.metaText}>Subscription: <Text style={styles.metaBold}>{item.subscriptionDate}</Text></Text>
                    </View>
                )}
            </View>
            <View style={styles.metaButtons}>
                <TouchableOpacity style={styles.metaBtn} onPress={() => onHistoryPress(item)}>
                    <Ionicons name="time" size={14} color="#64748B" />
                    <Text style={styles.metaBtnText}>History</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.metaBtn, styles.profileBtn]}
                    onPress={() => navigation.navigate('DriverProfile', { driverData: { id: item.user_id || item.id } })}
                >
                    <Ionicons name="eye" size={14} color="#3B82F6" />
                    <Text style={[styles.metaBtnText, { color: '#3B82F6' }]}>Profile</Text>
                </TouchableOpacity>
            </View>
        </View>
    </View>
);

const TransporterCard = ({ item, onHistoryPress, navigation, onIvrPress }: any) => (
    <View style={[styles.leadCard, { borderColor: '#DBEAFE' }]}>
        <View style={styles.leadHeader}>
            <View style={styles.leadProfileRow}>
                <View style={[styles.avatarPlaceholder, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' }]}>
                    {item.images ? (
                        <Image
                            source={{ uri: `${API_CONFIG.IMAGE_BASE_URL}${item.images}` }}
                            style={styles.avatarImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <FontAwesome6 name="truck-fast" size={20} color="#3B82F6" iconStyle="solid" />
                    )}
                </View>
                <View style={styles.leadInfo}>
                    <Text style={styles.leadName}>{item.name}</Text>
                    <View style={styles.leadIdRow}>
                        <Text style={styles.leadId}>{item.tmid}</Text>
                        <TouchableOpacity
                            onPress={() => {
                                // Copy to clipboard functionality
                            }}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <FontAwesome6 name="copy" size={12} color="#94A3B8" iconStyle="solid" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <View style={[styles.statusBadge, {
                    backgroundColor: item.status === 'Pending' ? '#FEF3C7' :
                        item.status === 'Confirmed' ? '#DCFCE7' : '#FEE2E2'
                }]}>
                    <Text style={[styles.statusBadgeText, {
                        color: item.status === 'Pending' ? '#D97706' :
                            item.status === 'Confirmed' ? '#16A34A' : '#DC2626'
                    }]}>{item.status}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TouchableOpacity
                        style={styles.ivrIconBtn}
                        onPress={() => onIvrPress && onIvrPress(item)}
                    >
                        <FontAwesome6 name="headset" size={12} color="#3B82F6" iconStyle="solid" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.ivrIconBtn, { borderColor: '#10B981' }]}
                        onPress={() => item.onManualPress && item.onManualPress(item)}
                    >
                        <FontAwesome6 name="phone" size={12} color="#10B981" iconStyle="solid" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>

        {/* Job Information - If Available */}
        {item.jobTitle && (
            <View style={styles.jobInfoSection}>
                <View style={styles.jobInfoSectionHeader}>
                    <FontAwesome6 name="briefcase" size={12} color="#3B82F6" iconStyle="solid" />
                    <Text style={styles.jobInfoSectionTitle}>Job Details</Text>
                </View>
                <Text style={styles.jobTitleInCard} numberOfLines={2}>{item.jobTitle}</Text>
                <Text style={styles.jobIdInCard}>Job ID: {item.jobId}</Text>
            </View>
        )}

        <View style={styles.leadStatsGrid}>
            <View style={styles.statGridItem}>
                <Text style={styles.gridLabel}>STATE</Text>
                <Text style={styles.gridValue}>{item.state}</Text>
            </View>
            <View style={styles.statGridItem}>
                <Text style={styles.gridLabel}>ESTB</Text>
                <Text style={styles.gridValue}>{item.estb || 'N/A'}</Text>
            </View>
            <View style={styles.statGridItem}>
                <Text style={styles.gridLabel}>FLEET</Text>
                <Text style={styles.gridValue}>{item.fleetSize || item.fleet || 'N/A'}</Text>
            </View>
            <View style={styles.statGridItem}>
                <Text style={styles.gridLabel}>SEGMENT</Text>
                <Text style={styles.gridValue} numberOfLines={1}>
                    {item.operational_segment ?
                        (typeof item.operational_segment === 'string' ?
                            JSON.parse(item.operational_segment)[0] :
                            item.operational_segment[0]) :
                        'N/A'}
                </Text>
            </View>
        </View>

        {/* Call Status Section */}
        {(item.call_status || item.feedback) && (
            <View style={styles.callStatusSection}>
                <View style={styles.callStatusRow}>
                    <View style={styles.callStatusItem}>
                        <FontAwesome6 name="phone" size={10} color="#64748B" iconStyle="solid" />
                        <Text style={styles.callStatusItemLabel}>Call Status</Text>
                        <Text style={[styles.callStatusValue, {
                            color: item.call_status === 'connected' ? '#10B981' :
                                item.call_status === 'not_connected' ? '#EF4444' : '#F59E0B'
                        }]}>
                            {item.call_status?.replace('_', ' ') || 'N/A'}
                        </Text>
                    </View>
                    <View style={styles.callStatusItem}>
                        <FontAwesome6 name="clock" size={10} color="#64748B" iconStyle="solid" />
                        <Text style={styles.callStatusItemLabel}>Last Call</Text>
                        <Text style={styles.callStatusValue}>{item.lastCallTime || 'Never'}</Text>
                    </View>
                </View>
                {item.feedback && (
                    <View style={styles.feedbackRow}>
                        <FontAwesome6 name="comment" size={10} color="#3B82F6" iconStyle="solid" />
                        <Text style={styles.feedbackRowText} numberOfLines={2}>{item.feedback}</Text>
                    </View>
                )}
            </View>
        )}

        <View style={styles.leadMetaContainer}>
            <View style={styles.metaLeft}>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={10} color="#94A3B8" iconStyle="solid" />
                    <Text style={styles.metaText}>Registration: <Text style={styles.metaBold}>{item.registrationDate}</Text></Text>
                </View>
                <View style={styles.metaRow}>
                    <FontAwesome6 style={styles.dot} name="circle" size={10} color="#10B981" iconStyle="solid" />
                    <Text style={styles.metaText}>Subscription: <Text style={styles.metaBold}>{item.subscriptionDate}</Text></Text>
                </View>
            </View>
            <View style={styles.metaButtons}>
                <TouchableOpacity style={styles.metaBtn} onPress={() => onHistoryPress(item)}>
                    <Ionicons name="time" size={14} color="#64748B" />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.metaBtn, styles.profileBtn]}
                    onPress={() => navigation.navigate('TransporterProfile', { transporterData: { id: item.user_id || item.id } })}
                >
                    <Ionicons name="eye" size={14} color="#3B82F6" />
                </TouchableOpacity>
            </View>
        </View>
    </View>
);

const ConCallCard = ({ item }: any) => (
    <View style={styles.conCallCard}>
        <View style={styles.conCallHeader}>
            <View style={[styles.conCallBadge, {
                backgroundColor: item.match_status === 'matched' ? '#DCFCE7' :
                    item.match_status === 'pending' ? '#FEF3C7' : '#FEE2E2'
            }]}>
                <Text style={[styles.conCallBadgeText, {
                    color: item.match_status === 'matched' ? '#16A34A' :
                        item.match_status === 'pending' ? '#D97706' : '#DC2626'
                }]}>{item.match_status || item.status}</Text>
            </View>
            <Text style={styles.conCallDate}>{item.created_at}</Text>
        </View>

        <View style={styles.conCallActors}>
            <View style={styles.actorItem}>
                <View style={[styles.actorAvatar, { borderColor: '#DBEAFE' }]}>
                    {item.transporter?.images ? (
                        <Image
                            source={{ uri: `${API_CONFIG.IMAGE_BASE_URL}${item.transporter.images}` }}
                            style={styles.actorAvatarImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <Ionicons name="business" size={18} color="#3B82F6" />
                    )}
                </View>
                <Text style={styles.actorName} numberOfLines={2}>{item.transporterName}</Text>
                <Text style={styles.actorLabel}>Transporter</Text>
                <Text style={styles.actorId}>{item.transporter?.unique_id}</Text>
            </View>
            <View style={styles.conConnector}>
                <View style={styles.connectorLine} />
                <View style={styles.connectorDot} />
                <View style={styles.connectorLine} />
            </View>
            <View style={styles.actorItem}>
                <View style={[styles.actorAvatar, { borderColor: '#BBF7D0' }]}>
                    {item.driver?.images ? (
                        <Image
                            source={{ uri: `${API_CONFIG.IMAGE_BASE_URL}${item.driver.images}` }}
                            style={styles.actorAvatarImage}
                            resizeMode="cover"
                        />
                    ) : (
                        <Ionicons name="person" size={18} color="#10B981" />
                    )}
                </View>
                <Text style={styles.actorName} numberOfLines={2}>{item.driverName}</Text>
                <Text style={styles.actorLabel}>Driver</Text>
                <Text style={styles.actorId}>{item.driver?.unique_id}</Text>
            </View>
        </View>

        {/* Driver Details */}
        {item.driver && (
            <View style={styles.conCallDetailsSection}>
                <Text style={styles.conCallSectionTitle}>Driver Details</Text>
                <View style={styles.conCallDetailsGrid}>
                    <View style={styles.conCallDetailItem}>
                        <Text style={styles.conCallDetailLabel}>State</Text>
                        <Text style={styles.conCallDetailValue}>{item.driver.state}</Text>
                    </View>
                    <View style={styles.conCallDetailItem}>
                        <Text style={styles.conCallDetailLabel}>Age</Text>
                        <Text style={styles.conCallDetailValue}>{item.driver.age}</Text>
                    </View>
                    <View style={styles.conCallDetailItem}>
                        <Text style={styles.conCallDetailLabel}>Experience</Text>
                        <Text style={styles.conCallDetailValue}>{item.driver.experience}</Text>
                    </View>
                    <View style={styles.conCallDetailItem}>
                        <Text style={styles.conCallDetailLabel}>Income</Text>
                        <Text style={styles.conCallDetailValue}>{item.driver.income}</Text>
                    </View>
                </View>
            </View>
        )}

        {/* Job Information */}
        <View style={styles.conCallJobInfo}>
            <View style={styles.jobInfoHeader}>
                <FontAwesome6 name="briefcase" size={14} color="#3B82F6" iconStyle="solid" />
                <Text style={styles.jobInfoHeaderText}>Job Details</Text>
            </View>
            <Text style={styles.jobTitleText} numberOfLines={2}>{item.jobName}</Text>
            <View style={styles.jobInfoRow}>
                <View style={styles.jobInfoItem}>
                    <Text style={styles.jobLabel}>JOB ID</Text>
                    <Text style={styles.jobValue}>{item.jobId}</Text>
                </View>
                <View style={styles.jobInfoItem}>
                    <Text style={styles.jobLabel}>DURATION</Text>
                    <Text style={styles.jobValue}>{item.call_duration ? `${item.call_duration} min` : 'N/A'}</Text>
                </View>
            </View>
        </View>

        {/* Call Status Information */}
        <View style={styles.conCallStatusSection}>
            <View style={styles.statusRow}>
                <View style={styles.statusItem}>
                    <FontAwesome6 name="phone" size={12} color="#64748B" iconStyle="solid" />
                    <Text style={styles.statusLabel}>Call Status</Text>
                    <Text style={[styles.statusValue, {
                        color: item.call_status === 'connected' ? '#10B981' :
                            item.call_status === 'not_connected' ? '#EF4444' : '#F59E0B'
                    }]}>{item.call_status?.replace('_', ' ') || 'N/A'}</Text>
                </View>
                <View style={styles.statusItem}>
                    <FontAwesome6 name="clock" size={12} color="#64748B" iconStyle="solid" />
                    <Text style={styles.statusLabel}>Last Call</Text>
                    <Text style={styles.statusValue}>{item.last_call || 'Never'}</Text>
                </View>
            </View>
            {item.feedback && (
                <View style={styles.feedbackContainer}>
                    <FontAwesome6 name="comment" size={12} color="#64748B" iconStyle="solid" />
                    <Text style={styles.feedbackText}>{item.feedback}</Text>
                </View>
            )}
            {item.call_remarks && (
                <View style={styles.remarksContainer}>
                    <Text style={styles.remarksLabel}>Remarks:</Text>
                    <Text style={styles.remarksText}>{item.call_remarks}</Text>
                </View>
            )}
        </View>

        {/* Action Buttons */}
        {/* <View style={styles.conCallActions}>
            <TouchableOpacity style={styles.conCallActionBtn}>
                <Ionicons name="call" size={16} color="#3B82F6" />
                <Text style={styles.conCallActionText}>Call Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.conCallActionBtn}>
                <Ionicons name="document-text" size={16} color="#10B981" />
                <Text style={styles.conCallActionText}>View Details</Text>
            </TouchableOpacity>
        </View> */}
    </View>
);

const SocialCallCard = ({ item, onHistoryPress, onIvrPress }: any) => {
    return (
        <View style={styles.leadCard}>
            <View style={styles.leadHeader}>
                <View style={styles.leadProfileRow}>
                    <View style={styles.avatarPlaceholder}>
                        <FontAwesome6 name="earth-americas" size={20} color="#3B82F6" iconStyle="solid" />
                    </View>
                    <View style={styles.leadInfo}>
                        <Text style={styles.leadName}>{item.name || 'Unknown'}</Text>
                        <View style={styles.leadIdRow}>
                            <Text style={styles.leadId}>{item.mobile}</Text>
                            <TouchableOpacity
                                onPress={() => {
                                    Clipboard.setString(item.mobile);
                                    Alert.alert('Success', 'Number copied to clipboard');
                                }}
                                style={{ marginRight: 8 }}
                            >
                                <FontAwesome6 name="copy" size={12} color="#94A3B8" iconStyle="solid" />
                            </TouchableOpacity>
                            <View style={[styles.sourceBadge, { backgroundColor: item.source === 'WhatsApp' ? '#DCFCE7' : '#EFF6FF' }]}>
                                <Text style={[styles.sourceBadgeText, { color: item.source === 'WhatsApp' ? '#16A34A' : '#3B82F6' }]}>{item.source}</Text>
                            </View>
                        </View>
                    </View>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                    <View style={[styles.statusBadge, { backgroundColor: '#FEF3C7' }]}>
                        <Text style={[styles.statusBadgeText, { color: '#D97706' }]}>{item.status}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity
                            style={styles.ivrIconBtn}
                            onPress={() => onIvrPress && onIvrPress(item)}
                        >
                            <FontAwesome6 name="headset" size={12} color="#3B82F6" iconStyle="solid" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.ivrIconBtn, { borderColor: '#10B981' }]}
                            onPress={() => item.onManualPress && item.onManualPress(item)}
                        >
                            <FontAwesome6 name="phone" size={12} color="#10B981" iconStyle="solid" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <View style={styles.callStatusSection}>
                <View style={styles.callStatusRow}>
                    <View style={styles.callStatusItem}>
                        <FontAwesome6 name="phone" size={10} color="#64748B" iconStyle="solid" />
                        <Text style={styles.callStatusItemLabel}>Call Status</Text>
                        <Text style={[styles.statusValue, {
                            color: item.call_status === 'connected' ? '#10B981' :
                                item.call_status === 'not_connected' ? '#EF4444' : '#F59E0B'
                        }]}>{item.call_status?.replace('_', ' ') || 'N/A'}</Text>
                    </View>
                    <View style={styles.callStatusItem}>
                        <FontAwesome6 name="clock" size={10} color="#64748B" iconStyle="solid" />
                        <Text style={styles.callStatusItemLabel}>Last Call</Text>
                        <Text style={styles.callStatusValue}>{item.last_call || 'Never'}</Text>
                    </View>
                </View>
                {item.call_feedback && (
                    <View style={styles.feedbackRow}>
                        <FontAwesome6 name="comment" size={10} color="#3B82F6" iconStyle="solid" />
                        <Text style={styles.feedbackRowText} numberOfLines={2}>{item.call_feedback}</Text>
                    </View>
                )}
                {item.call_remarks && (
                    <View style={styles.remarksRow}>
                        <Text style={styles.remarksLabel}>Remarks:</Text>
                        <Text style={styles.remarksText}>{item.call_remarks}</Text>
                    </View>
                )}
            </View>

            <View style={styles.leadMetaContainer}>
                <View style={styles.metaLeft}>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={10} color="#94A3B8" iconStyle="solid" />
                        <Text style={styles.metaText}>Call time: <Text style={styles.metaBold}>{item.created_at}</Text></Text>
                    </View>
                </View>
                <View style={styles.metaButtons}>
                    {item.call_recording?.url && (
                        <TouchableOpacity
                            style={styles.metaBtn}
                            onPress={() => Linking.openURL(item.call_recording.url)}
                        >
                            <Ionicons name="play" size={14} color="#3B82F6" />
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity style={styles.metaBtn} onPress={() => onHistoryPress(item)}>
                        <Ionicons name="time" size={14} color="#64748B" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const HistoryListItem = ({ item }: any) => (
    <CallHistoryLogItem
        type={item.type}
        time={item.time}
        duration={item.duration}
        status={item.status}
    />
);

/* ----------------------------- MAIN SCREEN ----------------------------- */

const CallHistory = ({ navigation }: any) => {
    const { user } = useAppSelector((state: any) => state.auth);
    const [activeTab, setActiveTab] = useState('Drivers');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedItemHistory, setSelectedItemHistory] = useState<any>(null);
    const [cardHeights, setCardHeights] = useState<{ [key: string]: number }>({});

    // Pending Feedback Modal State
    const [showPendingSheet, setShowPendingSheet] = useState(false);
    const [pendingFeedbackData, setPendingFeedbackData] = useState<any>(null);

    // API state
    const [drivers, setDrivers] = useState<any[]>([]);
    const [transporters, setTransporters] = useState<any[]>([]);
    const [socialCalls, setSocialCalls] = useState<any[]>([]);
    const [conCalls, setConCalls] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [nextCursor, setNextCursor] = useState<Record<string, number | null>>({
        Drivers: null,
        Transporters: null,
        SocialCalls: null,
        ConCalls: null,
    });
    const [hasMore, setHasMore] = useState<Record<string, boolean>>({
        Drivers: true,
        Transporters: true,
        SocialCalls: true,
        ConCalls: true,
    });

    // Blinking animation for fresh leads indicator
    const blinkAnim = useRef(new Animated.Value(1)).current;
    const [freshLeadsCount] = useState(3); // Mock count - replace with actual API data

    useEffect(() => {
        // Create blinking animation
        const blink = Animated.loop(
            Animated.sequence([
                Animated.timing(blinkAnim, {
                    toValue: 0.2,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(blinkAnim, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        );
        blink.start();

        return () => blink.stop();
    }, []);

    useEffect(() => {
        // Fetch data when tab changes
        fetchCallData();
    }, [activeTab]);

    const fetchCallData = async (cursor?: number) => {
        try {
            if (!cursor) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }

            const type = activeTab === 'Drivers' ? 'driver' :
                activeTab === 'Transporters' ? 'transporter' :
                    activeTab === 'SocialCalls' ? 'social_media' :
                        activeTab === 'AgreeSubscription' ? 'agree_for_subscription' : 'con_call';
            const response = await matchmakingTelecallingApi.callManagement.getCalls(type as any, cursor);

            console.log(`${activeTab} Response:`, JSON.stringify(response.data, null, 2));

            if (response.data?.status) {
                const newData = response.data.data.map((item: any) => {
                    if (type === 'con_call') {
                        return {
                            id: item.id,
                            call_type: item.call_type,
                            transporterName: item.transporter?.name || 'Unknown',
                            driverName: item.driver?.name || 'Unknown',
                            jobName: item.job_title || 'N/A',
                            jobId: item.job_id,
                            startTime: item.created_at,
                            duration: item.call_duration ? `${item.call_duration} min` : 'N/A',
                            status: item.status,
                            match_status: item.match_status,
                            date: item.created_at,
                            created_at: item.created_at,
                            driver: item.driver,
                            transporter: item.transporter,
                            last_call: item.last_call,
                            feedback: item.feedback,
                            call_status: item.call_status,
                            call_remarks: item.call_remarks,
                            call_recording: item.call_recording,
                            call_duration: item.call_duration,
                            subscription: item.subscription,
                        };
                    } else if (type === 'social_media') {
                        return {
                            ...item,
                            registrationDate: item.created_at, // for consistency if needed
                            role: 'social_media_lead',
                        };
                    } else {
                        return {
                            id: item.id,
                            user_id: item.user_id,
                            name: item.name,
                            tmid: item.unique_id,
                            status: item.status || 'New',
                            statusColor: '#DCFCE7',
                            statusTextColor: '#16A34A',
                            state: item.state,
                            age: item.age || item.dob,
                            exp: item.experience || item.year_of_establishment,
                            income: item.income,
                            estb: item.year_of_establishment,
                            fleetSize: item.fleet_size,
                            fleet: item.fleet_size,
                            type: item.operational_segment,
                            operational_segment: item.operational_segment,
                            avgKm: item.average_km,
                            lastCallTime: item.last_call || 'Never',
                            feedback: item.feedback || 'No feedback',
                            registrationDate: item.created_at,
                            subscriptionDate: item.subscription || 'N/A',
                            mobile: item.mobile,
                            images: item.images,
                            role: type === 'driver' ? 'driver' : 'transporter',
                            jobId: item.job_id,
                            jobTitle: item.job_title,
                            contactPerson: item.name,
                            call_status: item.call_status,
                            call_remarks: item.call_remarks,
                        };
                    }
                });

                if (cursor) {
                    // Append to existing data
                    if (activeTab === 'Drivers') {
                        setDrivers(prev => [...prev, ...newData]);
                    } else if (activeTab === 'Transporters') {
                        setTransporters(prev => [...prev, ...newData]);
                    } else if (activeTab === 'SocialCalls') {
                        setSocialCalls(prev => [...prev, ...newData]);
                    } else {
                        setConCalls(prev => [...prev, ...newData]);
                    }
                } else {
                    // Replace data (refresh)
                    if (activeTab === 'Drivers') {
                        setDrivers(newData);
                    } else if (activeTab === 'Transporters') {
                        setTransporters(newData);
                    } else if (activeTab === 'SocialCalls') {
                        setSocialCalls(newData);
                    } else {
                        setConCalls(newData);
                    }
                }

                // Robust pagination detection
                const pagination = response.data.pagination || response.data.data?.pagination || null;
                const newNextCursor = pagination?.next_cursor !== undefined ? pagination.next_cursor : null;
                const newHasMore = pagination?.has_more || false;

                setNextCursor(prev => ({
                    ...prev,
                    [activeTab]: newNextCursor
                }));
                setHasMore(prev => ({
                    ...prev,
                    [activeTab]: Boolean(newHasMore)
                }));
            }
        } catch (error) {
            console.error(`Error fetching ${activeTab}:`, error);
            Alert.alert('Error', `Failed to fetch ${activeTab.toLowerCase()}`);
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    };

    const handleRefresh = () => {
        setRefreshing(true);
        setNextCursor(prev => ({ ...prev, [activeTab]: null }));
        setHasMore(prev => ({ ...prev, [activeTab]: true }));
        fetchCallData();
    };

    const handleLoadMore = () => {
        const currentCursor = nextCursor[activeTab];
        if (!loadingMore && hasMore[activeTab] && currentCursor !== null && currentCursor !== undefined) {
            fetchCallData(Number(currentCursor));
        }
    };

    const handleHistoryClick = (item: any) => {
        console.log('=== History Click Debug ===');
        console.log('Item user_id:', item.user_id);
        console.log('Item id:', item.id);
        console.log('Item user_id type:', typeof item.user_id);
        console.log('Full Item:', JSON.stringify(item, null, 2));

        navigation.navigate('CallHistory', {
            customer: {
                id: item.user_id || item.id,
                name: item.name,
                tmid: item.tmid,
                role: item.role
            },
            module: 'matchmaking'
        });
    };

    const handleShowPendingFeedback = (data: any) => {
        console.log('handleShowPendingFeedback called with:', JSON.stringify(data, null, 2));

        if (data?.data?.pending_feedback || data?.pending_feedback || data?.data?.last_call_data || data?.success === false) {
            setPendingFeedbackData(data);
            setShowPendingSheet(true);
        } else {
            Alert.alert('Error', data.message || 'Unable to initiate call');
        }
    };

    const handleClosePendingSheet = () => {
        setShowPendingSheet(false);
        setPendingFeedbackData(null);
    };

    const handleIvrCall = async (item: any) => {
        try {
            const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);
            const phoneNumber = item.mobile || item.mobile_number;
            const process = item.role === 'driver' ? 'Driver Onboarding' : 'Transporter Onboarding';

            const reqBody = {
                user_id: String(item.user_id),
                user_name: item.name,
                user_mobile: phoneNumber,
                user_tm_id: item.tmid,
                assigned_to: String(user?.id || ''),
                assigned_name: user?.name,
                assigned_number: user?.mobile,
                did_number: didNumber,
                process: process,
                call_type: 'ivr'
            };

            console.log('[IVR Call History] Request Body:', JSON.stringify(reqBody, null, 2));
            const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);
            console.log('[IVR Call History] Response:', JSON.stringify(response.data, null, 2));

            if (response.data?.success === false || response.success === false) {
                handleShowPendingFeedback(response.data || response);
                return;
            }

            if (response.success || response.data?.success) {
                const callLogId = response.data?.call_log_id || response.data?.id;
                const phoneToCall = response.data?.phone;

                await savePendingFeedback({
                    leadData: {
                        id: item.user_id,
                        name: item.name,
                        mobile: phoneNumber,
                        role: item.role,
                        tmid: item.tmid,
                    },
                    callType: 'ivr',
                    timestamp: Date.now(),
                    callLogId: String(callLogId || ''),
                });

                if (phoneToCall) {
                    const dialerNumber = String(phoneToCall).replace(/[^\d+]/g, '');
                    Linking.openURL(`tel:${dialerNumber}`);
                }

                setTimeout(() => {
                    navigation.navigate('CallFeedback', {
                        leadData: {
                            id: item.user_id,
                            name: item.name,
                            mobile: phoneNumber,
                            role: item.role,
                            tmid: item.tmid,
                        },
                        callType: 'ivr',
                        callLogId: String(callLogId || ''),
                        returnRoute: 'MainTabs'
                    });
                }, 1500);
            }
        } catch (error: any) {
            console.error('Error initiating IVR call from history:', error);
            Alert.alert('Error', 'Failed to initiate IVR call. Please try again.');
        }
    };

    const handleManualCall = async (item: any) => {
        try {
            const phoneNumber = item.mobile || item.mobile_number;
            if (!phoneNumber) {
                Alert.alert('Error', 'Contact number not available');
                return;
            }

            const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);
            let process = 'Matchmaking - Manual';
            if (activeTab === 'Drivers') process = 'Driver Onboarding - Manual';
            if (activeTab === 'Transporters') process = 'Transporter Onboarding - Manual';
            if (activeTab === 'SocialCalls') process = 'Social Lead - Manual';

            const reqBody = {
                user_id: String(item.user_id),
                user_name: item.name || 'Unknown',
                user_mobile: phoneNumber,
                user_tm_id: item.tmid || '',
                assigned_to: String(user?.id || ''),
                assigned_name: user?.name,
                assigned_number: user?.mobile,
                did_number: didNumber,
                process: process,
                call_type: 'manual'
            };

            console.log('[Manual Call History] Request Body:', JSON.stringify(reqBody, null, 2));
            const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);
            console.log('[Manual Call History] Response:', JSON.stringify(response.data, null, 2));

            if (response.data?.success === false || response.success === false) {
                handleShowPendingFeedback(response.data || response);
                return;
            }

            if (response.success || response.data?.success) {
                const callLogId = response.data?.call_log_id || response.data?.id || response.data?.data?.id;

                await savePendingFeedback({
                    leadData: {
                        id: item.user_id,
                        name: item.name,
                        mobile: phoneNumber,
                        role: item.role,
                        tmid: item.tmid,
                    },
                    callType: 'manual',
                    timestamp: Date.now(),
                    callHistoryId: String(callLogId || ''),
                });

                Linking.openURL(`tel:${phoneNumber}`);

                setTimeout(() => {
                    navigation.navigate('CallFeedback', {
                        leadData: {
                            id: item.user_id,
                            name: item.name,
                            mobile: phoneNumber,
                            role: item.role,
                            tmid: item.tmid,
                        },
                        callType: 'manual',
                        callHistoryId: String(callLogId || ''),
                        returnRoute: 'CallHistoryTab'
                    });
                }, 1500);
            }
        } catch (error: any) {
            console.error('Error initiating manual call from history:', error);
            Alert.alert('Error', 'Failed to initiate manual call. Please try again.');
        }
    };


    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Interested':
                return '#3B82F6';
            case 'No Answer':
                return '#EF4444';
            case 'Callback Scheduled':
                return '#F59E0B';
            default:
                return '#64748B';
        }
    };

    const getCallTypeLabel = (type: string) => {
        return type === 'MANUAL_CALL' ? 'MANUAL CALL' : 'IVR CALL';
    };

    const renderCallRecord = (record: CallRecord, index: number, total: number) => {
        const statusColor = getStatusColor(record.status);
        const isManualCall = record.type === 'MANUAL_CALL';
        const isLastItem = index === total - 1;
        const cardHeight = cardHeights[record.id] || 0;

        return (
            <View key={record.id} style={styles.timelineItemWrapper}>
                {!isLastItem && (
                    <View
                        style={[
                            styles.timelineLine,
                            {
                                backgroundColor: statusColor,
                                height: cardHeight > 0 ? cardHeight : 60,
                            }
                        ]}
                    />
                )}

                <View style={styles.timelineRow}>
                    <View style={[styles.timelineIcon, { backgroundColor: statusColor }]}>
                        <FontAwesome6
                            name={isManualCall ? 'phone' : 'gear'}
                            iconStyle="solid"
                            size={16}
                            color="#FFF"
                        />
                    </View>

                    <View
                        style={styles.callLogCard}
                        onLayout={(event) => {
                            const { height } = event.nativeEvent.layout;
                            setCardHeights(prev => ({
                                ...prev,
                                [record.id]: height,
                            }));
                        }}
                    >
                        <View style={styles.cardLogHeader}>
                            <View style={styles.cardLogLeft}>
                                <Text style={styles.callTypeLabelDetail}>{getCallTypeLabel(record.type)}</Text>
                                <Text style={[styles.callStatusLabel, { color: statusColor }]}>
                                    {record.status}
                                </Text>
                            </View>

                            <View style={styles.cardLogRight}>
                                <Text style={styles.cardDateTime}>{record.dateTime}</Text>
                                <Text style={styles.cardDurationDetail}>{record.duration}</Text>
                            </View>
                        </View>

                        {record.notes && (
                            <View style={[styles.notesContainer, { borderLeftColor: statusColor }]}>
                                <Text style={styles.notesText}>{record.notes}</Text>
                            </View>
                        )}

                        <View style={styles.logActionRow}>
                            {record.hasRecording && (
                                <TouchableOpacity style={styles.recordingButton}>
                                    <FontAwesome6 name="play" iconStyle="solid" size={12} color="#2563EB" />
                                    <Text style={styles.recordingButtonText}>Play Recording</Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity>
                                <Text style={styles.detailsLinkText}>Details ›</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                {isManualCall && !isLastItem && (
                    <View style={styles.timelineBreak} />
                )}
            </View>
        );
    };

    const renderContent = () => {
        if (selectedItemHistory) {
            return (
                <View style={styles.historyDetailView}>
                    <View style={styles.customerHeaderInfo}>
                        <TouchableOpacity onPress={() => setSelectedItemHistory(null)}>
                            <Ionicons name="chevron-back" size={24} color="#0F172A" />
                        </TouchableOpacity>
                        <View style={styles.customerHeaderAvatar}>
                            <FontAwesome6 name="user" size={24} color="#94A33B8" iconStyle="solid" />
                        </View>
                        <View style={styles.customerHeaderDetails}>
                            <Text style={styles.customerHeaderName}>{selectedItemHistory.name}</Text>
                            <Text style={styles.customerHeaderTmid}>TMID: {selectedItemHistory.tmid}</Text>
                            <View style={styles.statusRowDetail}>
                                <View style={styles.statusDetailDot} />
                                <Text style={styles.customerHeaderRole}>DRIVER CARE MITR</Text>
                            </View>
                        </View>
                        <View style={styles.totalCallsContainer}>
                            <Text style={styles.totalCallsText}>Total: 8</Text>
                        </View>
                    </View>

                    <FlatList
                        data={CALL_HISTORY_DATA}
                        renderItem={({ item, index }) => renderCallRecord(item, index, CALL_HISTORY_DATA.length)}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.timelineListContent}
                        showsVerticalScrollIndicator={false}
                        ListFooterComponent={
                            <TouchableOpacity style={styles.loadMoreBtn}>
                                <Text style={styles.loadMoreBtnText}>Load Older Calls</Text>
                            </TouchableOpacity>
                        }
                    />
                </View>
            );
        }

        if (loading && !refreshing) {
            return (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Loading {activeTab.toLowerCase()}...</Text>
                </View>
            );
        }

        switch (activeTab) {
            case 'Drivers':
                const filteredDrivers = drivers.filter(d =>
                    (d.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (d.tmid || '').toLowerCase().includes(searchQuery.toLowerCase())
                );
                return (
                    <FlatList
                        data={filteredDrivers}
                        renderItem={({ item }) => (
                            <DriverCard
                                item={{ ...item, onManualPress: handleManualCall }}
                                onHistoryPress={handleHistoryClick}
                                navigation={navigation}
                                onIvrPress={handleIvrCall}
                            />
                        )}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        onEndReached={handleLoadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={
                            loadingMore ? (
                                <View style={styles.loadingMoreContainer}>
                                    <ActivityIndicator size="small" color={Colors.primary} />
                                </View>
                            ) : null
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <FontAwesome6 name="inbox" size={48} color="#CBD5E1" iconStyle="solid" />
                                <Text style={styles.emptyText}>No driver calls found</Text>
                            </View>
                        }
                    />
                );
            case 'Transporters':
                const filteredTransporters = transporters.filter(t =>
                    (t.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (t.tmid || '').toLowerCase().includes(searchQuery.toLowerCase())
                );
                return (
                    <FlatList
                        data={filteredTransporters}
                        renderItem={({ item }) => (
                            <TransporterCard
                                item={{ ...item, onManualPress: handleManualCall }}
                                onHistoryPress={handleHistoryClick}
                                navigation={navigation}
                                onIvrPress={handleIvrCall}
                            />
                        )}
                        keyExtractor={item => String(item.id)}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        onEndReached={handleLoadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={
                            loadingMore ? (
                                <View style={styles.loadingMoreContainer}>
                                    <ActivityIndicator size="small" color={Colors.primary} />
                                </View>
                            ) : null
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <FontAwesome6 name="inbox" size={48} color="#CBD5E1" iconStyle="solid" />
                                <Text style={styles.emptyText}>No transporter calls found</Text>
                            </View>
                        }
                    />
                );
            case 'SocialCalls':
                const filteredSocial = socialCalls.filter(s =>
                    (s.name || 'Unknown').toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (s.mobile || '').toLowerCase().includes(searchQuery.toLowerCase())
                );
                return (
                    <FlatList
                        data={filteredSocial}
                        renderItem={({ item }) => (
                            <SocialCallCard
                                item={{ ...item, onManualPress: handleManualCall }}
                                onHistoryPress={handleHistoryClick}
                                onIvrPress={handleIvrCall}
                            />
                        )}
                        keyExtractor={(item, index) => `${item.id}-${index}`}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        onEndReached={handleLoadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={
                            loadingMore ? (
                                <View style={styles.loadingMoreContainer}>
                                    <ActivityIndicator size="small" color={Colors.primary} />
                                </View>
                            ) : null
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <FontAwesome6 name="inbox" size={48} color="#CBD5E1" iconStyle="solid" />
                                <Text style={styles.emptyText}>No social calls found</Text>
                            </View>
                        }
                    />
                );
            case 'ConCalls':
                const filteredConCalls = conCalls.filter(c =>
                    (c.transporterName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (c.driverName || '').toLowerCase().includes(searchQuery.toLowerCase())
                );
                return (
                    <FlatList
                        data={filteredConCalls}
                        renderItem={({ item }) => <ConCallCard item={item} />}
                        keyExtractor={item => String(item.id)}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        onEndReached={handleLoadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={
                            loadingMore ? (
                                <View style={styles.loadingMoreContainer}>
                                    <ActivityIndicator size="small" color={Colors.primary} />
                                </View>
                            ) : null
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <FontAwesome6 name="inbox" size={48} color="#CBD5E1" iconStyle="solid" />
                                <Text style={styles.emptyText}>No conference calls found</Text>
                            </View>
                        }
                    />
                );
            default:
                return null;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.screenHeader}>
                <View style={styles.headerRow}>
                    <View style={styles.headerTextContainer}>
                        <Text style={styles.screenTitle}>Call History</Text>
                        <Text style={styles.screenSubtitle}>MATCHMAKING LOGS</Text>
                    </View>

                    {/* Fresh Leads Indicator */}
                    {freshLeadsCount > 0 && (
                        <TouchableOpacity
                            style={styles.freshLeadsContainer}
                            onPress={() => navigation.navigate('MatchmakingLeads')}
                        >
                            <Animated.View style={[styles.freshLeadsBadge, { opacity: blinkAnim }]}>
                                <FontAwesome6 name="circle" size={8} color="#10B981" iconStyle="solid" />
                            </Animated.View>
                            <View style={styles.freshLeadsTextContainer}>
                                <Text style={styles.freshLeadsLabel}>Fresh Leads</Text>
                                {/* <Text style={styles.freshLeadsCount}></Text> */}
                            </View>
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Tab Bar Container */}
            <View style={{ backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' }}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.tabsScrollContainer}
                >
                    <TouchableOpacity
                        style={[styles.topTab, activeTab === 'Drivers' && styles.topTabActive]}
                        onPress={() => { setActiveTab('Drivers'); setSelectedItemHistory(null); }}
                    >
                        <Text style={[styles.topTabText, activeTab === 'Drivers' && styles.topTabTextActive]}>Drivers Calls</Text>
                        {activeTab === 'Drivers' && <View style={styles.tabIndicator} />}
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.topTab, activeTab === 'Transporters' && styles.topTabActive]}
                        onPress={() => { setActiveTab('Transporters'); setSelectedItemHistory(null); }}
                    >
                        <Text style={[styles.topTabText, activeTab === 'Transporters' && styles.topTabTextActive]}>Transporters Call</Text>
                        {activeTab === 'Transporters' && <View style={styles.tabIndicator} />}
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.topTab, activeTab === 'SocialCalls' && styles.topTabActive]}
                        onPress={() => { setActiveTab('SocialCalls'); setSelectedItemHistory(null); }}
                    >
                        <Text style={[styles.topTabText, activeTab === 'SocialCalls' && styles.topTabTextActive]}>Social Call</Text>
                        {activeTab === 'SocialCalls' && <View style={styles.tabIndicator} />}
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.topTab, activeTab === 'ConCalls' && styles.topTabActive]}
                        onPress={() => { setActiveTab('ConCalls'); setSelectedItemHistory(null); }}
                    >
                        <Text style={[styles.topTabText, activeTab === 'ConCalls' && styles.topTabTextActive]}>Con Calls</Text>
                        {activeTab === 'ConCalls' && <View style={styles.tabIndicator} />}
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.topTab, activeTab === 'AgreeSubscription' && styles.topTabActive]}
                        onPress={() => { setActiveTab('AgreeSubscription'); setSelectedItemHistory(null); }}
                    >
                        <Text style={[styles.topTabText, activeTab === 'AgreeSubscription' && styles.topTabTextActive]}>Agree Subscription</Text>
                        {activeTab === 'AgreeSubscription' && <View style={styles.tabIndicator} />}
                    </TouchableOpacity>
                </ScrollView>
            </View>

            {/* Search Bar */}
            {!selectedItemHistory && (
                <View style={styles.searchContainer}>
                    <View style={styles.searchBar}>
                        <Ionicons name="search" size={20} color="#94A3B8" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search calls, names or IDs..."
                            placeholderTextColor="#94A3B8"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        {searchQuery !== '' && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Ionicons name="close-circle" size={18} color="#94A3B8" />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            )}

            <View style={{ flex: 1 }}>
                {renderContent()}
            </View>

            {/* Pending Feedback Modal */}
            <Modal
                visible={showPendingSheet}
                transparent={true}
                animationType="slide"
                onRequestClose={handleClosePendingSheet}
            >
                <TouchableOpacity
                    style={styles.pendingSheetOverlay}
                    activeOpacity={1}
                    onPress={handleClosePendingSheet}
                >
                    <View style={styles.pendingSheetContent} onStartShouldSetResponder={() => true}>
                        <View style={styles.handleBar} />

                        <View style={styles.pendingSheetHeader}>
                            <FontAwesome6 name="circle-exclamation" size={24} color="#F59E0B" iconStyle="solid" />
                            <Text style={styles.pendingSheetTitle}>Pending Feedback</Text>
                        </View>

                        <Text style={styles.pendingMessage}>
                            {pendingFeedbackData?.message || 'Please submit feedback for the previous call before initiating a new call.'}
                        </Text>

                        {(pendingFeedbackData?.data?.pending_feedback?.lead_data || pendingFeedbackData?.pending_feedback?.lead_data || pendingFeedbackData?.data?.user_data) && (
                            <View style={styles.userInfoCard}>
                                <Text style={styles.userInfoLabel}>User Details</Text>
                                <View style={styles.userInfoRow}>
                                    <Text style={styles.userInfoKey}>Name:</Text>
                                    <Text style={styles.userInfoValue}>
                                        {(pendingFeedbackData?.data?.pending_feedback?.lead_data || pendingFeedbackData?.pending_feedback?.lead_data || pendingFeedbackData?.data?.user_data)?.name}
                                    </Text>
                                </View>
                                <View style={styles.userInfoRow}>
                                    <Text style={styles.userInfoKey}>TMID:</Text>
                                    <Text style={styles.userInfoValue}>
                                        {(pendingFeedbackData?.data?.pending_feedback?.lead_data || pendingFeedbackData?.pending_feedback?.lead_data || pendingFeedbackData?.data?.user_data)?.tmid ||
                                            (pendingFeedbackData?.data?.pending_feedback?.lead_data || pendingFeedbackData?.pending_feedback?.lead_data || pendingFeedbackData?.data?.user_data)?.unique_id}
                                    </Text>
                                </View>
                                <View style={styles.userInfoRow}>
                                    <Text style={styles.userInfoKey}>Mobile:</Text>
                                    <Text style={styles.userInfoValue}>
                                        {(pendingFeedbackData?.data?.pending_feedback?.lead_data || pendingFeedbackData?.pending_feedback?.lead_data || pendingFeedbackData?.data?.user_data)?.mobile ||
                                            (pendingFeedbackData?.data?.pending_feedback?.lead_data || pendingFeedbackData?.pending_feedback?.lead_data || pendingFeedbackData?.data?.user_data)?.phone}
                                    </Text>
                                </View>
                            </View>
                        )}

                        <TouchableOpacity
                            style={styles.submitNowBtn}
                            onPress={() => {
                                handleClosePendingSheet();
                                const pendingData = pendingFeedbackData?.data?.pending_feedback || pendingFeedbackData?.pending_feedback;

                                if (pendingData) {
                                    navigation.navigate('CallFeedback', {
                                        leadData: pendingData.lead_data,
                                        callType: pendingData.call_type,
                                        callHistoryId: pendingData.call_history_id,
                                        returnRoute: 'MainTabs'
                                    });
                                } else if (pendingFeedbackData?.data?.user_data) {
                                    const userData = pendingFeedbackData.data.user_data;
                                    navigation.navigate('CallFeedback', {
                                        leadData: {
                                            id: userData.id,
                                            name: userData.name,
                                            mobile: userData.mobile,
                                            role: userData.role,
                                            tmid: userData.unique_id,
                                        },
                                        callType: 'manual',
                                        callHistoryId: pendingFeedbackData.data.pending_call_history_id,
                                        returnRoute: 'MainTabs'
                                    });
                                }
                            }}
                        >
                            <Ionicons name="chatbubble-ellipses" size={18} color="#FFFFFF" />
                            <Text style={styles.submitNowText}>Submit Feedback Now</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelPendingBtn}
                            onPress={handleClosePendingSheet}
                        >
                            <Text style={styles.cancelPendingText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    screenHeader: {
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 15,
        backgroundColor: '#FFFFFF',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTextContainer: {
        flex: 1,
    },
    screenTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0F172A',
    },
    screenSubtitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3B82F6',
        letterSpacing: 1,
    },
    freshLeadsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#BBF7D0',
    },
    freshLeadsBadge: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#F0FDF4',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    freshLeadsTextContainer: {
        alignItems: 'flex-start',
    },
    freshLeadsLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: '#16A34A',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    freshLeadsCount: {
        fontSize: 16,
        fontWeight: '800',
        color: '#16A34A',
        marginTop: -2,
    },
    topTabs: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
    },
    topTab: {
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 20, // Add explicit padding for scrollable tabs
        position: 'relative',
    },
    topTabActive: {},
    topTabText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
    },
    topTabTextActive: {
        color: '#3B82F6',
    },
    tabIndicator: {
        position: 'absolute',
        bottom: 0,
        height: 3,
        left: 20, // Align with padding
        right: 20, // Align with padding
        backgroundColor: '#3B82F6',
        borderRadius: 3,
    },
    tabsScrollContainer: {
        paddingHorizontal: 5,
    },
    searchContainer: {
        padding: 16,
        backgroundColor: '#FFFFFF',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    searchInput: {
        flex: 1,
        fontSize: 15,
        color: '#0F172A',
        marginLeft: 10,
        fontWeight: '500',
    },
    listContent: {
        padding: 16,
        paddingBottom: 100, // For floating tab bar
    },
    leadCard: {
        backgroundColor: '#FFFFFF',
        marginBottom: 16,
        borderRadius: 24,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 1,
    },
    leadHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    leadProfileRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        flex: 1,
    },
    avatarPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F1F5F9',
        borderWidth: 2,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    leadInfo: {
        flex: 1,
        paddingTop: 2,
    },
    leadName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 4,
    },
    leadIdRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    leadId: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        marginRight: 6,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
    },
    statusBadgeText: {
        fontSize: 11,
        fontWeight: '700',
    },
    leadStatsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#F1F5F9',
        marginBottom: 12,
    },
    statGridItem: {
        flex: 1,
    },
    gridLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '600',
    },
    gridValue: {
        fontSize: 12,
        fontWeight: '600',
        color: '#0F172A',
        marginTop: 4,
    },
    leadMetaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
    },
    metaLeft: {
        flex: 1,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    dot: {
        marginRight: 8,
    },
    metaText: {
        fontSize: 10,
        color: '#64748B',
    },
    metaBold: {
        fontWeight: '700',
        color: '#0F172A',
    },
    metaButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    metaBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        paddingHorizontal: 8,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        gap: 4,
    },
    profileBtn: {
        backgroundColor: '#EFF6FF',
        borderColor: '#DBEAFE',
    },
    metaBtnText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#64748B',
    },
    // Transporter Card Specific Styles
    jobInfoSection: {
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    jobInfoSectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    jobInfoSectionTitle: {
        fontSize: 11,
        fontWeight: '800',
        color: '#0F172A',
        textTransform: 'uppercase',
    },
    jobTitleInCard: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 6,
        lineHeight: 18,
    },
    jobIdInCard: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '600',
    },
    callStatusSection: {
        backgroundColor: '#FFFBEB',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#FEF3C7',
    },
    callStatusRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 8,
    },
    callStatusItem: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    callStatusItemLabel: {
        fontSize: 9,
        color: '#64748B',
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    callStatusValue: {
        fontSize: 12,
        fontWeight: '700',
        color: '#0F172A',
        textTransform: 'capitalize',
    },
    feedbackRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FFFFFF',
        padding: 8,
        borderRadius: 8,
        marginTop: 4,
    },
    feedbackRowText: {
        flex: 1,
        fontSize: 11,
        color: '#475569',
        fontWeight: '600',
    },
    // Con Call Styles
    conCallCard: {
        backgroundColor: '#FFFFFF',
        marginBottom: 16,
        borderRadius: 24,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    conCallHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    conCallBadge: {
        backgroundColor: '#DCFCE7',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    conCallBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#16A34A',
    },
    conCallDate: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    conCallActors: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 15,
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        paddingHorizontal: 12,
        marginBottom: 15,
    },
    actorItem: {
        flex: 1,
        alignItems: 'center',
    },
    actorAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
        borderWidth: 2,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    actorAvatarImage: {
        width: '100%',
        height: '100%',
    },
    actorName: {
        fontSize: 13,
        fontWeight: '700',
        color: '#0F172A',
        marginTop: 4,
        textAlign: 'center',
    },
    actorLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '600',
        marginTop: 2,
    },
    actorId: {
        fontSize: 9,
        color: '#94A3B8',
        fontWeight: '500',
        marginTop: 2,
    },
    conConnector: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 40,
        justifyContent: 'center',
    },
    connectorLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#E2E8F0',
    },
    connectorDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#3B82F6',
        marginHorizontal: 4,
    },
    conCallDetailsSection: {
        marginBottom: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    conCallSectionTitle: {
        fontSize: 12,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 8,
    },
    conCallDetailsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    conCallDetailItem: {
        flex: 1,
        minWidth: '45%',
        backgroundColor: '#F8FAFC',
        padding: 8,
        borderRadius: 8,
    },
    conCallDetailLabel: {
        fontSize: 9,
        color: '#94A3B8',
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    conCallDetailValue: {
        fontSize: 12,
        fontWeight: '700',
        color: '#0F172A',
        marginTop: 2,
    },
    conCallJobInfo: {
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    jobInfoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    jobInfoHeaderText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#0F172A',
        textTransform: 'uppercase',
    },
    jobTitleText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#1E293B',
        marginBottom: 8,
        lineHeight: 18,
    },
    jobInfoRow: {
        flexDirection: 'row',
        gap: 12,
    },
    jobInfoItem: {
        flex: 1,
    },
    jobLabel: {
        fontSize: 9,
        color: '#94A3B8',
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    jobValue: {
        fontSize: 11,
        fontWeight: '700',
        color: '#475569',
        marginTop: 4,
    },
    conCallStatusSection: {
        backgroundColor: '#FFFBEB',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#FEF3C7',
    },
    statusRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 8,
    },
    statusItem: {
        flex: 1,
        alignItems: 'center',
    },
    statusLabel: {
        fontSize: 9,
        color: '#64748B',
        fontWeight: '600',
        marginTop: 4,
        textTransform: 'uppercase',
    },
    statusValue: {
        fontSize: 12,
        fontWeight: '700',
        color: '#0F172A',
        marginTop: 2,
        textTransform: 'capitalize',
    },
    feedbackContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FFFFFF',
        padding: 8,
        borderRadius: 8,
        marginTop: 4,
    },
    feedbackText: {
        flex: 1,
        fontSize: 11,
        color: '#475569',
        fontWeight: '600',
    },
    remarksContainer: {
        marginTop: 8,
        padding: 8,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
    },
    remarksLabel: {
        fontSize: 9,
        color: '#64748B',
        fontWeight: '700',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    remarksText: {
        fontSize: 11,
        color: '#475569',
        fontWeight: '500',
        lineHeight: 16,
    },
    conCallActions: {
        flexDirection: 'row',
        gap: 10,
    },
    conCallActionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F8FAFC',
        paddingVertical: 10,
        borderRadius: 12,
        gap: 6,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    conCallActionText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#475569',
    },
    // History Detail View Designs (Matching Image 2)
    historyDetailView: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    headerDetail: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    headerTitleDetail: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
    },
    customerHeaderInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 15,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
    },
    customerHeaderAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#E0F2FE',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    customerHeaderDetails: {
        flex: 1,
    },
    customerHeaderName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 2,
    },
    customerHeaderTmid: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        marginBottom: 4,
    },
    statusRowDetail: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    statusDetailDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#10B981',
    },
    customerHeaderRole: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '600',
    },
    totalCallsContainer: {
        alignItems: 'flex-end',
    },
    totalCallsText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3B82F6',
    },
    timelineListContent: {
        paddingHorizontal: 15,
        paddingTop: 16,
        paddingBottom: 100,
    },
    timelineItemWrapper: {
        position: 'relative',
        marginBottom: 0,
    },
    timelineLine: {
        position: 'absolute',
        left: 14,
        top: 22,
        width: 2,
    },
    timelineRow: {
        flexDirection: 'row',
        marginBottom: 20,
        position: 'relative',
        zIndex: 1,
    },
    timelineIcon: {
        position: 'absolute',
        left: 0,
        top: 10,
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowRadius: 4,
        elevation: 3,
    },
    callLogCard: {
        marginLeft: 38,
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 18,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    cardLogHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
        gap: 16,
    },
    cardLogLeft: {
        flex: 1,
    },
    cardLogRight: {
        alignItems: 'flex-end',
        minWidth: 100,
    },
    callTypeLabelDetail: {
        fontSize: 11,
        fontWeight: '700',
        color: '#2563EB',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    callStatusLabel: {
        fontSize: 16,
        fontWeight: '700',
        marginTop: 0,
    },
    cardDateTime: {
        fontSize: 13,
        fontWeight: '600',
        color: '#0F172A',
        marginBottom: 4,
    },
    cardDurationDetail: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 0,
    },
    notesContainer: {
        backgroundColor: '#F1F5F9',
        borderLeftWidth: 4,
        padding: 12,
        borderRadius: 6,
        marginTop: 10,
    },
    notesText: {
        fontSize: 13,
        color: '#475569',
        lineHeight: 20,
        fontStyle: 'italic',
    },
    logActionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
    },
    recordingButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    recordingButtonText: {
        color: '#2563EB',
        fontWeight: '600',
    },
    detailsLinkText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#94A3B8',
    },
    timelineBreak: {
        height: 12,
    },
    loadMoreBtn: {
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#3B82F6',
        alignItems: 'center',
        marginTop: 16,
        marginBottom: 30,
    },
    loadMoreBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#3B82F6',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    loadingMoreContainer: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#64748B',
        marginTop: 16,
    },
    ivrIconBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#EFF6FF',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },

    // Pending Feedback Styles
    pendingSheetOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    pendingSheetContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    handleBar: {
        width: 40,
        height: 5,
        backgroundColor: '#E2E8F0',
        borderRadius: 3,
        alignSelf: 'center',
        marginBottom: 24,
    },
    pendingSheetHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    pendingSheetTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0F172A',
    },
    pendingMessage: {
        fontSize: 15,
        color: '#64748B',
        lineHeight: 22,
        marginBottom: 24,
    },
    userInfoCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    userInfoLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 0.5,
        marginBottom: 12,
        textTransform: 'uppercase',
    },
    userInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    userInfoKey: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
    },
    userInfoValue: {
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '700',
    },
    submitNowBtn: {
        backgroundColor: '#3B82F6',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 20,
        gap: 10,
        marginBottom: 12,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    submitNowText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
    cancelPendingBtn: {
        paddingVertical: 12,
        alignItems: 'center',
    },
    cancelPendingText: {
        color: '#94A3B8',
        fontSize: 14,
        fontWeight: '600',
    },
    // Social Card Specific Styles
    sourceBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        marginLeft: 8,
    },
    sourceBadgeText: {
        fontSize: 10,
        fontWeight: '700',
    },
    remarksRow: {
        marginTop: 8,
        paddingHorizontal: 8,
        paddingBottom: 4,
    },

});

export default CallHistory;
