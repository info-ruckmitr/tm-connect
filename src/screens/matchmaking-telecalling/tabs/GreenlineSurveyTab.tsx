import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Image, Clipboard, Alert, Linking
} from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useSelector } from 'react-redux';
import { matchmakingTelecallingApi, IVR_CONFIG } from '../../../services/api';
import { Colors } from '../../../theme/colors';

const GreenlineSurveyTab = ({ navigation, onShowPendingFeedback }: any) => {
    const [surveyUsers, setSurveyUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [surveyCursor, setSurveyCursor] = useState<number | undefined>(undefined);
    const [surveyHasMore, setSurveyHasMore] = useState(false);
    const hasLoadedRef = useRef(false);

    const { user: currentUser } = useSelector((state: any) => state.auth);

    const fetchSurveyUsers = useCallback(async (isInitial = true) => {
        try {
            if (isInitial) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }

            const params: any = {
                limit: 10
            };

            if (!isInitial && surveyCursor) {
                params.cursor = surveyCursor;
            }

            const response = await matchmakingTelecallingApi.surveys.getGreenline(params);

            if (response.success && response.data) {
                const usersData = response.data.data || [];
                const paginationData = response.data.pagination || null;

                if (isInitial) {
                    setSurveyUsers(usersData);
                } else {
                    setSurveyUsers(prev => [...prev, ...usersData]);
                }

                if (paginationData) {
                    setSurveyCursor(paginationData.next_cursor);
                    setSurveyHasMore(paginationData.has_more);
                } else {
                    setSurveyHasMore(false);
                }
            }
        } catch (error) {
            console.error('Error fetching survey users:', error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [surveyCursor]);

    useEffect(() => {
        if (!hasLoadedRef.current) {
            fetchSurveyUsers(true);
            hasLoadedRef.current = true;
        }
    }, []);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchSurveyUsers(true);
        setRefreshing(false);
    }, [fetchSurveyUsers]);

    const handleLoadMore = () => {
        if (!loadingMore && surveyHasMore && surveyCursor) {
            fetchSurveyUsers(false);
        }
    };

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color="#10B981" />
            </View>
        );
    };

    const SurveyUserCard = React.memo(({ item }: { item: any }) => {
        const statusColor = item.status === 'Connected' || item.status === 'Interested' ? '#D1FAE5' : '#FEE2E2';
        const statusTextColor = item.status === 'Connected' || item.status === 'Interested' ? '#065F46' : '#991B1B';

        const handleCall = async (type: 'manual' | 'ivr') => {
            const phoneNumber = item.mobile;
            if (phoneNumber) {
                try {
                    const didNumber = IVR_CONFIG.getDidNumber(currentUser?.emp_for);
                    const process = `Survey Followup | ${item.survey_title}`;

                    const response = await matchmakingTelecallingApi.jobMatching.initiateIvrCall({
                        user_id: String(item.id),
                        user_name: item.name,
                        user_mobile: phoneNumber,
                        user_tm_id: item.unique_id,
                        assigned_to: String(currentUser?.id || ''),
                        assigned_name: currentUser?.name,
                        assigned_number: currentUser?.mobile,
                        did_number: didNumber,
                        process: process,
                        call_type: type
                    });

                    if (response.data?.success === false) {
                        onShowPendingFeedback?.(response.data);
                        return;
                    }

                    if (response.success || response.data?.success) {
                        const callLogId = response.data?.call_log_id || response.data?.id;
                        const phoneToCall = response.data?.phone;

                        if (type === 'manual') {
                            Linking.openURL(`tel:${phoneNumber}`);
                        } else if (phoneToCall) {
                            // Open dialer for IVR calls with the DID number from server
                            const dialerNumber = String(phoneToCall).replace(/[^\d+]/g, '');
                            Linking.openURL(`tel:${dialerNumber}`);
                        }

                        // Add a small delay before navigation to ensure dialer can open
                        setTimeout(() => {
                            navigation.navigate('MatchmakingFeedback', {
                                leadData: { ...item, tmid: item.unique_id },
                                callType: type,
                                callLogId: String(callLogId),
                                isSurvey: true
                            });
                        }, type === 'manual' ? 500 : 800);
                    } else {
                        Alert.alert('Error', response.data?.message || response.message || 'Failed to initiate call');
                    }
                } catch (error) {
                    console.error('Error initiating call:', error);
                    Alert.alert('Error', 'Failed to initiate call');
                }
            } else {
                Alert.alert('Error', 'Phone number not available');
            }
        };

        return (
            <View style={styles.leadCard}>
                <View style={styles.leadHeader}>
                    <View style={styles.leadProfileRow}>
                        <View style={styles.avatarPlaceholder}>
                            {item.images ? (
                                <Image
                                    source={{ uri: `https://truckmitr.com/public/${item.images}` }}
                                    style={styles.avatarImage}
                                    resizeMode="cover"
                                />
                            ) : (
                                <FontAwesome6 name="user" size={20} color="#94A3B8" />
                            )}
                        </View>
                        <View style={styles.leadInfo}>
                            <Text style={styles.leadName}>{item.name}</Text>
                            <View style={styles.leadIdRow}>
                                <Text style={styles.leadId}>{item.unique_id}</Text>
                                <TouchableOpacity
                                    onPress={() => {
                                        Clipboard.setString(item.unique_id);
                                        Alert.alert('Copied', 'ID copied to clipboard');
                                    }}
                                >
                                    <FontAwesome6 name="copy" size={12} color="#94A3B8" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                        <Text style={[styles.statusBadgeText, { color: statusTextColor }]}>{item.status}</Text>
                    </View>
                </View>

                <View style={styles.leadStatsGrid}>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>STATE</Text>
                        <Text style={styles.gridValue}>{item.state}</Text>
                    </View>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>AGE</Text>
                        <Text style={styles.gridValue}>{item.age ? (new Date().getFullYear() - Number(item.age.split('-')[0])) + ' Yrs' : 'N/A'}</Text>
                    </View>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>EXP</Text>
                        <Text style={styles.gridValue}>{item.experience || 'N/A'}</Text>
                    </View>
                    <View style={styles.statGridItem}>
                        <Text style={styles.gridLabel}>INCOME</Text>
                        <Text style={styles.gridValue}>{item.income || 'N/A'}</Text>
                    </View>
                </View>

                <View style={styles.leadMetaContainer}>
                    <View style={styles.metaLeft}>
                        <View style={styles.metaRow}>
                            <FontAwesome6 style={styles.dot} name="circle" size={8} color="#3B82F6" />
                            <Text style={styles.metaText}>Last Call: <Text style={styles.metaBold}>{item.last_call_time || 'N/A'}</Text></Text>
                        </View>
                        <View style={styles.metaRow}>
                            <FontAwesome6 style={styles.dot} name="circle" size={8} color="#10B981" />
                            <Text style={styles.metaText}>Feedback: <Text style={styles.metaBold}>{item.feedback || 'New Lead'}</Text></Text>
                        </View>
                        <View style={[styles.metaRow, { alignItems: 'flex-start' }]}>
                            <FontAwesome6 style={[styles.dot, { marginTop: 4 }]} name="circle" size={8} color="#6366F1" />
                            <View>
                                <Text style={styles.metaText}>Survey: <Text style={styles.metaBold}>{item.survey_title}</Text></Text>
                                {item.survey_submitted_at && (
                                    <Text style={[styles.metaText, { marginLeft: 0, marginTop: 2, fontSize: 9, color: '#94A3B8' }]}>Submitted: {item.survey_submitted_at}</Text>
                                )}
                            </View>
                        </View>
                    </View>
                    <View style={styles.metaButtons}>
                        <TouchableOpacity
                            style={styles.metaBtn}
                            onPress={() => navigation.navigate('CallHistory', { customer: { ...item, tmid: item.unique_id } })}
                        >
                            <Ionicons name="time" size={16} color="#64748B" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.metaBtn, styles.profileBtn]}
                            onPress={() => navigation.navigate('DriverProfile', { driverData: { ...item, tmid: item.unique_id } })}
                        >
                            <Ionicons name="eye" size={16} color="#3B82F6" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.leadActions}>
                    <TouchableOpacity
                        style={styles.manualCallBtn}
                        onPress={() => handleCall('manual')}
                    >
                        <FontAwesome6 name="phone" size={16} color="#FFFFFF" iconStyle="solid" />
                        <Text style={styles.manualCallBtnText}>Manual Call</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.ivrCallBtn}
                        onPress={() => handleCall('ivr')}
                    >
                        <FontAwesome6 name="headset" size={16} color="#3B82F6" iconStyle="solid" />
                        <Text style={styles.ivrCallBtnText}>IVR Call</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    });

    if (loading && !refreshing) {
        return (
            <View style={styles.centerLoadingContainer}>
                <ActivityIndicator size="large" color="#10B981" />
                <Text style={styles.loadingText}>Loading Greenline Survey Users...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={surveyUsers}
                renderItem={({ item }) => <SurveyUserCard item={item} />}
                keyExtractor={item => item.id.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <FontAwesome6 name="users-slash" iconStyle="solid" size={48} color="#CBD5E1" />
                        <Text style={styles.emptyText}>No greenline survey users found</Text>
                    </View>
                }
            />
        </View>
    );
};

export default GreenlineSurveyTab;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    listContent: { paddingVertical: 16, paddingBottom: 100 },
    centerLoadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 15,
        color: '#94A3B8',
        fontWeight: '500',
    },
    footerLoader: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    // Card Styles
    leadCard: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 16,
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
        flexShrink: 0,
    },
    avatarImage: {
        width: 44,
        height: 44,
        borderRadius: 22,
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
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    statusBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    leadStatsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        marginBottom: 10,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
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
        alignItems: 'flex-start',
        marginBottom: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    metaLeft: {
        flex: 1,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 9,
    },
    dot: {
        width: 12,
        height: 12,
        borderRadius: 3.5,
        marginRight: 8,
    },
    metaText: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '500',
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
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    profileBtn: {
        backgroundColor: '#EFF6FF',
        borderColor: '#DBEAFE',
    },
    leadActions: {
        flexDirection: 'row',
        marginTop: 0,
        gap: 12,
    },
    ivrCallBtn: {
        flex: 1,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    ivrCallBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginLeft: 6,
    },
    manualCallBtn: {
        flex: 1.2,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    manualCallBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
        marginLeft: 6,
    },
});
