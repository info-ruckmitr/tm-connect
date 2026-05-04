import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, Vibration } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import SalesManagerHomeScreen from '../../screens/sales-manager/SalesManagerHomeScreen';
import SalesLeadsListScreen from '../../screens/sales-manager/SalesLoadsMapScreen';
import SalesTeamScreen from '../../screens/sales-manager/SalesTeamScreen';
import SalesTruckersScreen from '../../screens/sales-manager/SalesTruckersScreen';
import SalesPerformanceScreen from '../../screens/sales-manager/SalesPerformanceScreen';
import SalesProfileScreen from '../../screens/sales-manager/SalesProfileScreen';
import ShipmentLoadsScreen from '../../screens/sales-manager/ShipmentLoadsScreen';
import { Colors } from '../../theme/colors';
import ShippersScreen from '../../screens/sales-manager/ShippersScreen';

const Tab = createBottomTabNavigator();

const TabIcon = ({ focused, iconName }: { focused: boolean; iconName: string }) => {
    const iconSize = 25;
    const iconColor = focused ? '#FFFFFF' : '#000000';

    const renderIcon = () => {
        switch (iconName) {
            case 'home':
                return <Ionicons name="grid-outline" size={iconSize} color={iconColor} />;
            case 'loadsMap':
                return <Ionicons name="navigate-outline" size={iconSize} color={iconColor} />;
            case 'truckers':
                return <Ionicons name="bus-outline" size={iconSize} color={iconColor} />;
            case 'shipment':
                return <Ionicons name="cube-outline" size={iconSize} color={iconColor} />;
            case 'shippers':
                return <Ionicons name="people-outline" size={iconSize} color={iconColor} />;
            case 'profile':
                return <Ionicons name="person-outline" size={iconSize} color={iconColor} />;
            default:
                return null;
        }
    };

    return (
        <View style={focused ? styles.activeCircle : styles.inactiveIcon}>
            {renderIcon()}
        </View>
    );
};

const SalesManagerTabNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
                tabBarStyle: styles.tabBar,
                tabBarItemStyle: styles.tabItem,
            }}
        >
            <Tab.Screen
                name="SalesHome"
                component={SalesManagerHomeScreen}
                listeners={{ tabPress: () => Vibration.vibrate(20) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="home" />,
                }}
            />
            <Tab.Screen
                name="SalesShippers"
                component={ShippersScreen}
                listeners={{ tabPress: () => Vibration.vibrate(20) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="shippers" />,
                }}
            />
            <Tab.Screen
                name="SalesShipment"
                component={ShipmentLoadsScreen}
                listeners={{ tabPress: () => Vibration.vibrate(20) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="shipment" />,
                }}
            />
            <Tab.Screen
                name="SalesLoadsMap"
                component={SalesLeadsListScreen}
                listeners={{ tabPress: () => Vibration.vibrate(20) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="loadsMap" />,
                }}
            />
            <Tab.Screen
                name="SalesTruckers"
                component={SalesTruckersScreen}
                listeners={{ tabPress: () => Vibration.vibrate(20) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="truckers" />,
                }}
            />

            <Tab.Screen
                name="SalesProfile"
                component={SalesProfileScreen}
                listeners={{ tabPress: () => Vibration.vibrate(20) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="profile" />,
                }}
            />
        </Tab.Navigator>
    );
};

const styles = StyleSheet.create({
    tabBar: {
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: 16,
        height: 68,
        backgroundColor: 'white',
        borderRadius: 50,
        borderTopWidth: 0,
        elevation: 16,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
        paddingBottom: 0,
        margin: 12,
        marginBottom: 0,
        borderColor: 'rgba(255,255,255,0.25)',
        overflow: 'hidden',
    },
    tabItem: {
        flex: 1,
        marginTop: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    inactiveIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: 0.55,
    },
});

export default SalesManagerTabNavigator;
