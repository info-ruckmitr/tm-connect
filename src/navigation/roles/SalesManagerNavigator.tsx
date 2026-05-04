import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SalesManagerTabNavigator from './SalesManagerTabNavigator';
import SalesLoadsMapScreen from '../../screens/sales-manager/SalesLoadsMapScreen';
import AddLeadScreen from '../../screens/sales-manager/AddLeadScreen';
import TruckerBidsScreen from '../../screens/sales-manager/TruckerBidsScreen';
import TransporterProfileScreen from '../../screens/sales-manager/TransporterProfileScreen';
import ShipperProfileScreen from '../../screens/sales-manager/ShipperProfileScreen';
import LoadDetailsScreen from '../../screens/sales-manager/LoadDetailsScreen';

const Stack = createNativeStackNavigator();

const SalesManagerNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="SalesTabHome" component={SalesManagerTabNavigator} />
            <Stack.Screen name="SalesLeadsList" component={SalesLoadsMapScreen} />
            <Stack.Screen name="AddLead" component={AddLeadScreen} />
            <Stack.Screen name="TruckerBids" component={TruckerBidsScreen} />
            <Stack.Screen name="TransporterProfile" component={TransporterProfileScreen} />
            <Stack.Screen name="ShipperProfile" component={ShipperProfileScreen} />
            <Stack.Screen name="LoadDetails" component={LoadDetailsScreen} />
        </Stack.Navigator>
    );
};

export default SalesManagerNavigator;
