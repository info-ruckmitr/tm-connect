import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface CallHistoryLogItemProps {
    type: string;
    time: string;
    duration: string;
    status: string;
}

const CallHistoryLogItem = ({ type, time, duration, status }: CallHistoryLogItemProps) => {
    return (
        <View style={styles.historyItem}>
            <View>
                <Text style={styles.historyType}>{type} Call</Text>
                <Text style={styles.historyTime}>{time} • {duration}</Text>
            </View>
            <View style={[
                styles.historyStatusBadge,
                { backgroundColor: status === 'Completed' || status === 'Success' ? '#D1FAE5' : '#FEF3C7' }
            ]}>
                <Text style={[
                    styles.historyStatusText,
                    { color: status === 'Completed' || status === 'Success' ? '#065F46' : '#92400E' }
                ]}>
                    {status}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    historyItem: {
        backgroundColor: '#FFFFFF',
        padding: 20,
        borderRadius: 15,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    historyType: {
        fontSize: 18,
        fontWeight: '600',
        color: '#0F172A',
    },
    historyTime: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 4,
    },
    historyStatusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    historyStatusText: {
        fontSize: 12,
        fontWeight: '600',
    },
});

export default CallHistoryLogItem;
