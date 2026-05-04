import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import InterviewSchedulerTabNavigator from './InterviewSchedulerTabNavigator';
import InterviewSchedulerJobsListScreen from '../../screens/interview-scheduler/InterviewSchedulerJobsListScreen';
import InterviewSchedulerJobDetailsScreen from '../../screens/interview-scheduler/InterviewSchedulerJobDetailsScreen';
import InterviewSchedulerAdminApprovalScreen from '../../screens/interview-scheduler/InterviewSchedulerAdminApprovalScreen';
import InterviewSchedulerFeedbackScreen from '../../screens/interview-scheduler/InterviewSchedulerFeedbackScreen';
import InterviewSchedulerApplicantFeedbackScreen from '../../screens/interview-scheduler/components/InterviewSchedulerApplicantFeedbackScreen';
import InterviewSchedulerApplicantsScreen from '../../screens/interview-scheduler/InterviewSchedulerApplicantsScreen';
import InterviewSchedulerJobCallLogsScreen from '../../screens/interview-scheduler/InterviewSchedulerJobCallLogsScreen';
import { TransporterProfileScreen } from '../../screens/shared/TransporterProfile';
import DriverProfileScreen from '../../screens/welcome-telecalling/DriverProfileScreen';
import MatchMakingHistoryScreen from '../../screens/matchmaking-telecalling/MatchMakingHistoryScreen';

const Stack = createNativeStackNavigator();

const InterviewSchedulerNavigator = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen name="MainTabs" component={InterviewSchedulerTabNavigator} />
            <Stack.Screen name="MatchmakingJobsList" component={InterviewSchedulerJobsListScreen} />
            <Stack.Screen name="JobDetails" component={InterviewSchedulerJobDetailsScreen} />
            <Stack.Screen name="AdminApproval" component={InterviewSchedulerAdminApprovalScreen} />
            <Stack.Screen name="InterviewSchedulerFeedback" component={InterviewSchedulerFeedbackScreen} />
            <Stack.Screen name="InterviewSchedulerApplicantFeedback" component={InterviewSchedulerApplicantFeedbackScreen} />
            <Stack.Screen name="JobApplicants" component={InterviewSchedulerApplicantsScreen} />
            <Stack.Screen name="JobCallLogs" component={InterviewSchedulerJobCallLogsScreen} />
            <Stack.Screen name="TransporterProfile" component={TransporterProfileScreen} />
            <Stack.Screen name="DriverProfile" component={DriverProfileScreen} />
            <Stack.Screen name="MatchMakingHistory" component={MatchMakingHistoryScreen} />
        </Stack.Navigator>
    );
};

export default InterviewSchedulerNavigator;
