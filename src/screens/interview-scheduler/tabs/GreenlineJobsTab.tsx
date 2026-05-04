import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    View, Text, StyleSheet, FlatList, ActivityIndicator
} from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { interviewSchedulerApi } from '../../../services/api';
import { PostedJobCard } from '../components/PostedJobCard';

const GreenlineJobsTab = ({ navigation, onCallPress, onRefreshStats, refreshing: parentRefreshing }: any) => {
    const [greenlineJobs, setGreenlineJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [cursor, setCursor] = useState<number | undefined>(undefined);
    const [hasMore, setHasMore] = useState(false);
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

            const response = await interviewSchedulerApi.jobs.getAll(params);

            if (response.success && response.data) {
                const jobsData = response.data.data?.jobs || response.data.jobs || [];
                const paginationData = response.data.data?.pagination || response.data.pagination || null;

                if (isInitial) {
                    setGreenlineJobs(jobsData);
                } else {
                    setGreenlineJobs(prev => [...prev, ...jobsData]);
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

    if (loading && !refreshing && !parentRefreshing) {
        return (
            <View style={styles.centerLoadingContainer}>
                <ActivityIndicator size="large" color="#10B981" />
                <Text style={styles.loadingText}>Loading greenline jobs...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.infoBox}>
                <Ionicons name="information-circle" size={20} color="#047857" />
                <Text style={styles.infoText}>
                    Greenline Jobs require a minimum of 3 years experience driver.
                </Text>
            </View>
            <FlatList
                data={greenlineJobs}
                renderItem={({ item }) => (
                    <PostedJobCard
                        item={item}
                        navigation={navigation}
                        onCallPress={onCallPress}
                        applicantsLabel="Selected"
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
    infoBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#D1FAE5',
        marginHorizontal: 16,
        marginTop: 16,
        padding: 12,
        borderRadius: 12,
        gap: 10,
        borderWidth: 1,
        borderColor: '#A7F3D0',
    },
    infoText: { fontSize: 13, fontWeight: '600', color: '#065F46', flex: 1 },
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
});
