import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    StatusBar,
    TouchableOpacity,
    TextInput,
    Dimensions,
    ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { LeadCard } from './components/LeadCard';

const { width } = Dimensions.get('window');

// ─── Mock Data ───────────────────────────────────────────────────────────────

const MOCK_LEADS = [
    {
        id: 'L001',
        company: 'Global Logistics Ltd',
        contactName: 'Rohit Verma',
        value: '₹4.5L',
        priority: 'High',
        assignedTo: 'Rahul Kumar',
        status: 'In Progress',
        time: '2h ago'
    },
    {
        id: 'L002',
        company: 'Rapid Transport Co',
        contactName: 'Sanjay Gupta',
        value: '₹2.1L',
        priority: 'Medium',
        assignedTo: 'Sneha Sharma',
        status: 'New',
        time: '4h ago'
    },
    {
        id: 'L003',
        company: 'Safe Move Movers',
        contactName: 'Anil Kapoor',
        value: '₹8.9L',
        priority: 'High',
        assignedTo: 'Amit Patel',
        status: 'Converted',
        time: '1d ago'
    },
    {
        id: 'L004',
        company: 'Express Carriers Inc',
        contactName: 'Deepak Rao',
        value: '₹1.2L',
        priority: 'Low',
        assignedTo: 'Priya Verma',
        status: 'Lost',
        time: '2d ago'
    },
    {
        id: 'L005',
        company: 'Delhi Roadlines',
        contactName: 'Mahesh Bhatt',
        value: '₹3.4L',
        priority: 'Medium',
        assignedTo: 'Rahul Kumar',
        status: 'In Progress',
        time: '3d ago'
    }
];

// ─── Screen Component ────────────────────────────────────────────────────────

const SalesLoadsMapScreen = ({ navigation }: any) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');

    const filters = ['All', 'New', 'In Progress', 'Converted', 'Lost'];

    const filteredLeads = useMemo(() => {
        return MOCK_LEADS.filter(lead => {
            const matchesSearch = lead.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                lead.id.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesFilter = activeFilter === 'All' || lead.status === activeFilter;
            return matchesSearch && matchesFilter;
        });
    }, [searchQuery, activeFilter]);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#1E293B" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Sales Leads</Text>
                    <Text style={styles.headerSubtitle}>{filteredLeads.length} Total Leads</Text>
                </View>
                <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddLead')}>
                    <Ionicons name="add" size={24} color="#FFF" />
                </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={styles.searchInputWrapper}>
                    <Ionicons name="search" size={20} color="#94A3B8" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search company or lead ID..."
                        placeholderTextColor="#94A3B8"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
                <TouchableOpacity style={styles.filterMenuBtn}>
                    <Ionicons name="options-outline" size={20} color="#1E293B" />
                </TouchableOpacity>
            </View>

            {/* Filter Chips */}
            <View style={styles.filterScrollWrapper}>
                <FlatList
                    horizontal
                    data={filters}
                    keyExtractor={item => item}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterList}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[styles.filterChip, activeFilter === item && styles.activeFilterChip]}
                            onPress={() => setActiveFilter(item)}
                        >
                            <Text style={[styles.filterText, activeFilter === item && styles.activeFilterText]}>{item}</Text>
                        </TouchableOpacity>
                    )}
                />
            </View>

            {/* Leads List */}
            <FlatList
                data={filteredLeads}
                keyExtractor={item => item.id}
                renderItem={({ item }) => <LeadCard item={item as any} />}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="documents-outline" size={64} color="#CBD5E1" />
                        <Text style={styles.emptyText}>No leads found matching your criteria</Text>
                        <TouchableOpacity style={styles.resetBtn} onPress={() => { setSearchQuery(''); setActiveFilter('All'); }}>
                            <Text style={styles.resetBtnText}>Clear All Filters</Text>
                        </TouchableOpacity>
                    </View>
                }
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
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    headerTitleContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
    },
    headerSubtitle: {
        fontSize: 11,
        fontWeight: '700',
        color: '#3B82F6',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    addBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#3B82F6',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    searchContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 16,
        backgroundColor: '#FFFFFF',
        gap: 12,
    },
    searchInputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 14,
        fontWeight: '500',
        color: '#1E293B',
    },
    filterMenuBtn: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        alignItems: 'center',
        justifyContent: 'center',
    },
    filterScrollWrapper: {
        backgroundColor: '#FFFFFF',
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    filterList: {
        paddingHorizontal: 16,
        gap: 8,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    activeFilterChip: {
        backgroundColor: '#3B82F6',
        borderColor: '#3B82F6',
    },
    filterText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
    },
    activeFilterText: {
        color: '#FFFFFF',
    },
    listContent: {
        padding: 16,
        paddingBottom: 40,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 100,
    },
    emptyText: {
        fontSize: 16,
        color: '#64748B',
        fontWeight: '600',
        textAlign: 'center',
        marginTop: 16,
        marginBottom: 20,
        paddingHorizontal: 40,
    },
    resetBtn: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#3B82F6',
    },
    resetBtnText: {
        color: '#3B82F6',
        fontWeight: '700',
        fontSize: 14,
    }
});

export default SalesLoadsMapScreen;
