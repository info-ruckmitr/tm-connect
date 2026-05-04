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
    Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';

const { width } = Dimensions.get('window');

// ─── Data from Web UI ───────────────────────────────────────────────────────

const SHIPPER_STATS = [
    { label: 'Total', value: '7', color: '#3B82F6', bg: '#EFF6FF', borderColor: '#DBEAFE', icon: 'people' },
    { label: 'Active', value: '2', color: '#10B981', bg: '#F0FDF4', borderColor: '#DCFCE7', icon: 'trending-up' },
    { label: 'Inactive', value: '0', color: '#64748B', bg: '#F8FAFC', borderColor: '#F1F5F9', icon: 'person-remove' },
    { label: 'Pending', value: '5', color: '#F59E0B', bg: '#FFFBEB', borderColor: '#FEF3C7', icon: 'time' },
];

const MOCK_SHIPPERS = [
    {
        id: 'TM2602BRSH29463',
        name: 'Sourav Shipper',
        company: 'N/A',
        state: 'Uttar Pradesh',
        type: 'N/A',
        status: 'Pending',
        shipments: 0,
        bids: 0,
        initial: 'S',
        color: '#E0E7FF'
    },
    {
        id: 'TM2602ARSH29466',
        name: 'Test Shipper 1',
        company: 'N/A',
        state: 'N/A',
        type: 'N/A',
        status: 'Pending',
        shipments: 0,
        bids: 0,
        initial: 'T',
        color: '#FEE2E2'
    },
    {
        id: 'TM2602ANSH29469',
        name: 'Chandu chotala',
        company: 'N/A',
        state: 'Uttar Pradesh',
        type: 'N/A',
        status: 'Pending',
        shipments: 0,
        bids: 0,
        initial: 'C',
        color: '#DCFCE7'
    },
    {
        id: 'TM2602HRSH29471',
        name: 'Lalit Lamba',
        company: 'N/A',
        state: 'N/A',
        type: 'N/A',
        status: 'Pending',
        shipments: 0,
        bids: 0,
        initial: 'L',
        color: '#FEF9C3'
    },
    {
        id: 'TM2602BRSH29496',
        name: 'Gagan',
        company: 'N/A',
        state: 'Bihar',
        type: 'N/A',
        status: 'Pending',
        shipments: 0,
        bids: 0,
        initial: 'G',
        color: '#FFEDD5'
    },
    {
        id: 'TM2602DLSH30018',
        name: 'Ravi Shipper',
        company: 'Private Limited',
        state: 'Uttar Pradesh',
        type: 'Private Limited',
        status: 'Active',
        shipments: 1,
        bids: 1,
        initial: 'R',
        color: '#E0F2FE'
    },
    {
        id: 'TM2602GASH30021',
        name: 'Nandani',
        company: 'Section 8 Company',
        state: 'Goa',
        type: 'Section 8 Company',
        status: 'Active',
        shipments: 3,
        bids: 3,
        initial: 'N',
        color: '#F5F3FF'
    },
];

// ─── Components ─────────────────────────────────────────────────────────────

const ShipperCard = ({ item, navigation }: any) => (
    <View style={styles.shipperCard}>
        <View style={styles.cardHeader}>
            <View style={[styles.avatarBox, { backgroundColor: item.color }]}>
                <Text style={styles.avatarText}>{item.initial}</Text>
            </View>
            <View style={styles.headerInfo}>
                <Text style={styles.shipperName}>{item.name}</Text>
                <Text style={styles.shipperId}>{item.id}</Text>
                <View style={[
                    styles.statusBadge,
                    { backgroundColor: item.status === 'Active' ? '#DCFCE7' : '#FEF3C7' }
                ]}>
                    <Text style={[
                        styles.statusBadgeText,
                        { color: item.status === 'Active' ? '#16A34A' : '#D97706' }
                    ]}>{item.status}</Text>
                </View>
            </View>
            <TouchableOpacity
                style={styles.profileBtn}
                onPress={() => navigation.navigate('ShipperProfile', { shipperData: item })}
            >
                <Ionicons name="eye-outline" size={20} color="#64748B" />
                <Text style={styles.profileBtnText}>View Profile</Text>
            </TouchableOpacity>
        </View>

        <View style={styles.midSection}>
            <View style={styles.metaBox}>
                <View style={styles.metaRow}>
                    <Ionicons name="location-outline" size={14} color="#10B981" />
                    <Text style={styles.metaLabel}>State</Text>
                </View>
                <Text style={styles.metaValue} numberOfLines={1}>{item.state}</Text>
            </View>
            <View style={styles.metaBox}>
                <View style={styles.metaRow}>
                    <Ionicons name="business-outline" size={14} color="#3B82F6" />
                    <Text style={styles.metaLabel}>Company Type</Text>
                </View>
                <Text style={styles.metaValue} numberOfLines={1}>{item.type}</Text>
            </View>
        </View>

        <View style={styles.actionSection}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#3B82F6' }]}>
                <Ionicons name="cube-outline" size={16} color="#FFF" />
                <Text style={styles.actionBtnText}>({item.shipments})</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#059669' }]}>
                <Ionicons name="call-outline" size={16} color="#FFF" />
                <Text style={styles.actionBtnText}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { borderColor: '#8B5CF6', borderWidth: 1 }]}>
                <Ionicons name="documents-outline" size={16} color="#8B5CF6" />
                <Text style={[styles.actionBtnText, { color: '#8B5CF6' }]}>Bids: {item.bids}</Text>
            </TouchableOpacity>
        </View>
    </View>
);

const ShippersScreen = ({ navigation }: any) => {
    const [search, setSearch] = useState('');

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

            <View style={styles.mainHeader}>
                <Text style={styles.title}>My Shippers</Text>
                <Text style={styles.subtitle}>Manage and track all your shipper relationships in one place</Text>
            </View>

            <FlatList
                data={MOCK_SHIPPERS}
                keyExtractor={item => item.id}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={() => (
                    <View>
                        {/* Stats Scroller */}
                        <FlatList
                            horizontal
                            data={SHIPPER_STATS}
                            keyExtractor={item => item.label}
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.statsContainer}
                            renderItem={({ item }) => (
                                <View style={[styles.statCard, { backgroundColor: item.bg, borderColor: item.borderColor, borderWidth: 1 }]}>
                                    <View style={styles.statIconBox}>
                                        <View style={[styles.miniIconCircle, { backgroundColor: item.color }]}>
                                            <Ionicons name={item.icon as any} size={14} color="#FFF" />
                                        </View>
                                        <View style={styles.statTag}><Text style={styles.statTagText}>{item.label}</Text></View>
                                    </View>
                                    <View>
                                        <Text style={[styles.statValue, { color: '#0F172A' }]}>{item.value}</Text>
                                        <Text style={[styles.statLabel, { color: '#64748B' }]}>{item.label} Shippers</Text>
                                    </View>
                                </View>
                            )}
                        />

                        {/* Search & Filter Bar */}
                        <View style={styles.searchSection}>
                            <View style={styles.searchBar}>
                                <Ionicons name="search-outline" size={18} color="#94A3B8" />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search by unique ID, company, or name..."
                                    placeholderTextColor="#94A3B8"
                                    value={search}
                                    onChangeText={setSearch}
                                />
                            </View>
                            <TouchableOpacity style={styles.filterBtn}>
                                <Ionicons name="funnel-outline" size={18} color="#1E293B" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.showingText}>Showing <Text style={{ fontWeight: '800' }}>{MOCK_SHIPPERS.length}</Text> of <Text style={{ fontWeight: '800' }}>7</Text> shippers</Text>
                    </View>
                )}
                renderItem={({ item }) => <ShipperCard item={item} navigation={navigation} />}
                contentContainerStyle={styles.listPadding}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    mainHeader: {
        backgroundColor: '#FFF',
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: '#1E293B',
    },
    subtitle: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        marginTop: 4,
    },
    statsContainer: {
        paddingHorizontal: 20,
        paddingVertical: 20,
        gap: 12,
    },
    statCard: {
        width: 140,
        height: 100,
        borderRadius: 16,
        padding: 12,
        justifyContent: 'space-between',
    },
    miniIconCircle: {
        width: 28,
        height: 28,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statIconBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statTag: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    statTagText: {
        color: '#000000',
        fontSize: 8,
        fontWeight: '800',
    },
    statValue: {
        fontSize: 22,
        fontWeight: '800',
        color: '#000000',
    },
    statLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: '#000000',
        opacity: 0.9,
    },
    searchSection: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginBottom: 15,
        gap: 10,
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 15,
        height: 48,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 14,
        color: '#1E293B',
    },
    filterBtn: {
        width: 48,
        height: 48,
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    showingText: {
        fontSize: 12,
        color: '#64748B',
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    listPadding: {
        paddingBottom: 100,
    },
    shipperCard: {
        backgroundColor: '#FFF',
        marginHorizontal: 20,
        marginBottom: 16,
        borderRadius: 20,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatarBox: {
        width: 50,
        height: 50,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 22,
        fontWeight: '800',
        color: '#3B82F6',
    },
    headerInfo: {
        flex: 1,
        marginLeft: 15,
    },
    shipperName: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1E293B',
    },
    shipperId: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '600',
        marginTop: 2,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 8,
        marginTop: 6,
    },
    statusBadgeText: {
        fontSize: 9,
        fontWeight: '800',
    },
    profileBtn: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: 8,
        borderRadius: 10,
        backgroundColor: '#F8FAFC',
    },
    profileBtnText: {
        fontSize: 9,
        fontWeight: '700',
        color: '#64748B',
        marginTop: 4,
    },
    midSection: {
        flexDirection: 'row',
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        gap: 15,
    },
    metaBox: {
        flex: 1,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    metaLabel: {
        fontSize: 9,
        fontWeight: '700',
        color: '#94A3B8',
    },
    metaValue: {
        fontSize: 12,
        fontWeight: '800',
        color: '#1E293B',
    },
    actionSection: {
        flexDirection: 'row',
        gap: 8,
    },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 38,
        borderRadius: 10,
        gap: 6,
    },
    actionBtnText: {
        color: '#FFF',
        fontSize: 11,
        fontWeight: '700',
    }
});

export default ShippersScreen;
