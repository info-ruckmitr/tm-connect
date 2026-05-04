import React from 'react';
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

const RegistrationLeadsScreen = ({ navigation }: any) => {
    const summaryCards = [
        { id: 1, title: 'Total Leads', value: '312', color: '#7C73E6', icon: 'people' },
        { id: 2, title: 'Connected', value: '105', color: '#10B981', icon: 'checkmark-circle' },
        { id: 3, title: 'Not Connected', value: '99', color: '#EF4444', icon: 'close-circle' },
        { id: 4, title: 'Callback', value: '5', color: '#F59E0B', icon: 'time' },
        { id: 5, title: 'Pending', value: '103', color: '#3B82F6', icon: 'hourglass' },
    ];

    const performanceData = [
        { name: 'Ritesh', assigned: 50, connected: 23, notConnected: 21, callback: 1, pending: 5, history: '46 Calls' },
        { name: 'Pawan', assigned: 38, connected: 10, notConnected: 23, callback: 3, pending: 2, history: '55 Calls' },
        { name: 'Sonam', assigned: 50, connected: 18, notConnected: 19, callback: 0, pending: 13, history: '44 Calls' },
        { name: 'Pallvi', assigned: 50, connected: 17, notConnected: 5, callback: 1, pending: 27, history: '37 Calls' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={Colors.text} />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Registration Leads</Text>
                    <Text style={styles.headerSubtitle}>09-04-2026</Text>
                </View>
                <TouchableOpacity style={styles.refreshButton}>
                    <Ionicons name="refresh" size={20} color={Colors.white} />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Stats / Summary Section */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.summaryScroll}>
                    {summaryCards.map((card) => (
                        <View key={card.id} style={[styles.summaryCard, { borderLeftColor: card.color }]}>
                            <View style={[styles.cardIconContainer, { backgroundColor: card.color + '20' }]}>
                                <Ionicons name={card.icon as any} size={20} color={card.color} />
                            </View>
                            <Text style={styles.cardValue}>{card.value}</Text>
                            <Text style={styles.cardTitle}>{card.title}</Text>
                        </View>
                    ))}
                </ScrollView>

                {/* Performance Section Title */}
                <View style={styles.sectionHeaderTitle}>
                    <Ionicons name="stats-chart" size={20} color={Colors.primary} />
                    <Text style={styles.sectionTitle}>PERFORMANCE SUMMARY</Text>
                </View>

                {/* Figma-style Performance Cards */}
                <View style={styles.leadsList}>
                    {performanceData.map((item, index) => (
                        <View key={index} style={styles.leadCard}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.leadName}>{item.name}</Text>
                                <View style={styles.ratingContainer}>
                                    <Text style={styles.ratingText}>TMEID: 123456</Text>
                                </View>
                            </View>

                            <View style={styles.badgeContainer}>
                                <View style={[styles.badge, { backgroundColor: '#EBF2FF' }]}>
                                    <Text style={[styles.badgeText, { color: '#3B82F6' }]}>Assign ({item.assigned})</Text>
                                </View>
                                <View style={[styles.badge, { backgroundColor: '#EBFDFF' }]}>
                                    <Text style={[styles.badgeText, { color: '#10B981' }]}>Conn ({item.connected})</Text>
                                </View>
                                <View style={[styles.badge, { backgroundColor: '#FFEBEF' }]}>
                                    <Text style={[styles.badgeText, { color: '#EF4444' }]}>N-Conn ({item.notConnected})</Text>
                                </View>
                                <View style={[styles.badge, { backgroundColor: '#FFF4EB' }]}>
                                    <Text style={[styles.badgeText, { color: '#F59E0B' }]}>Callback ({item.callback})</Text>
                                </View>
                                <View style={[styles.badge, { backgroundColor: '#F1F5F9' }]}>
                                    <Text style={[styles.badgeText, { color: '#64748B' }]}>Pen ({item.pending})</Text>
                                </View>
                            </View>

                            <View style={styles.cardFooter}>
                                <View style={styles.footerLeft}>
                                    <Ionicons name="call-outline" size={16} color={Colors.text} />
                                    <Text style={styles.footerLabel}>History (Today): </Text>
                                    <Text style={styles.footerValue}>{item.history}</Text>
                                </View>
                                <TouchableOpacity style={styles.viewDetailsBtn}>
                                    <Text style={styles.viewDetailsText}>View Details</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FE',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFF',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: '#F8F9FE',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitleContainer: {
        flex: 1,
        marginLeft: 15,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
    },
    headerSubtitle: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
    refreshButton: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        paddingTop: 15,
    },
    summaryScroll: {
        paddingLeft: 20,
        paddingRight: 10,
        marginBottom: 25,
    },
    summaryCard: {
        width: 140,
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 15,
        marginRight: 12,
        borderLeftWidth: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    cardIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    cardValue: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.text,
    },
    cardTitle: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    sectionHeaderTitle: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: Colors.text,
        marginLeft: 10,
        letterSpacing: 0.5,
    },
    leadsList: {
        paddingHorizontal: 20,
    },
    leadCard: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    leadName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingText: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginLeft: 4,
    },
    badgeContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 15,
        gap: 8,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 6,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: 'bold',
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
        paddingTop: 12,
    },
    footerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    footerLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginLeft: 6,
    },
    footerValue: {
        fontSize: 12,
        fontWeight: 'bold',
        color: Colors.text,
    },
    viewDetailsBtn: {
        borderColor: Colors.primary,
        borderWidth: 1,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    viewDetailsText: {
        color: Colors.primary,
        fontSize: 12,
        fontWeight: '700',
    },
});

export default RegistrationLeadsScreen;
