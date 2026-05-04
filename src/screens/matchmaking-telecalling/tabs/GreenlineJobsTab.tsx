import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity
} from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { matchmakingTelecallingApi } from '../../../services/api';
import { PostedJobCard } from '../components/PostedJobCard';
import GreenlineSurveyTab from './GreenlineSurveyTab';
import GreenlineJobApplicants from '../components/GreenlineJobApplicants';

const GreenlineJobsTab = ({ navigation, onCallPress, onRefreshStats, onShowPendingFeedback, refreshing: parentRefreshing }: any) => {
    const [greenlineJobs, setGreenlineJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [cursor, setCursor] = useState<number | undefined>(undefined);
    const [hasMore, setHasMore] = useState(false);
    const [activeSubTab, setActiveSubTab] = useState<'Posted Jobs' | 'Survey' | 'Applicants'>('Posted Jobs');
    const hasLoadedRef = useRef(false);

    const fetchGreenlineJobs = useCallback(async (isInitial = true) => {
        try {
            if (isInitial) {
                setLoading(true);
            } else {
                setLoadingMore(true);
            }

            const params: any = {
                type: 'greenline',
                limit: 20
            };

            if (!isInitial && cursor) {
                params.cursor = cursor;
            }

            const response = await matchmakingTelecallingApi.jobs.getAll(params);

            if (response.success && response.data) {
                const jobsData = response.data.data?.jobs || response.data.jobs || [];
                const paginationData = response.data.data?.pagination || response.data.pagination || null;

                if (isInitial) {
                    const filteredJobs = jobsData.filter((j: any) => {
                        const s = String(j.status || '').toUpperCase();
                        return s !== 'VERIFICATION' && s !== 'PENDING' && s !== 'REJECTED';
                    });
                    setGreenlineJobs(filteredJobs);
                } else {
                    const filteredJobs = jobsData.filter((j: any) => {
                        const s = String(j.status || '').toUpperCase();
                        return s !== 'VERIFICATION' && s !== 'PENDING' && s !== 'REJECTED';
                    });
                    setGreenlineJobs(prev => [...prev, ...filteredJobs]);
                }

                if (paginationData) {
                    setCursor(paginationData.next_cursor);
                    setHasMore(paginationData.has_more);
                } else {
                    setHasMore(false);
                }
            }
        } catch (error) {
            console.error('Error fetching greenline jobs:', error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [cursor]);


    useEffect(() => {
        if (!hasLoadedRef.current) {
            fetchGreenlineJobs(true);
            hasLoadedRef.current = true;
        }
    }, []);

    const handleRefresh = useCallback(async () => {
        setRefreshing(true);
        await Promise.all([
            fetchGreenlineJobs(true),
            onRefreshStats?.()
        ]);
        setRefreshing(false);
    }, [fetchGreenlineJobs, onRefreshStats]);

    const handleLoadMore = () => {
        if (!loadingMore && hasMore && cursor) {
            fetchGreenlineJobs(false);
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

    const renderSubTabs = () => (
        <View style={styles.tabSwitcherWrapper}>
            <View style={styles.tabSwitcher}>
                <TouchableOpacity
                    style={[styles.tabItem, activeSubTab === 'Posted Jobs' && styles.activeTabItem]}
                    onPress={() => setActiveSubTab('Posted Jobs')}
                >
                    <Text style={[styles.tabItemText, activeSubTab === 'Posted Jobs' && styles.activeTabItemText]}>Posted Jobs</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tabItem, activeSubTab === 'Applicants' && styles.activeTabItem]}
                    onPress={() => setActiveSubTab('Applicants')}
                >
                    <Text style={[styles.tabItemText, activeSubTab === 'Applicants' && styles.activeTabItemText]}>Applicants</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tabItem, activeSubTab === 'Survey' && styles.activeTabItem]}
                    onPress={() => setActiveSubTab('Survey')}
                >
                    <Text style={[styles.tabItemText, activeSubTab === 'Survey' && styles.activeTabItemText]}>Survey Users</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    if (activeSubTab === 'Survey') {
        return (
            <View style={styles.container}>
                {renderSubTabs()}
                <GreenlineSurveyTab
                    navigation={navigation}
                    onShowPendingFeedback={onShowPendingFeedback}
                />
            </View>
        );
    }

    if (activeSubTab === 'Applicants') {
        return (
            <View style={styles.container}>
                {renderSubTabs()}
                <GreenlineJobApplicants
                    navigation={navigation}
                    onShowPendingFeedback={onShowPendingFeedback}
                />
            </View>
        );
    }

    if (loading && !refreshing && !parentRefreshing) {
        return (
            <View style={styles.container}>
                {renderSubTabs()}
                <View style={styles.centerLoadingContainer}>
                    <ActivityIndicator size="large" color="#10B981" />
                    <Text style={styles.loadingText}>Loading greenline jobs...</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {renderSubTabs()}
            <FlatList
                data={greenlineJobs}
                renderItem={({ item }) => (
                    <PostedJobCard
                        item={item}
                        navigation={navigation}
                        onCallPress={onCallPress}
                    />
                )}
                keyExtractor={item => item.id.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                refreshing={refreshing || !!parentRefreshing}
                onRefresh={handleRefresh}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <FontAwesome6 name="leaf" iconStyle="solid" size={48} color="#CBD5E1" />
                        <Text style={styles.emptyText}>No greenline jobs found</Text>
                    </View>
                }
            />
        </View>
    );
};

export default GreenlineJobsTab;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    listContent: { paddingVertical: 16, paddingBottom: 100 },
    tabSwitcherWrapper: {
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 0,
    },
    tabSwitcher: {
        flexDirection: 'row',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        padding: 4,
    },
    tabItem: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
    },
    activeTabItem: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    tabItemText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
    },
    activeTabItemText: {
        color: '#0F172A',
    },
    centerLoadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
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
});
