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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';

const { width } = Dimensions.get('window');

// ─── Mock Data ───────────────────────────────────────────────────────────────

const TRUCKER_STATS = [
    { label: 'Total', value: '4427', color: '#10B981', icon: 'people' },
    { label: 'Active', value: '3', color: '#059669', icon: 'trending-up' },
    { label: 'Inactive', value: '0', color: '#8B5CF6', icon: 'person-remove' },
    { label: 'Pending', value: '4424', color: '#F97316', icon: 'time' },
];

const MOCK_TRUCKERS = [
    {
        id: 'TM2602UPTR30017',
        name: 'Vignesh P',
        company: 'N/A',
        state: 'Bihar',
        type: 'N/A',
        status: 'Pending',
        initial: 'V',
        color: '#DBEAFE'
    },
    {
        id: 'TM2602UPTR30016',
        name: 'Kunal Gadri',
        company: 'N/A',
        state: 'Bihar',
        type: 'N/A',
        status: 'Pending',
        initial: 'K',
        color: '#DBEAFE'
    },
    {
        id: 'TM2602UPTR30015',
        name: 'Abhishek Chaudhari',
        company: 'N/A',
        state: 'Bihar',
        type: 'N/A',
        status: 'Pending',
        initial: 'A',
        color: '#DBEAFE'
    },
    {
        id: 'TM2602UPTR30014',
        name: 'Dharmendra Upadhyay',
        company: 'N/A',
        state: 'Bihar',
        type: 'N/A',
        status: 'Pending',
        initial: 'D',
        color: '#DBEAFE'
    },
];

// ─── Components ─────────────────────────────────────────────────────────────

const TruckerCard = ({ item }: any) => (
    <View style={styles.truckerCard}>
        <View style={styles.truckerBasicInfo}>
            <View style={[styles.initialCircle, { backgroundColor: item.color }]}>
                <Text style={styles.initialText}>{item.initial}</Text>
            </View>
            <View style={styles.mainInfo}>
                <Text style={styles.truckerName}>{item.name}</Text>
                <Text style={styles.companyText}>{item.company}</Text>
                <Text style={styles.idText}>{item.id}</Text>
                <View style={[styles.listStatusBadge, { backgroundColor: '#FEF3C7' }]}>
                    <Text style={styles.listStatusText}>{item.status}</Text>
                </View>
            </View>

            <View style={styles.metaCol}>
                <View style={styles.metaItem}>
                    <Ionicons name="location-outline" size={14} color="#10B981" />
                    <View>
                        <Text style={styles.metaLabel}>State</Text>
                        <Text style={styles.metaValue}>{item.state}</Text>
                    </View>
                </View>
                <View style={[styles.metaItem, { marginTop: 15 }]}>
                    <Ionicons name="business-outline" size={14} color="#3B82F6" />
                    <View>
                        <Text style={styles.metaLabel}>Company Type</Text>
                        <Text style={styles.metaValue}>{item.type}</Text>
                    </View>
                </View>
            </View>
        </View>

        <View style={styles.actionGrid}>
            <TouchableOpacity style={styles.actionBtn}>
                <Ionicons name="eye-outline" size={14} color="#475569" />
                <Text style={styles.actionBtnText}>View Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#3B82F6' }]}>
                <Ionicons name="bus-outline" size={14} color="#FFF" />
                <Text style={[styles.actionBtnText, { color: '#FFF' }]}>Trucks (0)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#059669' }]}>
                <Ionicons name="call-outline" size={14} color="#FFF" />
                <Text style={[styles.actionBtnText, { color: '#FFF' }]}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { borderColor: '#A855F7' }]}>
                <Ionicons name="documents-outline" size={14} color="#A855F7" />
                <Text style={[styles.actionBtnText, { color: '#A855F7' }]}>Bids: 0</Text>
            </TouchableOpacity>
        </View>
    </View>
);

const SalesTruckersScreen = () => {
    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="dark-content" />
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Truckers</Text>
                <Text style={styles.headerSubtitle}>Manage and view trucker profiles</Text>
            </View>

            <FlatList
                data={MOCK_TRUCKERS}
                keyExtractor={item => item.id}
                ListHeaderComponent={() => (
                    <View>
                        <View style={styles.statsRow}>
                            {TRUCKER_STATS.map((stat, idx) => (
                                <View key={idx} style={[styles.statCard, { backgroundColor: stat.color }]}>
                                    <View style={styles.statHeader}>
                                        <Ionicons name={stat.icon as any} size={20} color="#FFF" />
                                        <View style={styles.statTag}><Text style={styles.statTagText}>{stat.label === 'Total' ? 'Total' : stat.label}</Text></View>
                                    </View>
                                    <Text style={styles.statValue}>{stat.value}</Text>
                                    <Text style={styles.statLabel}>{stat.label} Truckers</Text>
                                </View>
                            ))}
                        </View>

                        <View style={styles.searchSection}>
                            <View style={styles.searchBar}>
                                <Ionicons name="search-outline" size={18} color="#94A3B8" />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search by unique ID, company name, or trucker name..."
                                    placeholderTextColor="#94A3B8"
                                />
                            </View>
                            <View style={styles.viewToggle}>
                                <TouchableOpacity style={styles.toggleItem}><Ionicons name="grid-outline" size={18} color="#64748B" /></TouchableOpacity>
                                <TouchableOpacity style={[styles.toggleItem, styles.activeToggle]}><Ionicons name="list" size={18} color="#FFF" /></TouchableOpacity>
                            </View>
                            <TouchableOpacity style={styles.filterBtn}>
                                <Ionicons name="funnel-outline" size={18} color="#475569" />
                                <Text style={styles.filterText}>Filters</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.showingText}>Showing <Text style={{ fontWeight: '800' }}>10</Text> of <Text style={{ fontWeight: '800' }}>4427</Text> truckers</Text>
                    </View>
                )}
                renderItem={({ item }) => <TruckerCard item={item} />}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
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
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#1E293B',
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        marginTop: 4,
    },
    statsRow: {
        flexDirection: 'row',
        padding: 15,
        gap: 8,
    },
    statCard: {
        flex: 1,
        height: 100,
        borderRadius: 12,
        padding: 10,
        justifyContent: 'space-between',
    },
    statHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statTag: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    statTagText: {
        color: '#FFF',
        fontSize: 7,
        fontWeight: '800',
    },
    statValue: {
        color: '#FFF',
        fontSize: 20,
        fontWeight: '800',
    },
    statLabel: {
        color: '#FFF',
        fontSize: 8,
        fontWeight: '700',
        opacity: 0.9,
    },
    searchSection: {
        flexDirection: 'row',
        paddingHorizontal: 15,
        gap: 8,
        alignItems: 'center',
        marginBottom: 15,
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        paddingHorizontal: 10,
        height: 40,
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 12,
        color: '#1E293B',
    },
    viewToggle: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        height: 40,
        overflow: 'hidden',
    },
    toggleItem: {
        width: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeToggle: {
        backgroundColor: '#3B82F6',
    },
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        paddingHorizontal: 10,
        height: 40,
    },
    filterText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#475569',
    },
    showingText: {
        fontSize: 11,
        color: '#64748B',
        paddingHorizontal: 15,
        marginBottom: 15,
    },
    listContent: {
        paddingBottom: 100,
    },
    truckerCard: {
        backgroundColor: '#FFF',
        marginHorizontal: 15,
        marginBottom: 12,
        borderRadius: 15,
        padding: 15,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    truckerBasicInfo: {
        flexDirection: 'row',
        marginBottom: 15,
    },
    initialCircle: {
        width: 44,
        height: 44,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    initialText: {
        fontSize: 18,
        fontWeight: '800',
        color: '#3B82F6',
    },
    mainInfo: {
        flex: 1.2,
    },
    truckerName: {
        fontSize: 14,
        fontWeight: '800',
        color: '#1E293B',
    },
    companyText: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '600',
        marginTop: 2,
    },
    idText: {
        fontSize: 9,
        color: '#94A3B8',
        marginTop: 2,
    },
    listStatusBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        marginTop: 6,
    },
    listStatusText: {
        fontSize: 8,
        fontWeight: '800',
        color: '#D97706',
    },
    metaCol: {
        flex: 1,
        justifyContent: 'center',
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    metaLabel: {
        fontSize: 8,
        fontWeight: '700',
        color: '#94A3B8',
    },
    metaValue: {
        fontSize: 10,
        fontWeight: '800',
        color: '#1E293B',
    },
    actionGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: '#F8FAFC',
        paddingTop: 12,
    },
    actionBtn: {
        flex: 1,
        minWidth: '48%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 36,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 8,
        gap: 6,
    },
    actionBtnText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#475569',
    }
});

export default SalesTruckersScreen;
