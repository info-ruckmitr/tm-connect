import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MargdarshakHomeScreen from '../../screens/margdarshak/MargdarshakHomeScreen';

const Stack = createNativeStackNavigator();

const MargdarshakNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="MargdarshakHome" component={MargdarshakHomeScreen} />
        </Stack.Navigator>
    );
};

export default MargdarshakNavigator;
