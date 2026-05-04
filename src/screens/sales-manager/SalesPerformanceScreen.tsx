import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Dimensions,
    StatusBar,
    TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';

const { width } = Dimensions.get('window');

// ─── Mock Data ───────────────────────────────────────────────────────────────

const PERFORMANCE_METRICS = [
    { label: 'Total Sales', value: '42.8L', target: '50.0L', percent: 86, color: '#3B82F6' },
    { label: 'Leads Generated', value: '1,240', target: '1,500', percent: 82, color: '#10B981' },
    { label: 'Demos Booked', value: '315', target: '400', percent: 78, color: '#F59E0B' },
    { label: 'Conversions', value: '84', target: '100', percent: 84, color: '#8B5CF6' }
];

const WEEKLY_DATA = [
    { day: 'Mon', count: 120, height: 60 },
    { day: 'Tue', count: 145, height: 72 },
    { day: 'Wed', count: 110, height: 55 },
    { day: 'Thu', count: 180, height: 90 },
    { day: 'Fri', count: 165, height: 82 },
    { day: 'Sat', count: 90, height: 45 },
    { day: 'Sun', count: 40, height: 20 }
];

// ─── Screen Component ────────────────────────────────────────────────────────

const SalesPerformanceScreen = () => {
    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Analytics</Text>
                    <Text style={styles.headerSubtitle}>Performance Overview</Text>
                </View>
                <TouchableOpacity style={styles.filterBtn}>
                    <Text style={styles.filterBtnText}>This Month</Text>
                    <Ionicons name="chevron-down" size={16} color="#475569" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Summary Chart Section */}
                <View style={styles.chartCard}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>Sales Activity</Text>
                        <Text style={styles.cardSubtitle}>Weekly interaction volume</Text>
                    </View>

                    <View style={styles.barChartContainer}>
                        {WEEKLY_DATA.map((data, index) => (
                            <View key={index} style={styles.barColumn}>
                                <View style={styles.barWrapper}>
                                    <View style={[styles.barFill, { height: `${data.height}%` }]} />
                                </View>
                                <Text style={styles.barLabel}>{data.day}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Metrics Grid */}
                <View style={styles.metricsGrid}>
                    {PERFORMANCE_METRICS.map((metric, index) => (
                        <View key={index} style={styles.metricCard}>
                            <View style={[styles.metricIcon, { backgroundColor: `${metric.color}20` }]}>
                                <Ionicons name="analytics" size={20} color={metric.color} />
                            </View>
                            <Text style={styles.metricLabel}>{metric.label}</Text>
                            <Text style={styles.metricValue}>{metric.value}</Text>

                            <View style={styles.miniProgressBar}>
                                <View style={[styles.miniProgressFill, { width: `${metric.percent}%`, backgroundColor: metric.color }]} />
                            </View>
                            <View style={styles.metricFooter}>
                                <Text style={styles.metricTarget}>Target: {metric.target}</Text>
                                <Text style={[styles.metricPercent, { color: metric.color }]}>{metric.percent}%</Text>
                            </View>
                        </View>
                    ))}
                </View>

                {/* Top Performers Section */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Top Contributors</Text>
                    <TouchableOpacity><Text style={styles.viewMore}>View Details</Text></TouchableOpacity>
                </View>

                <View style={styles.contributorCard}>
                    {[1, 2, 3].map((_, i) => (
                        <View key={i} style={[styles.contributorRow, i === 2 && { borderBottomWidth: 0 }]}>
                            <View style={styles.rankBadge}>
                                <Text style={styles.rankText}>{i + 1}</Text>
                            </View>
                            <View style={styles.contributorAvatar} />
                            <View style={styles.contributorInfo}>
                                <Text style={styles.contributorName}>{i === 0 ? 'Vikash Yadav' : i === 1 ? 'Sneha Sharma' : 'Rahul Kumar'}</Text>
                                <Text style={styles.contributorStat}>₹{14.8 - i * 2.3}L Sales Achieved</Text>
                            </View>
                            <View style={styles.contributorTrend}>
                                <Ionicons name="trending-up" size={14} color="#10B981" />
                                <Text style={styles.trendPercent}>+{12 - i * 2}%</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#1E293B',
    },
    headerSubtitle: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '500',
    },
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    filterBtnText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#475569',
        marginRight: 6,
    },
    scrollContent: {
        paddingTop: 10,
    },
    chartCard: {
        marginHorizontal: 20,
        backgroundColor: '#F8FAFC',
        borderRadius: 24,
        padding: 20,
        marginBottom: 25,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    cardHeader: {
        marginBottom: 24,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 4,
    },
    cardSubtitle: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    barChartContainer: {
        flexDirection: 'row',
        height: 140,
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
    },
    barColumn: {
        alignItems: 'center',
        flex: 1,
    },
    barWrapper: {
        height: 100,
        width: 12,
        backgroundColor: '#E2E8F0',
        borderRadius: 6,
        justifyContent: 'flex-end',
    },
    barFill: {
        width: '100%',
        backgroundColor: '#3B82F6',
        borderRadius: 6,
    },
    barLabel: {
        marginTop: 12,
        fontSize: 11,
        fontWeight: '700',
        color: '#94A3B8',
    },
    metricsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 15,
        marginBottom: 10,
    },
    metricCard: {
        width: (width - 45) / 2,
        backgroundColor: '#FFFFFF',
        margin: 7.5,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#1E293B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    metricIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    metricLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748B',
        marginBottom: 6,
    },
    metricValue: {
        fontSize: 20,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 12,
    },
    miniProgressBar: {
        height: 4,
        backgroundColor: '#F1F5F9',
        borderRadius: 2,
        marginBottom: 10,
    },
    miniProgressFill: {
        height: '100%',
        borderRadius: 2,
    },
    metricFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    metricTarget: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '600',
    },
    metricPercent: {
        fontSize: 11,
        fontWeight: '800',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginVertical: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B',
    },
    viewMore: {
        fontSize: 14,
        color: '#3B82F6',
        fontWeight: '700',
    },
    contributorCard: {
        marginHorizontal: 20,
        backgroundColor: '#F8FAFC',
        borderRadius: 24,
        padding: 8,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    contributorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    rankBadge: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#E2E8F0',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    rankText: {
        fontSize: 12,
        fontWeight: '800',
        color: '#64748B',
    },
    contributorAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#E2E8F0',
        marginRight: 12,
    },
    contributorInfo: {
        flex: 1,
    },
    contributorName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 2,
    },
    contributorStat: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '600',
    },
    contributorTrend: {
        alignItems: 'flex-end',
    },
    trendPercent: {
        fontSize: 10,
        fontWeight: '800',
        color: '#10B981',
        marginTop: 2,
    }
});

export default SalesPerformanceScreen;
