import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';
import { welcomeTelecallingApi } from '../../services/api';

const SocialMediaLeadsListScreen = ({ navigation }: any) => {
    const { scale } = useResponsiveScale();
    const [leads, setLeads] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLeads = async () => {
            try {
                const response = await welcomeTelecallingApi.performance.getSocialLeads();
                if (response.success && response.data) {
                    // Extract the actual array mapping logic from the response payload
                    setLeads(response.data.data || []);
                } else {
                    Alert.alert('Error', 'Failed to fetch social media leads.');
                }
            } catch (error) {
                console.error('Fetch Social Leads Error:', error);
                Alert.alert('Error', 'An error occurred while fetching leads.');
            } finally {
                setLoading(false);
            }
        };

        fetchLeads();
    }, []);

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
                <Ionicons name="chevron-back" size={scale(26)} color="#0F172A" />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Social Media Leads</Text>
                <Text style={styles.headerSubtitle}>View your recently created leads</Text>
            </View>
        </View>
    );

    const renderLeadCard = ({ item }: { item: any }) => {
        const date = item.chat_date_time ? new Date(item.chat_date_time).toLocaleDateString() : 'N/A';
        const roleStr = typeof item.role === 'string' ? item.role.charAt(0).toUpperCase() + item.role.slice(1) : 'Unknown';

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.sourceTag}>
                        <Ionicons name="globe-outline" size={scale(14)} color="#FFFFFF" />
                        <Text style={styles.sourceTagText}>{item.source}</Text>
                    </View>
                    <Text style={styles.dateText}>{date}</Text>
                </View>

                <View style={styles.cardBody}>
                    <View style={styles.nameRow}>
                        <Ionicons name="person-circle-outline" size={scale(24)} color={Colors.primary} />
                        <Text style={styles.nameText}>{item.name}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Ionicons name="call-outline" size={scale(16)} color="#64748B" />
                        <Text style={styles.infoText}>{item.mobile}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Ionicons name="briefcase-outline" size={scale(16)} color="#64748B" />
                        <Text style={styles.infoText}>{roleStr}</Text>
                    </View>
                    {item.remarks ? (
                        <View style={styles.remarksBox}>
                            <Text style={styles.remarksLabel}>Remarks:</Text>
                            <Text style={styles.remarksText}>{item.remarks}</Text>
                        </View>
                    ) : null}
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            {renderHeader()}
            
            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : leads.length === 0 ? (
                <View style={styles.centerContainer}>
                    <Ionicons name="folder-open-outline" size={scale(60)} color="#CBD5E1" />
                    <Text style={styles.emptyText}>No Social Media Leads found.</Text>
                </View>
            ) : (
                <FlatList
                    data={leads}
                    keyExtractor={(item) => (item.id || Math.random()).toString()}
                    renderItem={renderLeadCard}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 16,
        paddingTop: 10,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
        zIndex: 10,
    },
    headerBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0F172A',
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 2,
        fontWeight: '500',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        color: '#94A3B8',
        fontWeight: '600',
    },
    listContainer: {
        padding: 16,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        paddingBottom: 12,
    },
    sourceTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    sourceTagText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '700',
        marginLeft: 4,
    },
    dateText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
    },
    cardBody: {
        paddingTop: 4,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    nameText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1E293B',
        marginLeft: 8,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    infoText: {
        fontSize: 14,
        color: '#475569',
        fontWeight: '500',
        marginLeft: 8,
    },
    remarksBox: {
        backgroundColor: '#F8FAFC',
        padding: 12,
        borderRadius: 8,
        marginTop: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    remarksLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#64748B',
        marginBottom: 4,
    },
    remarksText: {
        fontSize: 14,
        color: '#334155',
    },
});

export default SocialMediaLeadsListScreen;
