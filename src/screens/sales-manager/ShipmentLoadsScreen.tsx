import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    TextInput,
    StatusBar,
    Dimensions,
    ScrollView,
    Vibration,
    Modal,
    Linking,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';
import { useAppSelector } from '../../store';

const { width } = Dimensions.get('window');

// ─── Mock Data ───────────────────────────────────────────────────────────────

const SHIPMENT_STATS = [
    { label: 'Total Loads', value: '124', trend: '+12%', color: '#3B82F6', icon: 'cube' },
    { label: 'Pending', value: '18', trend: '-5%', color: '#F59E0B', icon: 'time' },
    { label: 'Confirmed', value: '45', trend: '+8%', color: '#10B981', icon: 'checkmark-circle' },
    { label: 'In-Transit', value: '61', trend: '+15%', color: '#8B5CF6', icon: 'bus' },
];

const MOCK_LOADS = [
    {
        id: 'TMLD000002',
        shipper: 'Nandani',
        tmId: 'TM2602DLSH30018',
        date: '26/02/26',
        time: '15:54:00',
        status: 'IN-TRANSIT',
        price: '₹25,00,00,000',
        pickup: '102, C Block Road, B Block, Sector 65, Noida, Uttar Pradesh 201309, India',
        pickupExact: 'B block , sector 65, Noida',
        delivery: 'D/239A, Chhajarsi Colony, Sector 63, Noida, Uttar Pradesh 201309, India',
        dropExact: 'Sector 63, Noida',
        material: 'Acids',
        qty: '25 (Tonnes)',
        bodyType: 'Tanker Body',
        vehicleType: 'Heavy Truck',
        pickupDate: '26/02/26',
        advancePrice: '₹15,00,00,000',
        settledPrice: '₹20,00,00,000',
        bids: 1
    },
    {
        id: 'TMLD000001',
        shipper: 'Ravi Shipper',
        tmId: 'TM2602DLSH30019',
        date: '25/02/26',
        time: '18:11:00',
        status: 'IN_PROGRESS',
        price: '₹40,000',
        pickup: 'C104, C Block, Sector 65, Noida, Uttar Pradesh 201309, India',
        pickupExact: 'C block , sector 65, Noida',
        delivery: 'J8CX+8F5, Gali Number 12, Partap Vihar, Khora Colony, Sector 62A, Noida, Uttar Pradesh 201020, India',
        dropExact: 'A block, sector 62, Noida',
        material: 'Heavy Equipment',
        qty: '10 (Tonnes)',
        bodyType: 'Open Body',
        vehicleType: 'Tankers',
        pickupDate: '25/02/26',
        advancePrice: '₹44,000',
        settledPrice: '₹55,000',
        bids: 1
    },
];

// ─── Components ─────────────────────────────────────────────────────────────

// ─── Shared Components ───────────────────────────────────────────────────────

const CallBottomSheet = ({ visible, onClose, item }: any) => {
    if (!item) return null;

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <View style={styles.bottomSheetContainer}>
                    <View style={styles.sheetHandle} />
                    <View style={styles.sheetHeader}>
                        <Text style={styles.sheetTitle}>Contact Support</Text>
                        <Text style={styles.sheetSubtitle}>Choose how you want to reach {item.shipper || 'this party'}</Text>
                    </View>

                    <TouchableOpacity
                        style={styles.callOption}
                        onPress={() => {
                            onClose();
                            console.log('Initiating IVR call to', item.shipper);
                        }}
                    >
                        <View style={[styles.callIconBox, { backgroundColor: '#EFF6FF' }]}>
                            <Ionicons name="headset-outline" size={24} color="#3B82F6" />
                        </View>
                        <View style={styles.callOptionInfo}>
                            <Text style={styles.callOptionTitle}>IVR Call</Text>
                            <Text style={styles.callOptionSub}>Automated system-recorded call</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.callOption}
                        onPress={() => {
                            onClose();
                            const phone = '9876543210'; // Fallback or from item
                            Linking.openURL(`tel:${phone}`);
                        }}
                    >
                        <View style={[styles.callIconBox, { backgroundColor: '#F0FDF4' }]}>
                            <Ionicons name="call-outline" size={24} color="#10B981" />
                        </View>
                        <View style={styles.callOptionInfo}>
                            <Text style={styles.callOptionTitle}>Manual Call</Text>
                            <Text style={styles.callOptionSub}>Call directly using your mobile network</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </Modal>
    );
};

const LoadCard = ({ item, navigation, onCallPress }: any) => (
    <View style={styles.loadCard}>
        <View style={styles.cardTopRow}>
            <View style={styles.idSection}>
                <View style={styles.loadIconBox}>
                    <Ionicons name="cube-outline" size={20} color="#3B82F6" />
                </View>
                <View>
                    <View style={styles.idBadgeRow}>
                        <Text style={styles.loadIdText}>{item.id}</Text>
                        <View style={[styles.statusBadge, { backgroundColor: item.status === 'IN-TRANSIT' ? '#E0F2FE' : '#FEF3C7' }]}>
                            <Text style={[styles.statusText, { color: item.status === 'IN-TRANSIT' ? '#0284C7' : '#D97706' }]}>{item.status}</Text>
                        </View>
                    </View>
                    <Text style={styles.shipperText}>{item.shipper}  •  {item.date}</Text>
                </View>
            </View>
            <View style={styles.priceSection}>
                <Text style={styles.priceLabel}>PRICE</Text>
                <Text style={styles.priceValue}>{item.price}</Text>
            </View>
        </View>

        <View style={styles.locationContainer}>
            <View style={styles.locationRow}>
                <View style={[styles.locIcon, { backgroundColor: '#3B82F6' }]}>
                    <Ionicons name="location" size={12} color="#FFF" />
                </View>
                <View style={styles.locTextContent}>
                    <Text style={styles.locLabel}>Pickup Location</Text>
                    <Text style={styles.locValue} numberOfLines={2}>{item.pickup}</Text>
                </View>
            </View>
            <View style={styles.locationRow}>
                <View style={[styles.locIcon, { backgroundColor: '#10B981' }]}>
                    <Ionicons name="location" size={12} color="#FFF" />
                </View>
                <View style={styles.locTextContent}>
                    <Text style={styles.locLabel}>Delivery Location</Text>
                    <Text style={styles.locValue} numberOfLines={2}>{item.delivery}</Text>
                </View>
            </View>
        </View>

        <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>MATERIAL TYPE</Text>
                <Text style={styles.detailValue}>{item.material}</Text>
            </View>
            <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>QTY</Text>
                <Text style={styles.detailValue}>{item.qty}</Text>
            </View>
            <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>PICKUP TIME</Text>
                <Text style={styles.detailValue}>{item.time}</Text>
            </View>
            <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>PICKUP DATE</Text>
                <Text style={styles.detailValue}>{item.pickupDate}</Text>
            </View>
        </View>

        <View style={styles.actionRow}>

            <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={() => navigation.navigate('TruckerBids', { load: item })}
            >
                <Ionicons name="people-outline" size={18} color="#FFF" />
                <Text style={styles.primaryActionText}>View Bids ({item.bids})</Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.secondaryActionBtn}
                onPress={() => navigation.navigate('LoadDetails', { load: item })}
            >
                <Ionicons name="eye-outline" size={18} color="#475569" />
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.secondaryActionBtn, { borderColor: '#10B981' }]}
                onPress={() => onCallPress(item)}
            >
                <Ionicons name="call-outline" size={18} color="#10B981" />
            </TouchableOpacity>
        </View>
    </View>
);

const ShipmentLoadsScreen = ({ navigation }: any) => {
    const { scale } = useResponsiveScale();
    const [search, setSearch] = useState('');
    const [callModalVisible, setCallModalVisible] = useState(false);
    const [selectedItem, setSelectedItem] = useState<any>(null);

    const handleCallPress = (item: any) => {
        setSelectedItem(item);
        setCallModalVisible(true);
        Vibration.vibrate(10);
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Shipment Loads</Text>
                <View style={styles.headerBadge}>
                    <Ionicons name="cube-outline" size={14} color="#3B82F6" />
                    <Text style={styles.headerBadgeText}>LOADS</Text>
                    <View style={styles.dot} />
                    <Text style={styles.headerSubtitle}>Monitor and manage all active load operations</Text>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.statsScrollContainer}
                >
                    {SHIPMENT_STATS.map((stat, index) => (
                        <View key={index} style={[styles.modernStatCard, { backgroundColor: stat.color, borderColor: stat.color }]}>
                            <View style={styles.statInfoMain}>
                                <View style={[styles.statIconContainer, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                                    <Ionicons name={stat.icon as any} size={scale(20)} color="#FFFFFF" />
                                </View>
                                <View style={styles.statLabelColumn}>
                                    <Text style={[styles.modernStatValue, { color: '#FFFFFF' }]}>{stat.value}</Text>
                                    <Text style={[styles.modernStatLabel, { color: 'rgba(255,255,255,0.8)' }]}>{stat.label}</Text>
                                </View>
                            </View>
                            <View style={[styles.modernTrendBadge, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
                                <Ionicons
                                    name={stat.trend.startsWith('+') ? "trending-up" : "trending-down"}
                                    size={10}
                                    color="#FFFFFF"
                                />
                                <Text style={[styles.modernTrendText, { color: '#FFFFFF' }]}>
                                    {stat.trend}
                                </Text>
                            </View>
                        </View>
                    ))}
                </ScrollView>

                <View style={styles.searchSection}>
                    <View style={styles.searchWrapper}>
                        <Ionicons name="search-outline" size={20} color="#94A3B8" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search by load ID, shipper, or location..."
                            placeholderTextColor="#94A3B8"
                            value={search}
                            onChangeText={setSearch}
                        />
                    </View>
                    <TouchableOpacity style={styles.filterBtn}>
                        <Ionicons name="funnel-outline" size={18} color="#475569" />
                        <Text style={styles.filterBtnText}>Filters</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.listContainer}>
                    <View style={styles.listHeaderRow}>
                        <Text style={styles.showingText}>Showing <Text style={{ fontWeight: '800', color: Colors.primary }}>{MOCK_LOADS.length}</Text> Active Loads</Text>
                        <TouchableOpacity style={styles.refreshBtn}>
                            <Ionicons name="refresh" size={14} color="#64748B" />
                        </TouchableOpacity>
                    </View>
                    {MOCK_LOADS.map((item) => (
                        <LoadCard
                            key={item.id}
                            item={item}
                            navigation={navigation}
                            onCallPress={handleCallPress}
                        />
                    ))}
                </View>

                <View style={{ height: 120 }} />
            </ScrollView>

            <CallBottomSheet
                visible={callModalVisible}
                onClose={() => setCallModalVisible(false)}
                item={selectedItem}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        backgroundColor: '#FFF',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#1E293B',
    },
    headerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    headerBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#3B82F6',
        marginLeft: 4,
    },
    dot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: '#94A3B8',
        marginHorizontal: 8,
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    loadCard: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#1E293B',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    cardTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    idSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    loadIconBox: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: '#F0F9FF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    idBadgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    loadIdText: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1E293B',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    statusText: {
        fontSize: 9,
        fontWeight: '800',
    },
    shipperText: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '600',
    },
    priceSection: {
        alignItems: 'flex-end',
    },
    priceLabel: {
        fontSize: 8,
        fontWeight: '700',
        color: '#94A3B8',
        marginBottom: 2,
    },
    priceValue: {
        fontSize: 14,
        fontWeight: '800',
        color: '#3B82F6',
    },
    locationContainer: {
        gap: 12,
        marginBottom: 20,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
        backgroundColor: '#F8FAFC',
        padding: 10,
        borderRadius: 12,
    },
    locIcon: {
        width: 24,
        height: 24,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 2,
    },
    locTextContent: {
        flex: 1,
    },
    locLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: '#3B82F6',
        marginBottom: 4,
    },
    locValue: {
        fontSize: 12,
        fontWeight: '600',
        color: '#1E293B',
        lineHeight: 18,
    },
    detailsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 12,
        marginBottom: 20,
    },
    detailItem: {
        width: '50%',
        marginBottom: 12,
    },
    detailLabel: {
        fontSize: 9,
        fontWeight: '700',
        color: '#94A3B8',
        marginBottom: 4,
    },
    detailValue: {
        fontSize: 12,
        fontWeight: '800',
        color: '#1E293B',
    },
    actionRow: {
        flexDirection: 'row',
        gap: 8,
    },
    primaryActionBtn: {
        flex: 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#3B82F6',
        borderRadius: 10,
        height: 44,
        gap: 6,
    },
    primaryActionText: {
        color: '#FFF',
        fontSize: 13,
        fontWeight: '700',
    },
    secondaryActionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        height: 44,
        gap: 6,
    },
    secondaryActionText: {
        color: '#475569',
        fontSize: 11,
        fontWeight: '700',
    },
    // Modal & Bottom Sheet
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
    // Modern Stats
    statsScrollContainer: {
        paddingHorizontal: 15,
        paddingVertical: 15,
        gap: 12,
    },
    modernStatCard: {
        backgroundColor: '#FFFFFF',
        padding: 10,
        borderRadius: 20,
        minWidth: 140,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#1E293B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 10,
        elevation: 2,
    },
    statIconContainer: {
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    statInfoMain: {
        flexDirection: 'column',
    },
    statLabelColumn: {
        marginBottom: 10,
    },
    modernStatValue: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
    },
    modernStatLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: '#64748B',
        marginTop: 2,
    },
    modernTrendBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
        gap: 4,
    },
    modernTrendText: {
        fontSize: 10,
        fontWeight: '800',
    },
    // Restored Styles
    searchSection: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        alignItems: 'center',
        gap: 8,
        marginBottom: 15,
    },
    searchWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 14,
        color: '#1E293B',
        fontWeight: '500',
    },
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
        gap: 6,
    },
    filterBtnText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#475569',
    },
    listContainer: {
        paddingHorizontal: 15,
    },
    showingText: {
        fontSize: 12,
        color: '#64748B',
    },
    listHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        paddingHorizontal: 2,
    },
    refreshBtn: {
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default ShipmentLoadsScreen;
