import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SalesManagerHomeScreen from '../../screens/sales-manager/SalesManagerHomeScreen';

const Stack = createNativeStackNavigator();

const SalesManagerNavigator = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="SalesManagerHome" component={SalesManagerHomeScreen} />
        </Stack.Navigator>
    );
};

export default SalesManagerNavigator;
