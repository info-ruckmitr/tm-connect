import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    FlatList, Dimensions, ActivityIndicator
} from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../../theme/colors';
import { interviewSchedulerApi } from '../../../services/api';

import { PostedJobCard } from '../components/PostedJobCard';

const { width } = Dimensions.get('window');

// ─── Sub-Components ───────────────────────────────────────────────────────────
const JobCard = ({ item, navigation, onCallPress }: { item: any; navigation: any; onCallPress: (item: any) => void }) => (
    <View style={[
        styles.jobCard,
        item.plan_type === 'Standard' && styles.cardStandard,
        item.plan_type === 'Premium' && styles.cardPremium,
        item.plan_type === 'Super Premium' && styles.cardSuper
    ]}>
        <View style={styles.jobCardHeader}>
            <View style={styles.jobHeroSection}>
                <View style={styles.jobIconContainer}>
                    <FontAwesome6 name="briefcase" size={18} color="#3B82F6" iconStyle="solid" />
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
                <View style={styles.jobCardBadges}>
                    <View style={[styles.badge, styles.badgeStandard]}>
                        <Text style={styles.badgeTextStandard}>{item.job_id || item.tm_job_id}</Text>
                    </View>
                </View>
            </View>
        </View>

        <Text style={styles.jobCardTitle} numberOfLines={2}>{item.job_title || 'Job Title'}</Text>

        <View style={styles.jobCardRow}>
            <Ionicons name="location-outline" size={14} color="#64748B" />
            <Text style={styles.jobCardText}>{item.location || 'Location not specified'}</Text>
        </View>

        <View style={styles.jobCardInfoGrid}>
            <View style={styles.jobCardInfoItem}>
                <FontAwesome6 name="truck-front" size={14} color="#64748B" iconStyle="solid" />
                <Text style={styles.jobCardInfoText}>{item.vehicle_type || 'N/A'}</Text>
            </View>
            <View style={styles.jobCardInfoItem}>
                <Ionicons name="wallet-outline" size={16} color="#64748B" />
                <Text style={styles.jobCardInfoText}>{item.salary_range || 'N/A'}</Text>
            </View>
        </View>

        <View style={styles.jobCardInfoGrid}>
            <View style={styles.jobCardInfoItem}>
                <Ionicons name="card-outline" size={14} color="#64748B" />
                <Text style={styles.jobCardInfoText}>{item.license_type || 'N/A'}</Text>
            </View>
            <View style={styles.jobCardInfoItem}>
                <Ionicons name="time-outline" size={14} color="#64748B" />
                <Text style={styles.jobCardInfoText}>{item.experience_required || 'N/A'}</Text>
            </View>
        </View>

        <View style={styles.jobCardDivider} />

        <View style={styles.jobCardFooter}>
            <View style={styles.transporterInfo}>
                <Ionicons name="business-outline" size={14} color="#3B82F6" />
                <Text style={styles.transporterName} numberOfLines={2}>{item.transporter_name || 'N/A'}</Text>
            </View>
            <Text style={styles.transporterId}>{item.tm_user_id || ''}</Text>
        </View>

        <View style={styles.jobCardMeta}>
            <Text style={styles.jobCardMetaText}>Posted: {item.created_at ? new Date(item.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : 'N/A'}</Text>
        </View>

        <View style={styles.jobCardActions}>
            <TouchableOpacity
                style={styles.verifyBtn}
                onPress={() => navigation.navigate('JobDetails', { job: item })}
            >
                <Text style={styles.verifyBtnText}>View Details</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.dotsBtn}
                onPress={() => onCallPress(item)}
            >
                <Ionicons name="call" size={20} color="#10B981" />
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.dotsBtn}
                onPress={() => navigation.navigate('JobDetails', { job: item })}
            >
                <Ionicons name="ellipsis-horizontal" size={20} color="#64748B" />
            </TouchableOpacity>
        </View>
    </View>
);

// ─── Main Tab Component ───────────────────────────────────────────────────────
const RegularJobsTab = ({ navigation, onCallPress, onRefreshStats, refreshing: parentRefreshing }: any) => {
    const [verificationJobs, setVerificationJobs] = useState<any[]>([]);
    const [postedJobs, setPostedJobs] = useState<any[]>([]);
    const [categories, setCategories] = useState<any>(null);
    const [loadingVerification, setLoadingVerification] = useState(true);
    const [loadingPosted, setLoadingPosted] = useState(true);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeStatusFilter, setActiveStatusFilter] = useState('all');
    const [statusCounts, setStatusCounts] = useState({
        all: 0,
        open: 0,
        closed: 0,
        expired: 0
    });

    const hasLoadedRef = useRef(false);

    const fetchVerificationJobs = useCallback(async () => {
        try {
            const response = await interviewSchedulerApi.jobs.getAll({
                type: 'regular',
                section: 'pending',
                limit: 10
            });

            if (response.success && response.data) {
                const jobs = response.data.data?.jobs || response.data.jobs || [];
                setVerificationJobs(jobs);
            }
        } catch (error) {
            console.error('Error fetching verification jobs:', error);
        } finally {
            setLoadingVerification(false);
        }
    }, []);

    const [loadingMore, setLoadingMore] = useState(false);
    const [cursor, setCursor] = useState<number | undefined>(undefined);
    const [hasMore, setHasMore] = useState(false);

    const fetchPostedJobs = useCallback(async (statusFilter: string = 'all', isInitial = true) => {
        try {
            if (isInitial) {
                setLoadingPosted(true);
            } else {
                setLoadingMore(true);
            }

            let params: any = {
                type: 'regular',
                limit: 100
            };

            if (statusFilter === 'all') {
            } else if (statusFilter === 'premium') {
                params.plan_type = 'premium';
            } else if (statusFilter === 'super_premium') {
                params.plan_type = 'super_premium';
            } else {
                params.status = statusFilter;
            }

            if (!isInitial && cursor) {
                params.cursor = cursor;
            }

            const response = await interviewSchedulerApi.jobs.getAll(params);

            if (response.success && response.data) {
                const jobs = response.data.data?.jobs || response.data.jobs || [];
                const pagination = response.data.data?.pagination || response.data.pagination || null;

                if (isInitial) {
                    setPostedJobs(jobs);
                } else {
                    setPostedJobs(prev => [...prev, ...jobs]);
                }

                if (pagination) {
                    setCursor(pagination.next_cursor);
                    setHasMore(pagination.has_more);
                } else {
                    setHasMore(false);
                }

                const counts = response.data.counts || response.data.data?.counts;
                if (counts) {
                    setStatusCounts({
                        all: counts.all || 0,
                        open: counts.open || 0,
                        closed: counts.closed || 0,
                        expired: counts.expired || 0
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching posted jobs:', error);
        } finally {
            setLoadingPosted(false);
            setLoadingMore(false);
        }
    }, [cursor]);

    const fetchCategories = useCallback(async () => {
        try {
            const response = await interviewSchedulerApi.jobs.getCategories({
                type: 'regular'
            });

            if (response.success && response.data) {
                const categoryData = response.data.data || response.data;
                setCategories(categoryData);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        } finally {
            setLoadingCategories(false);
        }
    }, []);

    useEffect(() => {
        if (!hasLoadedRef.current) {
            fetchVerificationJobs();
            fetchPostedJobs('all');
            fetchCategories();
            hasLoadedRef.current = true;
        }
    }, []);

    useEffect(() => {
        if (hasLoadedRef.current) {
            fetchPostedJobs(activeStatusFilter);
        }
    }, [activeStatusFilter]);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await Promise.all([
            fetchVerificationJobs(),
            fetchPostedJobs(activeStatusFilter),
            fetchCategories(),
            onRefreshStats?.()
        ]);
        setRefreshing(false);
    }, [fetchVerificationJobs, fetchPostedJobs, fetchCategories, onRefreshStats, activeStatusFilter]);

    const renderVerificationJobItem = ({ item }: { item: any }) => (
        <JobCard
            item={item}
            navigation={navigation}
            onCallPress={onCallPress}
        />
    );

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && cursor) {
            fetchPostedJobs(activeStatusFilter, false);
        }
    };

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={Colors.primary} />
            </View>
        );
    };

    const renderHeader = () => (
        <View style={styles.tabContentHeader}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Admin Approval Pending</Text>
                <TouchableOpacity onPress={() => navigation.navigate('AdminApproval')}>
                    <Text style={styles.viewAll}>View All</Text>
                </TouchableOpacity>
            </View>

            {loadingVerification ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : verificationJobs.length > 0 ? (
                <FlatList
                    horizontal
                    data={verificationJobs}
                    renderItem={renderVerificationJobItem}
                    keyExtractor={(item) => item.id.toString()}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.horizontalJobList}
                    snapToInterval={width * 0.85 + 16}
                    decelerationRate="fast"
                />
            ) : (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No jobs pending verification</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('AdminApproval')}>
                        <Text style={styles.viewAll}>View All</Text>
                    </TouchableOpacity>
                </View>
            )}

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Posted Jobs</Text>
                <TouchableOpacity onPress={() => navigation.navigate('MatchmakingJobsList', { status: 'all', title: 'Posted Jobs' })}>
                    <Text style={styles.viewAll}>View All</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.screeningFilterRow}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.queueChipContainer}>
                    <TouchableOpacity
                        style={[styles.queueChip, activeStatusFilter === 'all' && styles.queueChipActive]}
                        onPress={() => setActiveStatusFilter('all')}
                    >
                        <Text style={[styles.queueChipText, activeStatusFilter === 'all' && styles.queueChipTextActive]}>
                            All Jobs
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.queueChip, activeStatusFilter === 'open' && styles.queueChipActive]}
                        onPress={() => setActiveStatusFilter('open')}
                    >
                        <Text style={[styles.queueChipText, activeStatusFilter === 'open' && styles.queueChipTextActive]}>
                            Open
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.queueChip, activeStatusFilter === 'closed' && styles.queueChipActive]}
                        onPress={() => setActiveStatusFilter('closed')}
                    >
                        <Text style={[styles.queueChipText, activeStatusFilter === 'closed' && styles.queueChipTextActive]}>
                            Closed
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.queueChip, activeStatusFilter === 'expired' && styles.queueChipActive]}
                        onPress={() => setActiveStatusFilter('expired')}
                    >
                        <Text style={[styles.queueChipText, activeStatusFilter === 'expired' && styles.queueChipTextActive]}>
                            Expired
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.queueChip, activeStatusFilter === 'premium' && styles.queueChipActive]}
                        onPress={() => setActiveStatusFilter('premium')}
                    >
                        <Text style={[styles.queueChipText, activeStatusFilter === 'premium' && styles.queueChipTextActive]}>
                            Premium
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.queueChip, activeStatusFilter === 'super_premium' && styles.queueChipActive]}
                        onPress={() => setActiveStatusFilter('super_premium')}
                    >
                        <Text style={[styles.queueChipText, activeStatusFilter === 'super_premium' && styles.queueChipTextActive]}>
                            Super Premium
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        </View>
    );

    if (loadingPosted && !refreshing && !parentRefreshing) {
        return (
            <View style={styles.centerLoadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={styles.loadingText}>Loading jobs...</Text>
            </View>
        );
    }

    return (
        <FlatList
            data={postedJobs}
            renderItem={({ item }) => (
                <PostedJobCard
                    item={item}
                    navigation={navigation}
                    onCallPress={onCallPress}
                    applicantsLabel="Selected"
                />
            )}
            keyExtractor={item => item.id.toString()}
            ListHeaderComponent={renderHeader}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            refreshing={refreshing || parentRefreshing}
            onRefresh={handleRefresh}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={
                <View style={styles.emptyContainer}>
                    <Ionicons name="briefcase-outline" size={48} color="#CBD5E1" />
                    <Text style={styles.emptyText}>No posted jobs found</Text>
                </View>
            }
        />
    );
};

export default RegularJobsTab;

const styles = StyleSheet.create({
    tabContentHeader: { backgroundColor: '#FFFFFF' },
    subTabContainer: { paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
    subTabItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0' },
    subTabActive: { borderColor: '#3B82F6', backgroundColor: '#FFFFFF' },
    subTabDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#94A3B8', marginRight: 8 },
    subTabDotActive: { backgroundColor: '#3B82F6' },
    subTabText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
    subTabTextActive: { color: '#3B82F6' },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
    sectionTitle: { fontSize: 20, fontWeight: '700', color: '#0F172A' },
    viewAll: { fontSize: 14, fontWeight: '600', color: '#3B82F6' },
    jobCard: { width: width * 0.85, backgroundColor: '#FFFFFF', borderRadius: 20, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0' },
    cardStandard: { backgroundColor: '#FFFFFF', borderColor: '#E2E8F0' },
    cardPremium: { backgroundColor: '#F5F3FF', borderColor: '#8B5CF6' },
    cardSuper: { backgroundColor: '#FFFBEB', borderColor: '#F59E0B' },
    jobHeroSection: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
    jobIconContainer: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', position: 'relative' },
    horizontalJobList: { paddingHorizontal: 15, gap: 16 },
    jobCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    jobCardBadges: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
    badgeStandard: { backgroundColor: '#EFF6FF' },
    badgeTextStandard: { fontSize: 11, fontWeight: '800', color: '#3B82F6' },
    jobCardTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 10, lineHeight: 20 },
    jobCardRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
    jobCardText: { fontSize: 13, fontWeight: '500', color: '#64748B', flex: 1 },
    jobCardInfoGrid: { flexDirection: 'row', gap: 12, marginBottom: 8 },
    jobCardInfoItem: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
    jobCardInfoText: { fontSize: 12, fontWeight: '500', color: '#64748B', flex: 1 },
    jobCardDivider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 },
    jobCardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
    transporterInfo: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
    transporterName: { fontSize: 13, fontWeight: '600', color: '#3B82F6', flex: 1 },
    transporterId: { fontSize: 11, fontWeight: '600', color: '#94A3B8' },
    jobCardMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    jobCardMetaText: { fontSize: 11, fontWeight: '500', color: '#94A3B8' },
    jobCardActions: { flexDirection: 'row', gap: 8 },
    verifyBtn: { flex: 1, backgroundColor: '#2563EB', height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    verifyBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
    dotsBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
    screeningFilterRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 16, gap: 10 },
    queueChipContainer: { gap: 8 },
    queueChip: { backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0' },
    queueChipActive: { backgroundColor: '#DBEAFE', borderColor: '#3B82F6' },
    queueChipText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
    queueChipTextActive: { color: '#2563EB' },
    scrollContent: { backgroundColor: '#F8FAFC', paddingBottom: 100 },
    loadingContainer: { paddingVertical: 40, alignItems: 'center', justifyContent: 'center' },
    centerLoadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8FAFC' },
    loadingText: { marginTop: 12, fontSize: 14, color: '#64748B', fontWeight: '600' },
    emptyContainer: { paddingVertical: 40, alignItems: 'center', justifyContent: 'center' },
    emptyText: { marginTop: 12, fontSize: 14, color: '#94A3B8', fontWeight: '600' },
    footerLoader: { paddingVertical: 20, alignItems: 'center' },
});
