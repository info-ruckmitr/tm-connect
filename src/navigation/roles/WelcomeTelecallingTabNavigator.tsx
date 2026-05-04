import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, Vibration, AppState, AppStateStatus } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import WelcomeHomeScreen from '../../screens/welcome-telecalling/WelcomeHomeScreen';
import PendingCallsScreen from '../../screens/welcome-telecalling/PendingCallsScreen';
import PerformanceScreen from '../../screens/welcome-telecalling/PerformanceScreen';
import TrendsScreen from '../../screens/welcome-telecalling/TrendsScreen';
import ProfileScreen from '../../screens/welcome-telecalling/ProfileScreen';
import { Colors } from '../../theme/colors';
import { getPendingFeedback } from '../../utils/feedbackHelper';


const Tab = createBottomTabNavigator();

/* ----------------------------- TAB ICON ----------------------------- */
const TabIcon = ({
    focused,
    iconName,
}: {
    focused: boolean;
    iconName: string;
}) => {
    const iconSize = 25;
    const iconColor = focused ? '#FFFFFF' : '#000000';

    const renderIcon = () => {
        switch (iconName) {
            case 'home':
                return <Ionicons name="grid-outline" size={iconSize} color={iconColor} />;
            case 'pending_call':
                return <Ionicons name="call-outline" size={iconSize} color={iconColor} />;
            case 'performance':
                return <Ionicons name="stats-chart-outline" size={iconSize} color={iconColor} />;
            case 'trends':
                return <Ionicons name="trending-up" size={iconSize} color={iconColor} />;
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

/* ----------------------------- NAVIGATOR ----------------------------- */
const WelcomeTelecallingTabNavigator = () => {
    const navigation = useNavigation<any>();

    useEffect(() => {
        const checkFeedback = async () => {
            const pending = await getPendingFeedback();
            if (pending) {
                // Now that we are inside the context of the Stack.Navigator,
                // 'CallFeedback' is a valid screen name.
                navigation.navigate('CallFeedback', pending);
            }
        };

        // Initial check on mount
        checkFeedback();

        // Foreground check
        const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
            if (nextAppState === 'active') {
                checkFeedback();
            }
        });

        return () => subscription.remove();
    }, [navigation]);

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
                name="Home"
                component={WelcomeHomeScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="home" />,
                }}
            />
            <Tab.Screen
                name="pending_call"
                component={PendingCallsScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="pending_call" />,
                }}
            />
            <Tab.Screen
                name="Performance"
                component={PerformanceScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="performance" />,
                }}
            />
            <Tab.Screen
                name="Trends"
                component={TrendsScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="trends" />,
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                listeners={{ tabPress: () => Vibration.vibrate(30) }}
                options={{
                    tabBarIcon: ({ focused }) => <TabIcon focused={focused} iconName="profile" />,
                }}
            />
        </Tab.Navigator>
    );
};

export default WelcomeTelecallingTabNavigator;

/* ----------------------------- STYLES ----------------------------- */
const styles = StyleSheet.create({

    /* ── Floating Black Pill Bar ── */
    tabBar: {
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: 16,
        height: 68,
        backgroundColor: 'white',   // ← BLACK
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

    /* ── Blue Circle — ACTIVE ── */
    activeCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.primary,   // ← BLUE circle
        alignItems: 'center',
        justifyContent: 'center',
    },

    /* ── No background — INACTIVE ── */
    inactiveIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        // backgroundColor: '#000',
        opacity: 0.55,
    },
});