import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, Vibration } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import AdminHomeScreen from '../../screens/admin/AdminHomeScreen';
import AdminProfileScreen from '../../screens/admin/AdminProfileScreen';
import TruckMitrOverviewScreen from '../../screens/admin/TruckMitrOverviewScreen';
import { Colors } from '../../theme/colors';

const Tab = createBottomTabNavigator();

const TabIcon = ({ focused, iconName }: { focused: boolean; iconName: string }) => {
    return (
        <View style={focused ? styles.activeCircle : styles.inactiveIcon}>
            <Ionicons 
                name={iconName as any} 
                size={25} 
                color={focused ? Colors.white : Colors.textSecondary} 
            />
        </View>
    );
};

const AdminTabNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarShowLabel: false,
                tabBarStyle: styles.tabBar,
            }}
        >
            <Tab.Screen
                name="AdminHomeTab"
                component={AdminHomeScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="grid-outline" />,
                }}
            />
            <Tab.Screen
                name="TruckMitrOverviewTab"
                component={TruckMitrOverviewScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="bus-outline" />,
                }}
            />
            <Tab.Screen
                name="AdminProfileTab"
                component={AdminProfileScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="person-outline" />,
                }}
            />
        </Tab.Navigator>
    );
};

export default AdminTabNavigator;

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
        elevation: 8,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        margin: 12,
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
        opacity: 0.6,
    },
});
