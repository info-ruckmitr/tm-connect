import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';

const MatchmakingPlaceholderScreen = ({ route }: any) => {
    return (
        <View style={styles.container}>
            <Text style={styles.text}>{route.name} Screen</Text>
            <Text style={styles.subtext}>Coming Soon...</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
    },
    text: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
    },
    subtext: {
        fontSize: 16,
        color: Colors.textSecondary,
        marginTop: 8,
    },
});

export default MatchmakingPlaceholderScreen;
