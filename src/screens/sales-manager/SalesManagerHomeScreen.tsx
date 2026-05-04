import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    Image,
    ScrollView,
    Dimensions,
    StatusBar,
    Modal,
    Pressable,
    Linking,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { Colors } from '../../theme/colors';
import { useAppDispatch, useAppSelector } from '../../store';
import { useResponsiveScale } from '../../hooks/responsive';

const { width } = Dimensions.get('window');

// ─── Mock Data ───────────────────────────────────────────────────────────────

const STATS = [
    {
        id: '1',
        label: 'Total Revenue',
        value: '₹57,500',
        trend: '+12.5%',
        icon: 'cash',
        color: '#3B82F6',
        bg: '#EFF6FF',
        borderColor: '#DBEAFE'
    },
    {
        id: '2',
        label: 'Active Loads',
        value: '0',
        trend: '0%',
        icon: 'cube',
        color: '#F59E0B',
        bg: '#FFFBEB',
        borderColor: '#FEF3C7'
    },
    {
        id: '3',
        label: 'Completed Deliveries',
        value: '0',
        trend: '0%',
        icon: 'checkmark-circle',
        color: '#10B981',
        bg: '#F0FDF4',
        borderColor: '#DCFCE7'
    },
    {
        id: '4',
        label: 'Avg Delivery Time',
        value: '3.2 days',
        trend: '-5%',
        icon: 'time',
        color: '#8B5CF6',
        bg: '#F5F3FF',
        borderColor: '#EDE9FE'
    }
];

const RECENT_SHIPPERS = [
    { id: 'TM2602BRSH29463', name: 'Nandani', location: 'Goa', time: 'Feb 26, 2026, 12:19 PM', avatar: 'https://randomuser.me/api/portraits/women/1.jpg', mobile_number: '+919876543210' },
    { id: 'TM2602BRSH29464', name: 'Ravi Shipper', location: 'Uttar Pradesh', time: 'Feb 25, 2026, 2:37 PM', avatar: 'https://randomuser.me/api/portraits/men/2.jpg', mobile_number: '+919876543211' },
    { id: 'TM2602BRSH29465', name: 'Gagan', location: 'Bihar', time: 'Feb 23, 2026, 7:42 PM', avatar: 'https://randomuser.me/api/portraits/men/3.jpg', mobile_number: '+919876543212' },
    { id: 'TM2602BRSH29466', name: 'Lalit Lamba', location: 'N/A', time: 'Feb 19, 2026, 11:18 AM', avatar: 'https://randomuser.me/api/portraits/men/4.jpg', mobile_number: '+919876543213' },
    { id: 'TM2602BRSH29467', name: 'Chandu chotala', location: 'Uttar Pradesh', time: 'Feb 18, 2026, 3:14 PM', avatar: 'https://randomuser.me/api/portraits/men/5.jpg', mobile_number: '+919876543214' },
];

const RECENT_TRUCKERS = [
    { id: 'TM2602UPTR30017', name: 'Vignesh P', location: 'Bihar', time: 'Feb 24, 2026, 1:17 PM', avatar: 'https://randomuser.me/api/portraits/men/10.jpg', mobile_number: '+919876543215' },
    { id: 'TM2602UPTR30018', name: 'Kunal Gadri', location: 'Bihar', time: 'Feb 24, 2026, 1:17 PM', avatar: 'https://randomuser.me/api/portraits/men/11.jpg', mobile_number: '+919876543216' },
    { id: 'TM2602UPTR30015', name: 'Abhishek Chaudhari', location: 'Bihar', time: 'Feb 24, 2026, 1:17 PM', avatar: 'https://randomuser.me/api/portraits/men/12.jpg', mobile_number: '+919876543217' },
    { id: 'TM2602UPTR30001', name: 'Dharmendra Upadhyay', location: 'Bihar', time: 'Feb 24, 2026, 12:55 PM', avatar: 'https://randomuser.me/api/portraits/men/13.jpg', mobile_number: '+919876543218' },
    { id: 'TM2602UPTR30415', name: 'Transport Testing', location: 'Chhattisgarh', time: 'Feb 23, 2026, 7:04 PM', avatar: 'https://randomuser.me/api/portraits/men/14.jpg', mobile_number: '+919876543219' },
];

const RECENT_LOADS = [
    {
        id: 'TMLD000002',
        status: 'in-transit',
        location: '102, Uttar Pradesh 201309 → D/239A, Uttar Pradesh 201309',
        pickupDate: '2026-02-26',
        price: '₹2,500'
    },
    {
        id: 'TMLD000001',
        status: 'in_progress',
        location: 'C104, Uttar Pradesh 201309 → J8CX+8F5, Uttar Pradesh 201020',
        pickupDate: '2026-02-25',
        price: '₹55,000',
        company: 'TRUCKMITR CORPORATE SERVICES PRIVATE LIMITED'
    }
];

const CallBottomSheet = ({ visible, onClose, item, navigation }: { visible: boolean, onClose: () => void, item: any, navigation: any }) => {
    const handleManualCall = () => {
        if (item?.mobile_number) {
            Linking.openURL(`tel:${item.mobile_number}`).then(() => {
                onClose();
            }).catch(() => {
                Alert.alert('Error', 'Unable to open dialer');
            });
        } else {
            Alert.alert('Error', 'Contact number not available');
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <Pressable style={styles.modalOverlay} onPress={onClose}>
                <View style={styles.bottomSheetContainer}>
                    <View style={styles.sheetHandle} />
                    <View style={styles.sheetHeader}>
                        <Text style={styles.sheetTitle}>Contact Person</Text>
                        <Text style={styles.sheetSubtitle}>Choose how you want to call {item?.name}</Text>
                    </View>

                    <TouchableOpacity
                        style={styles.callOption}
                        onPress={() => {
                            onClose();
                            // Placeholder for IVR - could navigate to a call feedback screen
                            console.log('Initiating IVR call to', item?.name);
                        }}
                    >
                        <View style={[styles.callIconBox, { backgroundColor: '#EFF6FF' }]}>
                            <Ionicons name="headset" size={24} color="#3B82F6" />
                        </View>
                        <View style={styles.callOptionInfo}>
                            <Text style={styles.callOptionTitle}>IVR Call</Text>
                            <Text style={styles.callOptionSub}>Automated connection through system</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.callOption} onPress={handleManualCall}>
                        <View style={[styles.callIconBox, { backgroundColor: '#F0FDF4' }]}>
                            <Ionicons name="call" size={24} color="#10B981" />
                        </View>
                        <View style={styles.callOptionInfo}>
                            <Text style={styles.callOptionTitle}>Manual Call</Text>
                            <Text style={styles.callOptionSub}>Directly call using your phone dialer</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </Pressable>
        </Modal>
    );
};

// ─── Main Component ──────────────────────────────────────────────────────────

const SalesManagerHomeScreen = ({ navigation }: any) => {
    const { user } = useAppSelector(state => state.auth);
    const { windowWidth, scale } = useResponsiveScale();
    const [activeTab, setActiveTab] = useState<'shippers' | 'truckers'>('shippers');
    const [callModalVisible, setCallModalVisible] = useState(false);
    const [selectedItem, setSelectedItem] = useState<any>(null);

    const Header = () => (
        <View style={styles.header}>
            <View style={styles.headerLeft}>
                <View style={styles.avatarContainer}>
                    <Image
                        source={{ uri: 'https://randomuser.me/api/portraits/men/85.jpg' }}
                        style={styles.avatar}
                    />
                    <View style={styles.onlineBadge} />
                </View>
                <View style={styles.nameContainer}>
                    <Text style={styles.greeting}>Good Morning,</Text>
                    <Text style={styles.userName}>{user?.name || 'Agent'}</Text>
                </View>
            </View>
            <TouchableOpacity style={styles.notificationBtn}>
                <Ionicons name="notifications-outline" size={24} color="#1E293B" />
                <View style={styles.notiCount}><Text style={styles.notiCountText}>3</Text></View>
            </TouchableOpacity>
        </View>
    );

    const renderRecentPerson = (item: any) => (
        <TouchableOpacity
            key={item.id}
            style={styles.personRow}
            onPress={() => {
                // Navigate to profile if needed
            }}
        >
            <View style={styles.personInfoLeft}>
                <View style={styles.avatarMiniContainer}>
                    <Image
                        source={{ uri: item.avatar }}
                        style={styles.avatarMini}
                    />
                    <View style={styles.activeStatusDot} />
                </View>
                <View style={styles.personNameContainer}>
                    <Text style={styles.personNameText}>{item.name}</Text>
                    <Text style={styles.personIdText}>{item.id}</Text>
                    <View style={styles.personMetaRow}>
                        <Ionicons name="location-outline" size={12} color="#94A3B8" />
                        <Text style={styles.personMetaText}>{item.location}  •  {item.time}</Text>
                    </View>
                </View>
            </View>
            <View style={styles.personActionButtons}>
                <TouchableOpacity
                    style={styles.actionCallBtn}
                    onPress={() => {
                        setSelectedItem(item);
                        setCallModalVisible(true);
                    }}
                >
                    <Ionicons name="call" size={18} color="#10B981" />
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.viewEyeBtn}
                    onPress={() => {
                        if (activeTab === 'truckers') {
                            navigation.navigate('TransporterProfile', { transporterData: item });
                        } else {
                            navigation.navigate('ShipperProfile', { shipperData: item });
                        }
                    }}
                >
                    <Ionicons name="eye-outline" size={18} color="#94A3B8" />
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );

    const renderLoadActivity = (load: typeof RECENT_LOADS[0]) => (
        <View key={load.id} style={styles.loadActivityCard}>
            <View style={styles.loadActivityHeader}>
                <View style={styles.loadIdBadge}>
                    <Text style={styles.loadIdText}>{load.id}</Text>
                    <View style={[styles.statusTag, { backgroundColor: load.status === 'in-transit' ? '#F0F9FF' : '#F8FAFC' }]}>
                        <Text style={[styles.statusTagText, { color: load.status === 'in-transit' ? '#0EA5E9' : '#64748B' }]}>
                            {load.status.replace('_', ' ')}
                        </Text>
                    </View>
                </View>
                <Text style={styles.loadActivityPrice}>{load.price}</Text>
            </View>
            <Text style={styles.loadActivityLocation} numberOfLines={2}>{load.location}</Text>
            <View style={styles.loadActivityFooter}>
                <Text style={styles.loadActivityDate}>Pickup: {load.pickupDate}</Text>
                {load.company && <Text style={styles.loadActivityCompany}>{load.company}</Text>}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />
            <Header />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Dashboard Stats */}
                <View style={styles.statsScrollContainer}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.statsRow}
                    >
                        {STATS.map(item => (
                            <TouchableOpacity
                                key={item.id}
                                style={[styles.statCard, { backgroundColor: item.bg, borderColor: item.borderColor }]}
                            >
                                <View style={[styles.statIconBox, { backgroundColor: item.color }]}>
                                    <Ionicons name={item.icon as any} size={18} color="#FFF" />
                                </View>
                                <View>
                                    <Text style={styles.statValue}>{item.value}</Text>
                                    <Text style={styles.statLabel}>{item.label}</Text>
                                </View>
                                <View style={[styles.statTrend, { backgroundColor: item.trend.startsWith('+') ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)' }]}>
                                    <Ionicons
                                        name={item.trend.startsWith('+') ? "trending-up" : "trending-down"}
                                        size={12}
                                        color={item.trend.startsWith('+') ? "#10B981" : "#EF4444"}
                                    />
                                    <Text style={[styles.trendText, { color: item.trend.startsWith('+') ? "#10B981" : "#EF4444" }]}>
                                        {item.trend}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Analytics Section */}
                <View style={styles.analyticsSection}>
                    <View style={styles.analyticsCard}>
                        <View style={styles.chartHeaderRow}>
                            <Text style={styles.chartTitleMain}>Sales Growth Overview</Text>
                            <TouchableOpacity style={styles.timeDropdown}>
                                <Text style={styles.timeDropdownText}>This year</Text>
                                <Ionicons name="chevron-down" size={14} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.chartValueRow}>
                            <Text style={styles.chartMainValue}>701.34k</Text>
                            <View style={styles.chartTrendBadge}>
                                <Text style={styles.chartTrendValue}>+14.5%</Text>
                                <Ionicons name="arrow-up" size={12} color="#10B981" />
                            </View>
                        </View>
                        <View style={styles.chartSubLabelRow}>
                            <Text style={styles.chartSubLabel}>total revenue</Text>
                        </View>

                        <View style={styles.chartContainer}>
                            {/* Vertical Highlight Band for Apr */}
                            <View style={[styles.chartActiveBand, { left: (width - 50) * 0.47, height: 140, top: 20 }]} />

                            <LineChart
                                data={{
                                    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
                                    datasets: [{
                                        data: [15, 42, 28, 18, 45, 30, 25],
                                        color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                                        strokeWidth: 3
                                    }]
                                }}
                                width={windowWidth - 40}

                                height={180}
                                chartConfig={{
                                    backgroundColor: "#ffffff",
                                    backgroundGradientFrom: "#ffffff",
                                    backgroundGradientTo: "#ffffff",
                                    decimalPlaces: 0,
                                    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                                    labelColor: (opacity = 1) => `rgba(148, 163, 184, ${opacity})`,
                                    style: {
                                        borderRadius: 16
                                    },
                                    propsForDots: {
                                        r: "4",
                                        strokeWidth: "2",
                                        stroke: "#fff"
                                    },
                                    propsForBackgroundLines: {
                                        strokeDasharray: "", // solid lines
                                        stroke: "#F1F5F9"
                                    },
                                    fillShadowGradient: "#3B82F6",
                                    fillShadowGradientOpacity: 0.1,
                                    propsForLabels: {
                                        fontSize: 10,
                                        fontWeight: '600'
                                    }
                                }}
                                bezier
                                style={{
                                    marginVertical: 8,
                                    borderRadius: 16,
                                    paddingRight: 50,
                                    marginLeft: 45,
                                }}
                                withInnerLines={true}
                                withOuterLines={false}
                                withVerticalLines={false}
                                withHorizontalLines={true}
                                segments={4}
                                formatYLabel={(yValue) => `${yValue}₹`}
                                getDotColor={(dataPoint, index) => index === 3 ? '#3B82F6' : '#3B82F6'}
                            />

                            {/* Selected Point Tooltip Mockup */}
                            <View style={[styles.chartTooltip, { left: '48%', top: '40%' }]}>
                                <Text style={styles.tooltipText}>₹37,420</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.analyticsCard}>
                        <View style={styles.chartHeaderRow}>
                            <Text style={styles.chartTitleMain}>Top Performing Routes</Text>
                            <TouchableOpacity style={styles.timeDropdown}>
                                <Text style={styles.timeDropdownText}>Monthly</Text>
                                <Ionicons name="filter" size={14} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <BarChart
                            data={{
                                labels: ["D-A", "P-H", "M-J", "B-C", "K-P"],
                                datasets: [{
                                    data: [85, 62, 45, 38, 30]
                                }]
                            }}
                            width={windowWidth - 40}
                            height={160}
                            yAxisLabel=""
                            yAxisSuffix=""
                            chartConfig={{
                                backgroundColor: "#ffffff",
                                backgroundGradientFrom: "#ffffff",
                                backgroundGradientTo: "#ffffff",
                                decimalPlaces: 0,
                                color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                                labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
                                style: { borderRadius: 16 },
                                barPercentage: 0.6,
                                propsForBackgroundLines: {
                                    strokeDasharray: "5 5",
                                    stroke: "#E2E8F0"
                                },
                                propsForLabels: {
                                    fontSize: 10,
                                }
                            }}
                            style={{
                                marginVertical: 10,
                                borderRadius: 16,
                                paddingRight: 45,
                                marginLeft: -20,
                            }}
                            showValuesOnTopOfBars={true}
                            fromZero={true}
                            withInnerLines={true}
                        />
                        <Text style={styles.yAxisTitle}>Loads</Text>

                        <View style={styles.routeDetailsList}>
                            {[
                                { from: 'Delhi', to: 'Agra', vol: '85 Loads', trend: '+12%', color: '#3B82F6' },
                                { from: 'Pune', to: 'Haryana', vol: '62 Loads', trend: '+5%', color: '#10B981' },
                                { from: 'Mumbai', to: 'Jaipur', vol: '45 Loads', trend: '+18%', color: '#F59E0B' }
                            ].map((route, idx) => (
                                <View key={idx} style={styles.routeItemRow}>
                                    <View style={[styles.routeIndicator, { backgroundColor: route.color }]} />
                                    <View style={styles.routeInfo}>
                                        <Text style={styles.routeText}>{route.from} → {route.to}</Text>
                                        <Text style={styles.routeVolText}>{route.vol}</Text>
                                    </View>
                                    <View style={styles.routeTrendBadge}>
                                        <Text style={styles.routeTrendText}>{route.trend}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>

                {/* Tabbed Recent Activity Section */}
                <View style={styles.tabbedContainer}>
                    <View style={styles.tabCard}>
                        {/* Custom Tab Switcher */}
                        <View style={styles.tabHeaderRow}>
                            <View style={styles.tabPillContainer}>
                                <TouchableOpacity
                                    style={[styles.tabPill, activeTab === 'shippers' && styles.tabPillActive]}
                                    onPress={() => setActiveTab('shippers')}
                                >
                                    <Ionicons
                                        name={activeTab === 'shippers' ? "person" : "person-outline"}
                                        size={16}
                                        color={activeTab === 'shippers' ? "#FFF" : "#64748B"}
                                    />
                                    <Text style={[styles.tabPillText, activeTab === 'shippers' && styles.tabPillTextActive]}>Shippers</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.tabPill, activeTab === 'truckers' && styles.tabPillActive]}
                                    onPress={() => setActiveTab('truckers')}
                                >
                                    <Ionicons
                                        name={activeTab === 'truckers' ? "bus" : "bus-outline"}
                                        size={16}
                                        color={activeTab === 'truckers' ? "#FFF" : "#64748B"}
                                    />
                                    <Text style={[styles.tabPillText, activeTab === 'truckers' && styles.tabPillTextActive]}>Truckers</Text>
                                </TouchableOpacity>
                            </View>
                            <TouchableOpacity
                                onPress={() => navigation.navigate(activeTab === 'shippers' ? 'SalesShippers' : 'SalesTruckers')}
                                style={styles.viewAllTabBtn}
                            >
                                <Text style={styles.viewAllMini}>View All</Text>
                                <Ionicons name="arrow-forward" size={14} color="#3B82F6" />
                            </TouchableOpacity>
                        </View>

                        {/* Conditional List Rendering */}
                        <View style={styles.tabContentArea}>
                            {activeTab === 'shippers' ? (
                                <View>
                                    {RECENT_SHIPPERS.slice(0, 5).map(renderRecentPerson)}
                                </View>
                            ) : (
                                <View>
                                    {RECENT_TRUCKERS.slice(0, 5).map(renderRecentPerson)}
                                </View>
                            )}
                        </View>
                    </View>
                </View>

                {/* Recent Load Activities */}
                <View style={styles.sectionHeadingRow}>
                    <Text style={styles.sectionHeadingTitle}>Recent Load Activities</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('SalesShipment')}>
                        <Text style={styles.viewAllMini}>View All</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.loadActivitiesList}>
                    {RECENT_LOADS.map(renderLoadActivity)}
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            <CallBottomSheet
                visible={callModalVisible}
                onClose={() => setCallModalVisible(false)}
                item={selectedItem}
                navigation={navigation}
            />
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
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#F1F5F9',
    },
    onlineBadge: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#10B981',
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    nameContainer: {
        marginLeft: 15,
    },
    greeting: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    userName: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B',
    },
    notificationBtn: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#F8FAFC',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    notiCount: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#EF4444',
        width: 16,
        height: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: '#FFFFFF',
    },
    notiCountText: {
        color: '#FFF',
        fontSize: 9,
        fontWeight: '800',
    },
    scrollContent: {
        paddingTop: 10,
    },
    statsScrollContainer: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 16,
    },
    statsRow: {
        paddingHorizontal: 16,
        gap: 12,
    },
    statCard: {
        width: 140,
        padding: 12,
        borderRadius: 20,
        borderWidth: 1,
        position: 'relative',
        overflow: 'hidden',
    },
    statIconBox: {
        width: 32,
        height: 32,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    statValue: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 2,
    },
    statLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#64748B',
    },
    statTrend: {
        position: 'absolute',
        top: 12,
        right: 12,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        gap: 2,
    },
    trendText: {
        fontSize: 9,
        fontWeight: '700',
    },
    analyticsSection: {
        flexDirection: 'column',
        paddingHorizontal: 15,
        gap: 15,
        marginBottom: 25,
    },
    analyticsCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#1E293B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 12,
        elevation: 3,
    },
    chartHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    chartTitleMain: {
        fontSize: 14,
        fontWeight: '700',
        color: '#64748B',
    },
    timeDropdown: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        gap: 6,
    },
    timeDropdownText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#475569',
    },
    chartValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 4,
    },
    chartMainValue: {
        fontSize: 28,
        fontWeight: '800',
        color: '#1E293B',
    },
    chartTrendBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0FDF4',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        gap: 2,
    },
    chartTrendValue: {
        fontSize: 11,
        fontWeight: '700',
        color: '#10B981',
    },
    chartSubLabelRow: {
        marginBottom: 10,
    },
    chartSubLabel: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
    },
    chartContainer: {
        position: 'relative',
        alignItems: 'center',
        marginTop: 10,
    },
    chartActiveBand: {
        position: 'absolute',
        width: 40,
        backgroundColor: 'rgba(59, 130, 246, 0.15)',
        borderRadius: 8,
        zIndex: 0,
    },
    yAxisTitle: {
        position: 'absolute',
        left: -5,
        top: '45%',
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '700',
        transform: [{ rotate: '-90deg' }],
    },
    chartTooltip: {
        position: 'absolute',
        backgroundColor: '#3B82F6',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        zIndex: 10,
    },
    tooltipText: {
        color: '#FFF',
        fontSize: 11,
        fontWeight: '700',
    },
    analyticsTitle: {
        fontSize: 12,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 15,
    },
    barVisualContainer: {
        flexDirection: 'row',
        height: 80,
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        paddingHorizontal: 5,
    },
    barVisual: {
        width: 14,
        borderRadius: 4,
    },
    barLabelsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        paddingHorizontal: 0,
    },
    barRouteLabel: {
        fontSize: 8,
        fontWeight: '700',
        color: '#94A3B8',
        width: 40,
        textAlign: 'center',
    },
    routeDetailsList: {
        marginTop: 15,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        paddingTop: 15,
        gap: 12,
    },
    routeItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 4,
    },
    routeIndicator: {
        width: 4,
        height: 20,
        borderRadius: 2,
        marginRight: 10,
    },
    routeInfo: {
        flex: 1,
    },
    routeText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#1E293B',
    },
    routeVolText: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '500',
        marginTop: 2,
    },
    routeTrendBadge: {
        backgroundColor: '#F0FDF4',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    routeTrendText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#10B981',
    },
    tabbedContainer: {
        paddingHorizontal: 15,
        marginBottom: 25,
    },
    tabCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#1E293B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 10,
        elevation: 3,
    },
    tabHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    tabPillContainer: {
        flexDirection: 'row',
        backgroundColor: '#F8FAFC',
        padding: 4,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    tabPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 10,
        gap: 6,
    },
    tabPillActive: {
        backgroundColor: '#3B82F6',
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 2,
    },
    tabPillText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748B',
    },
    tabPillTextActive: {
        color: '#FFFFFF',
    },
    viewAllTabBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    tabContentArea: {
        minHeight: 200,
    },
    viewAllMini: {
        fontSize: 10,
        color: '#3B82F6',
        fontWeight: '700',
    },
    personRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F8FAFC',
    },
    personInfoLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatarMiniContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
        position: 'relative',
        marginRight: 12,
    },
    avatarMini: {
        width: '100%',
        height: '100%',
        borderRadius: 12,
    },
    activeStatusDot: {
        position: 'absolute',
        bottom: -2,
        right: -2,
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#10B981',
        borderWidth: 2,
        borderColor: '#FFF',
    },
    personNameContainer: {
        flex: 1,
    },
    personNameText: {
        fontSize: 13,
        fontWeight: '800',
        color: '#1E293B',
    },
    personIdText: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '600',
    },
    personMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    personMetaText: {
        fontSize: 9,
        color: '#64748B',
        marginLeft: 4,
        fontWeight: '500',
    },
    personActionButtons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    actionCallBtn: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: '#F0FDF4',
        alignItems: 'center',
        justifyContent: 'center',
    },
    viewEyeBtn: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: '#F8FAFC',
        alignItems: 'center',
        justifyContent: 'center',
    },
    sectionHeadingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    sectionHeadingTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1E293B',
    },
    loadActivitiesList: {
        paddingHorizontal: 20,
    },
    loadActivityCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    loadActivityHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 10,
    },
    loadIdBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    loadIdText: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1E293B',
    },
    statusTag: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    statusTagText: {
        fontSize: 10,
        fontWeight: '800',
        textTransform: 'lowercase',
    },
    loadActivityPrice: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1E293B',
    },
    loadActivityLocation: {
        fontSize: 12,
        color: '#475569',
        lineHeight: 18,
        marginBottom: 12,
    },
    loadActivityFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F8FAFC',
        paddingTop: 10,
    },
    loadActivityDate: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '600',
    },
    loadActivityCompany: {
        fontSize: 9,
        color: '#64748B',
        fontWeight: '700',
        textTransform: 'uppercase',
        flex: 1,
        textAlign: 'right',
        marginLeft: 10,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    bottomSheetContainer: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 40,
    },
    sheetHandle: {
        width: 40,
        height: 5,
        backgroundColor: '#E2E8F0',
        borderRadius: 10,
        alignSelf: 'center',
        marginBottom: 20,
    },
    sheetHeader: {
        marginBottom: 24,
    },
    sheetTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 4,
    },
    sheetSubtitle: {
        fontSize: 13,
        color: '#64748B',
    },
    callOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    callIconBox: {
        width: 50,
        height: 50,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    callOptionInfo: {
        flex: 1,
        marginLeft: 16,
    },
    callOptionTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 2,
    },
    callOptionSub: {
        fontSize: 12,
        color: '#64748B',
    },
    cancelBtn: {
        marginTop: 12,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
    },
    cancelBtnText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#475569',
    },
});

export default SalesManagerHomeScreen;
