import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    Dimensions,
    Vibration,
    Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';

const { width } = Dimensions.get('window');

// ─── Mock Data ───────────────────────────────────────────────────────────────

const MOCK_BIDS = [
    {
        id: 'B001',
        truckerName: 'Nandani Logistics',
        truckerSub: 'Premium Transporter',
        truckerId: 'TM2602GASH30021',
        truckNumber: 'HR55AW6376',
        driverName: 'Gagan Shukla',
        licenseNumber: 'DL142023000567',
        driverPhone: '6394756789',
        price: '₹50,000',
        date: '26 Feb 2026',
        time: '03:12 PM',
        isBestBid: true,
        initial: 'N',
        status: 'Identity Verified'
    },
    {
        id: 'B002',
        truckerName: 'Ravi Roadlines',
        truckerSub: 'Standard Transporter',
        truckerId: 'TM2602GASH99824',
        truckNumber: 'UP14BT8892',
        driverName: 'Ramesh Kumar',
        licenseNumber: 'UP142021000122',
        driverPhone: '9876543210',
        price: '₹52,500',
        date: '26 Feb 2026',
        time: '04:45 PM',
        isBestBid: false,
        initial: 'R',
        status: 'Pending Verification'
    }
];

// ─── Screen Component ────────────────────────────────────────────────────────

const TruckerBidsScreen = ({ navigation, route }: any) => {
    const [selectedBid, setSelectedBid] = useState<any>(null);

    const loadData = route.params?.load || {
        id: 'TMLD000001',
        shipper: 'Ravi Shipper',
        bids: 2,
        pickup: 'Noida, UP',
        delivery: 'Mumbai, MH',
        material: 'Heavy Equipment',
        qty: '10 (Tonnes)',
        price: '₹40,000'
    };

    const BidCard = ({ bid }: any) => (
        <View style={styles.bidCard}>
            {bid.isBestBid && (
                <View style={styles.bestBidBadge}>
                    <Ionicons name="star" size={10} color="#FFF" />
                    <Text style={styles.bestBidText}>LOWEST BID</Text>
                </View>
            )}

            <View style={styles.bidHeader}>
                <View style={[styles.avatarBox, { backgroundColor: bid.isBestBid ? '#3B82F6' : '#6366F1' }]}>
                    <Text style={styles.avatarText}>{bid.initial}</Text>
                </View>
                <View style={styles.bidderMain}>
                    <View style={styles.bidderNameRow}>
                        <Text style={styles.bidderName}>{bid.truckerName}</Text>
                        <Ionicons name="checkmark-circle" size={14} color={bid.isBestBid ? "#3B82F6" : "#94A3B8"} />
                    </View>
                    <Text style={styles.bidderSub}>{bid.truckerSub}</Text>
                    <Text style={styles.bidTimeText}>{bid.date} • {bid.time}</Text>
                </View>
                <View style={styles.bidPriceBox}>
                    <Text style={[styles.bidPriceValue, { color: bid.isBestBid ? '#10B981' : '#1E293B' }]}>{bid.price}</Text>
                    <Text style={styles.bidPriceLabel}>BID PRICE</Text>
                </View>
            </View>

            <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>TRUCKER ID</Text>
                    <Text style={styles.infoValue}>{bid.truckerId}</Text>
                </View>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>TRUCK NO.</Text>
                    <Text style={styles.infoValue}>{bid.truckNumber}</Text>
                </View>
            </View>

            <View style={styles.driverHighlight}>
                <View style={styles.driverIcon}>
                    <Ionicons name="person" size={16} color="#3B82F6" />
                </View>
                <View style={styles.driverInfo}>
                    <Text style={styles.driverNameText}>{bid.driverName}</Text>
                    <Text style={styles.driverSubText}>DL: {bid.licenseNumber}</Text>
                </View>
                <TouchableOpacity
                    style={styles.driverCallBtn}
                    onPress={() => {
                        Vibration.vibrate(10);
                        Linking.openURL(`tel:${bid.driverPhone}`);
                    }}
                >
                    <Ionicons name="call" size={18} color="#FFF" />
                </TouchableOpacity>
            </View>

            <View style={styles.cardActions}>
                <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => navigation.navigate('TransporterProfile', { transporter: bid })}
                >
                    <Text style={styles.secondaryBtnText}>View Profile</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.primaryBtn}>
                    <Text style={styles.primaryBtnText}>Accept Bid</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

            <View style={styles.navBar}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <View style={styles.navTitles}>
                    <Text style={styles.navHeading}>Trucker Bids</Text>
                    <Text style={styles.navSub}>Active competition for {loadData.id}</Text>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPadding}>
                {/* ── Load Summary Card ── */}
                <View style={styles.summaryCard}>
                    <View style={styles.summaryTopRow}>
                        <View style={styles.summaryIcon}>
                            <Ionicons name="cube" size={20} color="#3B82F6" />
                        </View>
                        <View style={styles.summaryIdentity}>
                            <Text style={styles.summaryTitle} numberOfLines={1}>{loadData.shipper}'s Load</Text>
                            <Text style={styles.summaryIdText}>{loadData.id}</Text>
                        </View>
                        <View style={styles.summaryPriceHeader}>
                            <Text style={styles.summaryPriceVal}>{loadData.price}</Text>
                            <Text style={styles.summaryPriceTag}>BUDGET</Text>
                        </View>
                    </View>

                    <View style={styles.summaryRouteContainer}>
                        <View style={styles.routeStep}>
                            <View style={[styles.routeDot, { backgroundColor: '#10B981' }]} />
                            <Text style={styles.routeSummaryText} numberOfLines={1}>{loadData.pickup}</Text>
                        </View>
                        <View style={styles.routeDashedLine} />
                        <View style={styles.routeStep}>
                            <View style={[styles.routeDot, { backgroundColor: '#EF4444' }]} />
                            <Text style={styles.routeSummaryText} numberOfLines={1}>{loadData.delivery}</Text>
                        </View>
                    </View>

                    <View style={styles.summaryBottomStats}>
                        <View style={styles.bottomStatItem}>
                            <Ionicons name="layers-outline" size={12} color="#64748B" />
                            <Text style={styles.bottomStatText}>{loadData.material} • {loadData.qty}</Text>
                        </View>
                        <View style={styles.bottomStatDivider} />
                        <View style={styles.bottomStatItem}>
                            <Ionicons name="people-outline" size={12} color="#64748B" />
                            <Text style={styles.bottomStatText}>{loadData.bids} Bids Available</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.listHeader}>
                    <Text style={styles.listTitle}>All Bids</Text>
                    <TouchableOpacity style={styles.sortBtn}>
                        <Ionicons name="filter" size={14} color="#3B82F6" />
                        <Text style={styles.sortText}>Lowest First</Text>
                    </TouchableOpacity>
                </View>

                {MOCK_BIDS.map(bid => (
                    <BidCard key={bid.id} bid={bid} />
                ))}

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    navBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
    backButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    navTitles: { flex: 1 },
    navHeading: { fontSize: 18, fontWeight: '800', color: '#1E293B' },
    navSub: { fontSize: 11, color: '#94A3B8', fontWeight: '500', marginTop: 2 },
    scrollPadding: { paddingBottom: 40 },

    /* Summary Card */
    summaryCard: { backgroundColor: '#FFF', margin: 16, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#F1F5F9', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
    summaryTopRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 20,
    },
    summaryIdentity: {
        flex: 1,
    },
    summaryIdText: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '700',
        marginTop: 2,
    },
    summaryPriceHeader: {
        alignItems: 'flex-end',
    },
    summaryPriceVal: {
        fontSize: 16,
        fontWeight: '800',
        color: '#3B82F6',
    },
    summaryPriceTag: {
        fontSize: 8,
        fontWeight: '800',
        color: '#94A3B8',
        marginTop: 2,
    },
    summaryIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F0F9FF', alignItems: 'center', justifyContent: 'center' },
    summaryTitle: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
    summaryRouteContainer: {
        gap: 12,
        marginBottom: 20,
    },
    routeStep: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    routeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    routeSummaryText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#475569',
        flex: 1,
    },
    routeDashedLine: {
        width: 1,
        height: 12,
        backgroundColor: '#E2E8F0',
        marginLeft: 3.5,
    },
    summaryBottomStats: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 12,
    },
    bottomStatItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        flex: 1,
        justifyContent: 'center',
    },
    bottomStatText: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '700',
    },
    bottomStatDivider: {
        width: 1,
        height: 16,
        backgroundColor: '#E2E8F0',
    },

    /* List Layout */
    listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12 },
    listTitle: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
    sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
    sortText: { fontSize: 11, color: '#3B82F6', fontWeight: '700' },

    /* Bid Card */
    bidCard: { backgroundColor: '#FFF', marginHorizontal: 16, marginBottom: 16, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#F1F5F9', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10 },
    bestBidBadge: { position: 'absolute', top: 0, right: 16, backgroundColor: '#10B981', paddingHorizontal: 10, paddingVertical: 4, borderBottomLeftRadius: 10, borderBottomRightRadius: 10, flexDirection: 'row', alignItems: 'center', gap: 4 },
    bestBidText: { color: '#FFF', fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
    bidHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    avatarBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 20, fontWeight: '800', color: '#FFF' },
    bidderMain: { flex: 1, marginLeft: 12 },
    bidderNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    bidderName: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
    bidderSub: { fontSize: 11, color: '#64748B', fontWeight: '600', marginTop: 2 },
    bidTimeText: { fontSize: 9, color: '#94A3B8', fontWeight: '700', marginTop: 4 },
    bidPriceBox: { alignItems: 'flex-end' },
    bidPriceValue: { fontSize: 18, fontWeight: '800' },
    bidPriceLabel: { fontSize: 8, fontWeight: '800', color: '#94A3B8', marginTop: 2 },
    infoGrid: { flexDirection: 'row', gap: 12, marginBottom: 16 },
    infoItem: { flex: 1, backgroundColor: '#F8FAFC', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#F1F5F9' },
    infoLabel: { fontSize: 8, fontWeight: '800', color: '#3B82F6', marginBottom: 4 },
    infoValue: { fontSize: 12, fontWeight: '800', color: '#1E293B' },
    driverHighlight: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F9FF', borderRadius: 14, padding: 12, marginBottom: 16 },
    driverIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
    driverInfo: { flex: 1, marginLeft: 12 },
    driverNameText: { fontSize: 13, fontWeight: '800', color: '#1E293B' },
    driverSubText: { fontSize: 10, color: '#64748B', fontWeight: '600', marginTop: 2 },
    driverCallBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#059669', alignItems: 'center', justifyContent: 'center' },
    cardActions: { flexDirection: 'row', gap: 10 },
    secondaryBtn: { flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center', justifyContent: 'center' },
    secondaryBtnText: { fontSize: 13, fontWeight: '700', color: '#475569' },
    primaryBtn: { flex: 1, height: 44, borderRadius: 12, backgroundColor: '#3B82F6', alignItems: 'center', justifyContent: 'center' },
    primaryBtnText: { fontSize: 13, fontWeight: '700', color: '#FFF' }
});

export default TruckerBidsScreen;
