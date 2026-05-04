import React from 'react';
import { useAppSelector } from '../store';
import { UserRole } from '../constants/roles';

// Import Role Navigators
import WelcomeTelecallingNavigator from './roles/WelcomeTelecallingNavigator';
import MatchmakingTelecallingNavigator from './roles/MatchmakingTelecallingNavigator';
import SalesManagerNavigator from './roles/SalesManagerNavigator';
import MargdarshakNavigator from './roles/MargdarshakNavigator';
import InterviewSchedulerNavigator from './roles/InterviewSchedulerNavigator';
import AdminNavigator from './roles/AdminNavigator';

import { View, Text } from 'react-native';

export const MainNavigator = () => {
    const { user } = useAppSelector(state => state.auth);

    if (!user) return null;

    // Use emp_for field to determine which navigator to show
    switch (user.emp_for) {
        case UserRole.ADMIN:
            return <AdminNavigator />;
        case UserRole.WELCOME_TELECALLING:
            return <WelcomeTelecallingNavigator />;
        case UserRole.MATCHMAKING_TELECALLING:
            return <MatchmakingTelecallingNavigator />;
        case UserRole.SALES_MANAGER:
            return <SalesManagerNavigator />;
        case UserRole.MARGDARSHAK:
            return <MargdarshakNavigator />;
        case UserRole.INTERVIEW_SCHEDULE:
            return <InterviewSchedulerNavigator />;
        default:
            return (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text>Role not recognized: {user.emp_for}</Text>
                    <Text style={{ marginTop: 8, color: '#64748B' }}>
                        Please contact support
                    </Text>
                </View>
            );
    }
};
