import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';

const { width } = Dimensions.get('window');

// Dummy data for TruckMitr Analytics
const DUMMY_ANALYTICS = {
    overview: {
        totalTrucks: 1250,
        activeTrucks: 890,
        inTransit: 420,
        idle: 470,
        maintenance: 125,
        totalRevenue: '₹45,00,000',
    },
    weeklyPerformance: [
        { day: 'Mon', value: 65 },
        { day: 'Tue', value: 45 },
        { day: 'Wed', value: 80 },
        { day: 'Thu', value: 55 },
        { day: 'Fri', value: 90 },
        { day: 'Sat', value: 70 },
        { day: 'Sun', value: 40 },
    ],
    topRegions: [
        { name: 'Maharashtra', count: 320, color: '#3B82F6' },
        { name: 'Gujarat', count: 280, color: '#10B981' },
        { name: 'Delhi NCR', count: 210, color: '#F59E0B' },
        { name: 'Karnataka', count: 180, color: '#8B5CF6' },
        { name: 'Tamil Nadu', count: 150, color: '#EC4899' },
    ]
};

const TruckMitrOverviewScreen = ({ navigation }: any) => {
    const [timeFilter, setTimeFilter] = useState('This Week');
    
    const filters = ['Today', 'This Week', 'This Month', 'All Time'];

    const renderStatCard = (title: string, value: string | number, icon: string, bgColor: string, iconColor: string) => (
        <View style={[styles.statCard, { backgroundColor: bgColor }]}>
            <View style={[styles.statIconContainer, { backgroundColor: `${iconColor}20` }]}>
                <Ionicons name={icon as any} size={24} color={iconColor} />
            </View>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statTitle}>{title}</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>TruckMitr Overview</Text>
                    <Text style={styles.headerSubtitle}>Analytics Dashboard</Text>
                </View>
                <TouchableOpacity style={styles.headerIcon}>
                    <Ionicons name="notifications-outline" size={24} color={Colors.text} />
                    <View style={styles.notificationDot} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                
                {/* Time Filters */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContainer}>
                    {filters.map((filter, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.filterBadge,
                                timeFilter === filter && styles.filterBadgeActive
                            ]}
                            onPress={() => setTimeFilter(filter)}
                        >
                            <Text style={[
                                styles.filterText,
                                timeFilter === filter && styles.filterTextActive
                            ]}>
                                {filter}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Key Metrics */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Key Metrics</Text>
                </View>
                <View style={styles.statsGrid}>
                    {renderStatCard('Total Trucks', DUMMY_ANALYTICS.overview.totalTrucks, 'bus-outline', '#F0F9FF', '#0EA5E9')}
                    {renderStatCard('Active Now', DUMMY_ANALYTICS.overview.activeTrucks, 'checkmark-circle-outline', '#ECFDF5', '#10B981')}
                    {renderStatCard('In Transit', DUMMY_ANALYTICS.overview.inTransit, 'map-outline', '#FFFBEB', '#F59E0B')}
                    {renderStatCard('Maintenance', DUMMY_ANALYTICS.overview.maintenance, 'build-outline', '#FEF2F2', '#EF4444')}
                </View>

                {/* Revenue Card */}
                <View style={styles.revenueCard}>
                    <View style={styles.revenueHeader}>
                        <Text style={styles.revenueLabel}>Total Monthly Revenue</Text>
                        <Ionicons name="trending-up-outline" size={24} color="#10B981" />
                    </View>
                    <Text style={styles.revenueAmount}>{DUMMY_ANALYTICS.overview.totalRevenue}</Text>
                    <Text style={styles.revenueSubtext}>+12.5% from last month</Text>
                </View>

                {/* Weekly Performance Bar Chart (Mocked) */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Weekly Performance</Text>
                </View>
                <View style={styles.chartContainer}>
                    {DUMMY_ANALYTICS.weeklyPerformance.map((item, index) => (
                        <View key={index} style={styles.barWrapper}>
                            <Text style={styles.barValue}>{item.value}</Text>
                            <View style={styles.barBackground}>
                                <View style={[styles.barFill, { height: `${item.value}%` }]} />
                            </View>
                            <Text style={styles.barLabel}>{item.day}</Text>
                        </View>
                    ))}
                </View>

                {/* Top Regions List */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Top Regions</Text>
                </View>
                <View style={styles.regionsContainer}>
                    {DUMMY_ANALYTICS.topRegions.map((region, index) => {
                        const maxCount = Math.max(...DUMMY_ANALYTICS.topRegions.map(r => r.count));
                        const widthPercent = (region.count / maxCount) * 100;
                        
                        return (
                            <View key={index} style={styles.regionRow}>
                                <View style={styles.regionInfo}>
                                    <Text style={styles.regionName}>{region.name}</Text>
                                    <Text style={styles.regionCount}>{region.count} trucks</Text>
                                </View>
                                <View style={styles.progressBackground}>
                                    <View style={[styles.progressFill, { width: `${widthPercent}%`, backgroundColor: region.color }]} />
                                </View>
                            </View>
                        );
                    })}
                </View>

                {/* Bottom Spacer for the custom tab bar */}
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
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.text,
    },
    headerSubtitle: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    headerIcon: {
        width: 45,
        height: 45,
        borderRadius: 12,
        backgroundColor: '#F8F9FE',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    notificationDot: {
        position: 'absolute',
        top: 10,
        right: 12,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF6B8B',
        zIndex: 1,
        borderWidth: 1.5,
        borderColor: '#F8F9FE',
    },
    scrollContent: {
        paddingTop: 10,
    },
    filtersContainer: {
        paddingHorizontal: 20,
        marginBottom: 20,
        gap: 10,
    },
    filterBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
        marginRight: 10,
    },
    filterBadgeActive: {
        backgroundColor: Colors.primary,
    },
    filterText: {
        fontSize: 14,
        color: Colors.textSecondary,
        fontWeight: '600',
    },
    filterTextActive: {
        color: '#FFFFFF',
    },
    sectionHeader: {
        paddingHorizontal: 20,
        marginBottom: 15,
        marginTop: 10,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 15,
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    statCard: {
        width: (width - 45) / 2,
        padding: 16,
        borderRadius: 20,
        marginBottom: 15,
        marginHorizontal: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    statIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 4,
    },
    statTitle: {
        fontSize: 13,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    revenueCard: {
        marginHorizontal: 20,
        backgroundColor: Colors.secondary,
        borderRadius: 20,
        padding: 24,
        marginBottom: 25,
        shadowColor: Colors.secondary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
    revenueHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    revenueLabel: {
        color: '#94A3B8',
        fontSize: 14,
        fontWeight: '500',
    },
    revenueAmount: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    revenueSubtext: {
        color: '#10B981',
        fontSize: 14,
        fontWeight: '600',
    },
    chartContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        paddingHorizontal: 20,
        height: 180,
        marginBottom: 30,
        backgroundColor: '#FFFFFF',
    },
    barWrapper: {
        alignItems: 'center',
        flex: 1,
    },
    barValue: {
        fontSize: 10,
        color: Colors.textSecondary,
        marginBottom: 8,
        fontWeight: '600',
    },
    barBackground: {
        width: 12,
        height: 120,
        backgroundColor: '#F1F5F9',
        borderRadius: 6,
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    barFill: {
        width: '100%',
        backgroundColor: Colors.primary,
        borderRadius: 6,
    },
    barLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 8,
        fontWeight: '500',
    },
    regionsContainer: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    regionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    regionInfo: {
        width: 100,
    },
    regionName: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 4,
    },
    regionCount: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
    progressBackground: {
        flex: 1,
        height: 8,
        backgroundColor: '#F1F5F9',
        borderRadius: 4,
        marginLeft: 10,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 4,
    },
});

export default TruckMitrOverviewScreen;
