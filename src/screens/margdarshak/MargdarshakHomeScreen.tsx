import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const MargdarshakHomeScreen = () => {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Margdarshak Dashboard</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
    },
});

export default MargdarshakHomeScreen;
