import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, Vibration } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import InterviewSchedulerHomeScreen from '../../screens/interview-scheduler/InterviewSchedulerHomeScreen';
import InterviewSchedulerCallHistory from '../../screens/interview-scheduler/InterviewSchedulerCallHistory';
import InterviewSchedulerAnalyticsScreen from '../../screens/interview-scheduler/InterviewSchedulerAnalyticsScreen';
import MatchmakingLeaderboardScreen from '../../screens/matchmaking-telecalling/MatchmakingLeaderboardScreen';
import ProfileScreen from '../../screens/matchmaking-telecalling/ProfileScreen';
import { Colors } from '../../theme/colors';

const Tab = createBottomTabNavigator();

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

const TabIcon = ({ focused, iconName }: { focused: boolean; iconName: string }) => {
    const iconSize = 25;
    const iconColor = focused ? '#FFFFFF' : '#000000';
    const renderIcon = () => {
        switch (iconName) {
            case 'home': return <Ionicons name="grid-outline" size={iconSize} color={iconColor} />;
            case 'callHistory': return <Ionicons name="call-outline" size={iconSize} color={iconColor} />;
            case 'analytics': return <Ionicons name="bar-chart-outline" size={iconSize} color={iconColor} />;
            case 'queue': return <Ionicons name="trophy-outline" size={iconSize} color={iconColor} />;
            case 'profile': return <Ionicons name="person-outline" size={iconSize} color={iconColor} />;
            default: return null;
        }
    };
    return (
        <View style={focused ? styles.activeCircle : styles.inactiveIcon}>
            {renderIcon()}
        </View>
    );
};

const InterviewSchedulerTabNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarLabel: () => null,
                tabBarStyle: styles.tabBar,
                tabBarItemStyle: styles.tabItem,
            }}
        >
            <Tab.Screen
                name="Home"
                component={InterviewSchedulerHomeScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="home" /> }}
            />
            <Tab.Screen
                name="CallHistoryTab"
                component={InterviewSchedulerCallHistory}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="callHistory" /> }}
            />
            <Tab.Screen
                name="Analytics"
                component={InterviewSchedulerAnalyticsScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="analytics" /> }}
            />
            <Tab.Screen
                name="Queue"
                component={MatchmakingLeaderboardScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="queue" /> }}
            />
            <Tab.Screen
                name="ProfileTab"
                component={ProfileScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{ tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="profile" /> }}
            />
        </Tab.Navigator>
    );
};

export default InterviewSchedulerTabNavigator;
