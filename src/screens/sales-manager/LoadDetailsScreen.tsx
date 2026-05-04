import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
// Removing LinearGradient as it's not in package.json
// import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

const STATUS_COLORS: Record<string, { bg: string; text: string; label: string }> = {
    'IN-TRANSIT': { bg: '#3B82F6', text: '#FFFFFF', label: 'IN TRANSIT' },
    'IN_PROGRESS': { bg: '#F59E0B', text: '#FFFFFF', label: 'IN PROGRESS' },
    'OPEN': { bg: '#10B981', text: '#FFFFFF', label: 'OPEN' },
    'COMPLETED': { bg: '#6366F1', text: '#FFFFFF', label: 'COMPLETED' },
};

const getStatus = (status: string) =>
    STATUS_COLORS[status?.toUpperCase().replace(' ', '_')] ?? { bg: '#64748B', text: '#FFF', label: status };

const LoadDetailsScreen = ({ navigation, route }: any) => {
    const load = route?.params?.load ?? {
        id: 'TMLD000001',
        shipper: 'Ravi Shipper',
        tmId: 'TM2602DLSH30018',
        date: '25/02/26',
        time: '18:11:00',
        pickupDate: '25/02/26',
        status: 'IN_PROGRESS',
        price: '₹40,000',
        pickup: 'C104, C Block, Sector 65, Noida, Uttar Pradesh 201309, India',
        pickupExact: 'C block, Sector 65, Noida',
        delivery: 'J8CX+8F5, Gali Number 12, Partap Vihar, Khora Colony, Sector 62A, Noida, Uttar Pradesh 201020, India',
        dropExact: 'A block, Sector 62, Noida',
        bodyType: 'Open Body',
        vehicleType: 'Tankers',
        material: 'Heavy Equipment',
        qty: '10 (Tonnes)',
        advancePrice: '44,000',
        settledPrice: '55,000',
        bids: 1,
    };

    const status = getStatus(load.status);

    return (
        <SafeAreaView style={styles.root} edges={['top']}>
            <StatusBar barStyle="light-content" backgroundColor="#1E40AF" />

            {/* ── Hero Header ── */}
            <View style={[styles.hero, { backgroundColor: '#3B82F6' }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backRow}>
                    <Ionicons name="arrow-back" size={22} color="#FFF" />
                    <Text style={styles.backLabel}>Back</Text>
                </TouchableOpacity>

                <View style={styles.heroBody}>
                    <View style={styles.heroLeft}>
                        <View style={styles.loadIconCircle}>
                            <Ionicons name="cube-outline" size={26} color="#3B82F6" />
                        </View>
                        <View style={styles.heroMeta}>
                            <Text style={styles.heroId}>{load.id}</Text>
                            <Text style={styles.heroShipper}>{load.shipper}</Text>
                            <Text style={styles.heroSub}>{load.tmId}  •  {load.date}</Text>
                        </View>
                    </View>
                    <View style={[styles.statusPill, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
                        <Text style={styles.statusPillText}>{status.label}</Text>
                    </View>
                </View>

                {/* Price strip */}
                <View style={[styles.priceStrip, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
                    <View style={styles.priceItem}>
                        <Text style={styles.priceItemLabel}>TOTAL PRICE</Text>
                        <Text style={styles.priceItemValue}>{load.price}</Text>
                    </View>
                    <View style={styles.priceDivider} />
                    <View style={styles.priceItem}>
                        <Text style={styles.priceItemLabel}>ADVANCE</Text>
                        <Text style={styles.priceItemValue}>{load.advancePrice}</Text>
                    </View>
                    <View style={styles.priceDivider} />
                    <View style={styles.priceItem}>
                        <Text style={styles.priceItemLabel}>SETTLED</Text>
                        <Text style={styles.priceItemValue}>{load.settledPrice}</Text>
                    </View>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>

                {/* ── Route Card ── */}
                <View style={styles.card}>
                    <View style={styles.cardTitleRow}>
                        <Ionicons name="map-outline" size={18} color="#3B82F6" />
                        <Text style={styles.cardTitle}>Route</Text>
                    </View>

                    {/* Timeline */}
                    <View style={styles.timeline}>
                        {/* Pickup */}
                        <View style={styles.timelineRow}>
                            <View style={styles.timelineDotCol}>
                                <View style={[styles.timelineDot, { backgroundColor: '#10B981' }]}>
                                    <Ionicons name="location" size={10} color="#FFF" />
                                </View>
                                <View style={styles.timelineLine} />
                            </View>
                            <View style={styles.timelineContent}>
                                <Text style={styles.tlLabel}>PICKUP</Text>
                                <Text style={styles.tlAddress}>{load.pickup}</Text>
                                <View style={styles.exactTag}>
                                    <Text style={styles.exactLabel}>📍 {load.pickupExact}</Text>
                                </View>
                            </View>
                        </View>

                        {/* Drop */}
                        <View style={styles.timelineRow}>
                            <View style={styles.timelineDotCol}>
                                <View style={[styles.timelineDot, { backgroundColor: '#EF4444' }]}>
                                    <Ionicons name="location" size={10} color="#FFF" />
                                </View>
                            </View>
                            <View style={styles.timelineContent}>
                                <Text style={styles.tlLabel}>DROP</Text>
                                <Text style={styles.tlAddress}>{load.delivery}</Text>
                                <View style={styles.exactTag}>
                                    <Text style={styles.exactLabel}>📍 {load.dropExact}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                </View>

                {/* ── Specs Pills ── */}
                <View style={styles.pillRow}>
                    <View style={styles.specPill}>
                        <Ionicons name="bus-outline" size={16} color="#3B82F6" />
                        <View>
                            <Text style={styles.pillLabel}>BODY TYPE</Text>
                            <Text style={styles.pillValue}>{load.bodyType}</Text>
                        </View>
                    </View>
                    <View style={styles.specPill}>
                        <Ionicons name="car-sport-outline" size={16} color="#3B82F6" />
                        <View>
                            <Text style={styles.pillLabel}>VEHICLE</Text>
                            <Text style={styles.pillValue}>{load.vehicleType}</Text>
                        </View>
                    </View>
                </View>

                {/* ── Load Details Grid ── */}
                <View style={styles.card}>
                    <View style={styles.cardTitleRow}>
                        <Ionicons name="layers-outline" size={18} color="#3B82F6" />
                        <Text style={styles.cardTitle}>Load Details</Text>
                    </View>
                    <View style={styles.detailGrid}>
                        {[
                            { label: 'MATERIAL', value: load.material, icon: 'cube-outline', color: '#3B82F6' },
                            { label: 'QUANTITY', value: load.qty, icon: 'scale-outline', color: '#8B5CF6' },
                            { label: 'PICKUP DATE', value: load.pickupDate, icon: 'calendar-outline', color: '#10B981' },
                            { label: 'LOAD TIME', value: load.time, icon: 'time-outline', color: '#F59E0B' },
                        ].map((item, i) => (
                            <View key={i} style={styles.detailCell}>
                                <View style={[styles.detailIconBox, { backgroundColor: `${item.color}15` }]}>
                                    <Ionicons name={item.icon as any} size={18} color={item.color} />
                                </View>
                                <Text style={styles.detailLabel}>{item.label}</Text>
                                <Text style={styles.detailValue}>{item.value}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* ── Bids Info ── */}
                <TouchableOpacity
                    style={styles.bidsCard}
                    onPress={() => navigation.navigate('TruckerBids', { load })}
                    activeOpacity={0.85}
                >
                    <View style={[styles.bidsGradient, { backgroundColor: '#3B82F6' }]}>
                        <View style={styles.bidsLeft}>
                            <Ionicons name="people-outline" size={28} color="#FFF" />
                            <View>
                                <Text style={styles.bidsTitle}>Transporter Bids</Text>
                                <Text style={styles.bidsSub}>{load.bids} bid{load.bids !== 1 ? 's' : ''} received on this load</Text>
                            </View>
                        </View>
                        <Ionicons name="chevron-forward" size={22} color="rgba(255,255,255,0.7)" />
                    </View>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#F1F5F9' },

    /* Hero */
    hero: { paddingHorizontal: 18, paddingBottom: 20 },
    backRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 10, paddingBottom: 18 },
    backLabel: { fontSize: 15, color: 'rgba(255,255,255,0.9)', fontWeight: '600' },
    heroBody: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 },
    heroLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
    loadIconCircle: { width: 52, height: 52, borderRadius: 16, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
    heroMeta: { flex: 1 },
    heroId: { fontSize: 22, fontWeight: '800', color: '#FFF', letterSpacing: 0.5 },
    heroShipper: { fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: '600', marginTop: 2 },
    heroSub: { fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 4 },
    statusPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
    statusPillText: { fontSize: 10, fontWeight: '800', color: '#FFF', letterSpacing: 0.5 },
    priceStrip: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 14, padding: 14 },
    priceItem: { flex: 1, alignItems: 'center' },
    priceItemLabel: { fontSize: 9, fontWeight: '700', color: 'rgba(255,255,255,0.7)', marginBottom: 4 },
    priceItemValue: { fontSize: 15, fontWeight: '800', color: '#FFF' },
    priceDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.25)', marginVertical: 4 },

    /* Scroll */
    scroll: { flex: 1 },

    /* Card */
    card: { backgroundColor: '#FFF', borderRadius: 18, marginHorizontal: 16, marginTop: 16, padding: 18, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
    cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 },
    cardTitle: { fontSize: 15, fontWeight: '800', color: '#1E293B' },

    /* Timeline */
    timeline: { gap: 0 },
    timelineRow: { flexDirection: 'row', gap: 14, minHeight: 70 },
    timelineDotCol: { alignItems: 'center', paddingTop: 2 },
    timelineDot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
    timelineLine: { flex: 1, width: 2, backgroundColor: '#E2E8F0', marginVertical: 4 },
    timelineContent: { flex: 1, paddingBottom: 20 },
    tlLabel: { fontSize: 9, fontWeight: '800', color: '#94A3B8', marginBottom: 6, letterSpacing: 1 },
    tlAddress: { fontSize: 13, fontWeight: '600', color: '#1E293B', lineHeight: 20 },
    exactTag: { marginTop: 8, backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, alignSelf: 'flex-start' },
    exactLabel: { fontSize: 11, color: '#64748B', fontWeight: '600' },

    /* Pills */
    pillRow: { flexDirection: 'row', gap: 12, marginHorizontal: 16, marginTop: 14 },
    specPill: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFF', borderRadius: 14, padding: 14, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4 },
    pillLabel: { fontSize: 9, fontWeight: '700', color: '#94A3B8', marginBottom: 2 },
    pillValue: { fontSize: 13, fontWeight: '800', color: '#1E293B' },

    /* Detail Grid */
    detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    detailCell: { width: (width - 32 - 36 - 12) / 2, backgroundColor: '#F8FAFC', borderRadius: 14, padding: 14 },
    detailIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
    detailLabel: { fontSize: 9, fontWeight: '700', color: '#94A3B8', marginBottom: 4, letterSpacing: 0.5 },
    detailValue: { fontSize: 14, fontWeight: '800', color: '#1E293B' },

    /* Bids Card */
    bidsCard: { marginHorizontal: 16, marginTop: 14, borderRadius: 18, overflow: 'hidden', elevation: 3, shadowColor: '#4F46E5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10 },
    bidsGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 18 },
    bidsLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    bidsTitle: { fontSize: 15, fontWeight: '800', color: '#FFF' },
    bidsSub: { fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 3 },
});

export default LoadDetailsScreen;
