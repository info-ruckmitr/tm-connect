import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MatchmakingTabNavigator from './MatchmakingTabNavigator';
import JobApplicantsScreen from '../../screens/matchmaking-telecalling/JobApplicantsScreen';
import JobDetailsScreen from '../../screens/matchmaking-telecalling/JobDetailsScreen';
import JobCallLogsScreen from '../../screens/matchmaking-telecalling/JobCallLogsScreen';
import MatchMakingHistoryScreen from '../../screens/matchmaking-telecalling/MatchMakingHistoryScreen';
import { TransporterProfileScreen } from '../../screens/shared/TransporterProfile';
import DriverProfileScreen from '../../screens/welcome-telecalling/DriverProfileScreen';
import SocialLeadProfileScreen from '../../screens/matchmaking-telecalling/SocialLeadProfileScreen';
import { CallHistoryScreen } from '../../screens/shared/CallHistory';
import MatchmakingFeedbackScreen from '../../screens/matchmaking-telecalling/MatchmakingFeedbackScreen';
import ApplicantFeedbackScreen from '../../screens/matchmaking-telecalling/components/ApplicantFeedbackScreen';
import CallFeedbackScreen from '../../screens/welcome-telecalling/CallFeedbackScreen';
import MatchmakingJobsListScreen from '../../screens/matchmaking-telecalling/MatchmakingJobsListScreen';
import AdminApprovalScreen from '../../screens/matchmaking-telecalling/AdminApproval/AdminApprovalScreen';
import MatchmakingLeadsScreen from '../../screens/matchmaking-telecalling/components/MatchmakingLeadsScreen';
import CallHistoryListScreen from '../../screens/matchmaking-telecalling/components/CallHistoryListScreen';
import SelectedCandidatesScreen from '../../screens/matchmaking-telecalling/components/SelectedCandidatesScreen';
import ScreeningResultsScreen from '../../screens/matchmaking-telecalling/ScreeningResultsScreen';
import SubscriptionsListScreen from '../../screens/common/SubscriptionsListScreen';
import GreenlineAnalyticsScreen from '../../screens/matchmaking-telecalling/GreenlineAnalyticsScreen';
import ApplicantMapScreen from '../../screens/matchmaking-telecalling/ApplicantMapScreen';
import AddLeadScreen from '../../screens/welcome-telecalling/AddLeadScreen';
import SocialMediaLeadsListScreen from '../../screens/welcome-telecalling/SocialMediaLeadsListScreen';
import SelfSubscriptionsScreen from '../../screens/welcome-telecalling/SelfSubscriptionsScreen';
import LeadsSearchScreen from '../../screens/matchmaking-telecalling/LeadsSearchScreen';
import NotConnectedLeadsScreen from '../../screens/matchmaking-telecalling/NotConnectedLeadsScreen';
import CallbackRequestsScreen from '../../screens/matchmaking-telecalling/CallbackRequestsScreen';
import NotConnectedCallsScreen from '../../screens/welcome-telecalling/NotConnectedCallsScreen';
import GreenlinePendingScreen from '../../screens/matchmaking-telecalling/GreenlinePendingScreen';
const Stack = createNativeStackNavigator();

const MatchmakingTelecallingNavigator = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen
                name="MainTabs"
                component={MatchmakingTabNavigator}
            />
            <Stack.Screen name="SubscriptionsList" component={SubscriptionsListScreen} />
            <Stack.Screen
                name="JobApplicants"
                component={JobApplicantsScreen}
            />
            <Stack.Screen
                name="JobDetails"
                component={JobDetailsScreen}
            />
            <Stack.Screen
                name="JobCallLogs"
                component={JobCallLogsScreen}
            />
            <Stack.Screen
                name="MatchMakingHistory"
                component={MatchMakingHistoryScreen}
            />
            <Stack.Screen
                name="TransporterProfile"
                component={TransporterProfileScreen}
            />
            <Stack.Screen
                name="DriverProfile"
                component={DriverProfileScreen}
            />
            <Stack.Screen
                name="SocialLeadProfile"
                component={SocialLeadProfileScreen}
            />
            <Stack.Screen
                name="CallHistory"
                component={CallHistoryScreen}
            />
            <Stack.Screen
                name="MatchmakingFeedback"
                component={MatchmakingFeedbackScreen}
            />
            <Stack.Screen
                name="ApplicantFeedback"
                component={ApplicantFeedbackScreen}
            />
            <Stack.Screen
                name="CallFeedback"
                component={CallFeedbackScreen}
            />
            <Stack.Screen
                name="MatchmakingJobsList"
                component={MatchmakingJobsListScreen}
            />
            <Stack.Screen
                name="AdminApproval"
                component={AdminApprovalScreen}
            />
            <Stack.Screen
                name="MatchmakingLeads"
                component={MatchmakingLeadsScreen}
            />
            <Stack.Screen
                name="CallHistoryList"
                component={CallHistoryListScreen}
            />
            <Stack.Screen
                name="SelectedCandidates"
                component={SelectedCandidatesScreen}
            />
            <Stack.Screen
                name="ScreeningResults"
                component={ScreeningResultsScreen}
            />
            <Stack.Screen
                name="GreenlineAnalytics"
                component={GreenlineAnalyticsScreen}
            />
            <Stack.Screen
                name="ApplicantMap"
                component={ApplicantMapScreen}
            />
            <Stack.Screen name="AddLead" component={AddLeadScreen} />
            <Stack.Screen name="SocialMediaLeadsList" component={SocialMediaLeadsListScreen} />
            <Stack.Screen name="SelfSubscriptions" component={SelfSubscriptionsScreen} />
            <Stack.Screen name="LeadsSearch" component={LeadsSearchScreen} />
            <Stack.Screen name="NotConnectedLeads" component={NotConnectedLeadsScreen} />
            <Stack.Screen name="CallbackRequests" component={CallbackRequestsScreen} />
            <Stack.Screen name="NotConnectedCalls" component={NotConnectedCallsScreen} />
            <Stack.Screen name="GreenlinePending" component={GreenlinePendingScreen} />
        </Stack.Navigator>
    );
};

export default MatchmakingTelecallingNavigator;
