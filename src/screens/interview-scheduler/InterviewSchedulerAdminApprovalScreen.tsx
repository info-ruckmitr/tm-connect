import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    StatusBar,
    TouchableOpacity,
    ActivityIndicator,
    Dimensions,
    Modal,
    Pressable,
    Linking,
    Alert,
    TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { interviewSchedulerApi } from '../../services/api';
import { PostedJobCard } from '../matchmaking-telecalling/components/PostedJobCard';
import { useAppSelector } from '../../store';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { IVR_CONFIG } from '../../services/api/config';

const { width } = Dimensions.get('window');

const CallBottomSheet = ({ visible, onClose, item, navigation, user, onShowPendingFeedback }: { visible: boolean, onClose: () => void, item: any, navigation: any, user: any, onShowPendingFeedback: (data: any) => void }) => {

    const handleManualCall = async () => {
        const phoneNumber = item?.transporter_mobile || item?.mobile_number;
        const userId = item?.user_id || item?.tm_user_id || item?.id;

        if (!phoneNumber) {
            Alert.alert('Error', 'Contact number not available');
            return;
        }

        try {
            const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);

            const reqBody = {
                user_id: String(userId || ''),
                user_name: item?.transporter_name || item?.name || '',
                user_mobile: phoneNumber,
                user_tm_id: item?.tm_user_id || item?.transporter_tm_id || item?.unique_id || '',
                assigned_to: String(user?.id || ''),
                assigned_name: user?.name || '',
                assigned_number: user?.mobile || '',
                did_number: didNumber,
                process: 'Job Brief - Manual',
                call_type: 'manual'
            };

            const response = await interviewSchedulerApi.jobBrief.initiateIvrCall(reqBody);

            if (response.data?.success === false || !response.data?.success) {
                onShowPendingFeedback(response.data);
                onClose();
                return;
            }

            const jobBriefId = response.data?.call_log_id || response.data?.id;

            await savePendingFeedback({
                leadData: item,
                callType: 'manual',
                timestamp: Date.now(),
                callHistoryId: String(jobBriefId || ''),
                isJobBriefCall: true,
            });

            Linking.openURL(`tel:${phoneNumber}`);
            onClose();

            navigation.navigate('InterviewSchedulerFeedback', {
                leadData: item,
                callType: 'manual',
                callHistoryId: String(jobBriefId || ''),
                isJobBriefCall: true,
            });
        } catch (error) {
            Alert.alert('Error', 'Failed to initiate call.');
        }
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <Pressable style={styles.modalOverlay} onPress={onClose}>
                <View style={styles.bottomSheetContainer}>
                    <View style={styles.sheetHandle} />
                    <View style={styles.sheetHeader}>
                        <Text style={styles.sheetTitle}>Contact Support</Text>
                    </View>
                    <TouchableOpacity style={styles.callOption} onPress={handleManualCall}>
                        <View style={[styles.callIconBox, { backgroundColor: '#F0FDF4' }]}>
                            <Ionicons name="call" size={24} color="#10B981" />
                        </View>
                        <View style={styles.callOptionInfo}>
                            <Text style={styles.callOptionTitle}>Manual Call</Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </Pressable>
        </Modal>
    );
};

const InterviewSchedulerAdminApprovalScreen = ({ navigation }: any) => {
    const { user } = useAppSelector(state => state.auth);
    const [jobs, setJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isCallSheetVisible, setIsCallSheetVisible] = useState(false);
    const [selectedJob, setSelectedJob] = useState<any>(null);

    const fetchPendingJobs = useCallback(async () => {
        try {
            setLoading(true);
            const response = await interviewSchedulerApi.jobs.getAll({
                type: 'regular',
                section: 'pending',
                limit: 100
            });

            if (response.success && response.data) {
                const jobsData = response.data.data?.jobs || response.data.jobs || [];
                setJobs(jobsData);
            }
        } catch (error) {
            console.error('Error fetching pending jobs:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchPendingJobs();
    }, []);

    const handleCallPress = (item: any) => {
        setSelectedJob(item);
        setIsCallSheetVisible(true);
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Admin Approval Pending</Text>
                </View>
            </View>

            {loading ? (
                <View style={styles.centerLoadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={jobs}
                    renderItem={({ item }) => (
                        <PostedJobCard
                            item={item}
                            navigation={navigation}
                            onCallPress={() => handleCallPress(item)}
                        />
                    )}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.listContent}
                    refreshing={refreshing}
                    onRefresh={() => { setRefreshing(true); fetchPendingJobs(); }}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No pending jobs found</Text>
                        </View>
                    }
                />
            )}

            <CallBottomSheet
                visible={isCallSheetVisible}
                onClose={() => setIsCallSheetVisible(false)}
                item={selectedJob}
                navigation={navigation}
                user={user}
                onShowPendingFeedback={() => {}}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    headerTitleContainer: { flex: 1 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
    listContent: { paddingVertical: 16 },
    centerLoadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 },
    emptyText: { fontSize: 16, fontWeight: '600' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' },
    bottomSheetContainer: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
    sheetHandle: { width: 40, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 },
    sheetHeader: { marginBottom: 20 },
    sheetTitle: { fontSize: 18, fontWeight: '800' },
    callOption: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#F8FAFC', borderRadius: 16, marginBottom: 12 },
    callIconBox: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    callOptionInfo: { flex: 1, marginLeft: 16 },
    callOptionTitle: { fontSize: 16, fontWeight: '700' },
    cancelBtn: { paddingVertical: 16, alignItems: 'center' },
    cancelBtnText: { fontSize: 16, color: '#64748B' },
});

export default InterviewSchedulerAdminApprovalScreen;
