import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeTelecallingTabNavigator from './WelcomeTelecallingTabNavigator';
import CallListScreen from '../../screens/welcome-telecalling/CallListScreen';
import CustomerDetailsScreen from '../../screens/welcome-telecalling/CustomerDetailsScreen';
import DriverProfileScreen from '../../screens/welcome-telecalling/DriverProfileScreen';
import { CallHistoryScreen } from '../../screens/shared/CallHistory';
import { TransporterProfileScreen } from '../../screens/shared/TransporterProfile';
import CallFeedbackScreen from '../../screens/welcome-telecalling/CallFeedbackScreen';
import FeedbackMissingScreen from '../../screens/welcome-telecalling/FeedbackMissingScreen';
import SubscriptionsListScreen from '../../screens/common/SubscriptionsListScreen';
import PerformanceCallsScreen from '../../screens/welcome-telecalling/PerformanceCallsScreen';
import AddLeadScreen from '../../screens/welcome-telecalling/AddLeadScreen';
import SocialMediaLeadsListScreen from '../../screens/welcome-telecalling/SocialMediaLeadsListScreen';
import SocialLeadProfileScreen from '../../screens/matchmaking-telecalling/SocialLeadProfileScreen';
import SelfSubscriptionsScreen from '../../screens/welcome-telecalling/SelfSubscriptionsScreen';
import NotConnectedCallsScreen from '../../screens/welcome-telecalling/NotConnectedCallsScreen';
import NotConnectedLeadsScreen from '../../screens/welcome-telecalling/NotConnectedLeadsScreen';
import CallbackRequestsScreen from '../../screens/welcome-telecalling/CallbackRequestsScreen';

const Stack = createNativeStackNavigator();

const WelcomeTelecallingNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="MainTabs" component={WelcomeTelecallingTabNavigator} />
            <Stack.Screen name="CallList" component={CallListScreen} />
            <Stack.Screen name="CustomerDetails" component={CustomerDetailsScreen} />
            <Stack.Screen name="DriverProfile" component={DriverProfileScreen} />
            <Stack.Screen name="TransporterProfile" component={TransporterProfileScreen} />
            <Stack.Screen name="CallHistory" component={CallHistoryScreen} />
            <Stack.Screen name="FeedbackMissing" component={FeedbackMissingScreen} />
            <Stack.Screen name="SubscriptionsList" component={SubscriptionsListScreen} />
            <Stack.Screen name="PerformanceCalls" component={PerformanceCallsScreen} />
            <Stack.Screen name="AddLead" component={AddLeadScreen} />
            <Stack.Screen name="SocialMediaLeadsList" component={SocialMediaLeadsListScreen} />
            <Stack.Screen name="SocialLeadProfile" component={SocialLeadProfileScreen} />
            <Stack.Screen name="SelfSubscriptions" component={SelfSubscriptionsScreen} />
            <Stack.Screen name="NotConnectedCalls" component={NotConnectedCallsScreen} />
            <Stack.Screen name="NotConnectedLeads" component={NotConnectedLeadsScreen} />
            <Stack.Screen name="CallbackRequests" component={CallbackRequestsScreen} />
            <Stack.Screen
                name="CallFeedback"
                component={CallFeedbackScreen}
                options={{
                    gestureEnabled: false,
                    animation: 'slide_from_bottom'
                }}
            />
        </Stack.Navigator>
    );
};

export default WelcomeTelecallingNavigator;
