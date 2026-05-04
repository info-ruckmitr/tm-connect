import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Colors } from '../../../theme/colors';

interface LeadCardProps {
    item: {
        id: string;
        company: string;
        contactName: string;
        value: string;
        priority: 'High' | 'Medium' | 'Low';
        assignedTo: string;
        status: 'New' | 'In Progress' | 'Converted' | 'Lost';
        time: string;
    };
    onPress?: () => void;
    onCallPress?: () => void;
}

export const LeadCard = ({ item, onPress, onCallPress }: LeadCardProps) => {
    const priorityColors = {
        High: { bg: '#FEE2E2', text: '#DC2626' },
        Medium: { bg: '#FEF3C7', text: '#D97706' },
        Low: { bg: '#F0F9FF', text: '#0284C7' }
    };

    const statusColors = {
        New: { bg: '#EFF6FF', text: '#2563EB', icon: 'sparkles' },
        'In Progress': { bg: '#F5F3FF', text: '#7C3AED', icon: 'time' },
        Converted: { bg: '#F0FDF4', text: '#16A34A', icon: 'checkmark-circle' },
        Lost: { bg: '#F8FAFC', text: '#64748B', icon: 'close-circle' }
    };

    const pStyle = priorityColors[item.priority];
    const sStyle = statusColors[item.status];

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
            <View style={styles.cardHeader}>
                <View style={styles.titleGroup}>
                    <Text style={styles.companyName} numberOfLines={1}>{item.company}</Text>
                    <Text style={styles.contactPoint}>{item.contactName} • {item.id}</Text>
                </View>
                <View style={[styles.priorityBadge, { backgroundColor: pStyle.bg }]}>
                    <Text style={[styles.priorityText, { color: pStyle.text }]}>{item.priority}</Text>
                </View>
            </View>

            <View style={styles.cardDetails}>
                <View style={styles.detailItem}>
                    <Ionicons name="cash-outline" size={14} color="#94A3B8" />
                    <Text style={styles.detailValue}>{item.value}</Text>
                </View>
                <View style={styles.detailItem}>
                    <Ionicons name="person-outline" size={14} color="#94A3B8" />
                    <Text style={styles.detailValue}>{item.assignedTo}</Text>
                </View>
                <View style={styles.detailItem}>
                    <Ionicons name="time-outline" size={14} color="#94A3B8" />
                    <Text style={styles.detailValue}>{item.time}</Text>
                </View>
            </View>

            <View style={styles.cardFooter}>
                <View style={[styles.statusBadge, { backgroundColor: sStyle.bg }]}>
                    <Ionicons name={sStyle.icon as any} size={14} color={sStyle.text} />
                    <Text style={[styles.statusText, { color: sStyle.text }]}>{item.status}</Text>
                </View>
                <TouchableOpacity style={styles.callActionButton} onPress={onCallPress}>
                    <Ionicons name="call" size={18} color="#FFF" />
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#1E293B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    titleGroup: {
        flex: 1,
        paddingRight: 10,
    },
    companyName: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 2,
    },
    contactPoint: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    priorityBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    priorityText: {
        fontSize: 10,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
    cardDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#F8FAFC',
        marginBottom: 12,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    detailValue: {
        fontSize: 12,
        fontWeight: '600',
        color: '#475569',
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 10,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '700',
    },
    callActionButton: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#10B981',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 4,
    }
});
