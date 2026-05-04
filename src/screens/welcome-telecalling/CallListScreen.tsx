import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';

const MOCK_DATA = [
    { id: '1', name: 'Rahul Sharma', phone: '9876543210', status: 'Pending' },
    { id: '2', name: 'Anita Singh', phone: '8765432109', status: 'In Progress' },
    { id: '3', name: 'Vikram Patel', phone: '7654321098', status: 'Completed' },
];

const CallListScreen = ({ navigation }: any) => {
    const { responsive } = useResponsiveScale();

    const dynamicStyles = StyleSheet.create({
        header: {
            padding: responsive.spacing.lg,
        },
        title: {
            fontSize: responsive.fontSize['2xl'],
        },
        list: {
            padding: responsive.spacing.lg,
        },
        item: {
            padding: responsive.spacing.lg,
            borderRadius: responsive.radius.xl,
            marginBottom: responsive.spacing.md,
        },
        name: {
            fontSize: responsive.fontSize.lg,
        },
        phone: {
            fontSize: responsive.fontSize.base,
            marginTop: responsive.spacing.sm,
        },
        statusBadge: {
            paddingHorizontal: responsive.spacing.md,
            paddingVertical: responsive.spacing.sm,
            borderRadius: responsive.radius['2xl'],
        },
        statusText: {
            fontSize: responsive.fontSize.sm,
        },
    });
    const renderItem = ({ item }: any) => (
        <TouchableOpacity
            style={[styles.item, dynamicStyles.item]}
            onPress={() => navigation.navigate('CustomerDetails', { customer: item })}
        >
            <View>
                <Text style={[styles.name, dynamicStyles.name]}>{item.name}</Text>
                <Text style={[styles.phone, dynamicStyles.phone]}>{item.phone}</Text>
            </View>
            <View style={[styles.statusBadge, dynamicStyles.statusBadge, { backgroundColor: item.status === 'Completed' ? '#D1FAE5' : '#FEF3C7' }]}>
                <Text style={[styles.statusText, dynamicStyles.statusText, { color: item.status === 'Completed' ? '#065F46' : '#92400E' }]}>
                    {item.status}
                </Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={[styles.header, dynamicStyles.header]}>
                <Text style={[styles.title, dynamicStyles.title]}>Pending Calls</Text>
            </View>
            <FlatList
                data={MOCK_DATA}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={[styles.list, dynamicStyles.list]}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        padding: 20,
        backgroundColor: Colors.white,
        borderBottomWidth: 1,
        borderBottomColor: Colors.inputBorder,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: Colors.text,
    },
    list: {
        padding: 20,
    },
    item: {
        backgroundColor: Colors.white,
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
    name: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
    },
    phone: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
});

export default CallListScreen;
