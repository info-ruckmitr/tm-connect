import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminTabNavigator from './AdminTabNavigator';
import RegistrationLeadsScreen from '../../screens/admin/RegistrationLeadsScreen';
import SocialLeadsScreen from '../../screens/admin/SocialLeadsScreen';
import AllCallsScreen from '../../screens/admin/AllCallsScreen';
import TeamMemberDetailScreen from '../../screens/admin/TeamMemberDetailScreen';
import MemberCallsListScreen from '../../screens/admin/MemberCallsListScreen';

const Stack = createNativeStackNavigator();

const AdminNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="MainTabs" component={AdminTabNavigator} />
            <Stack.Screen name="RegistrationLeads" component={RegistrationLeadsScreen} />
            <Stack.Screen name="SocialLeads" component={SocialLeadsScreen} />
            <Stack.Screen name="AllCalls" component={AllCallsScreen} />
            <Stack.Screen name="TeamMemberDetail" component={TeamMemberDetailScreen} />
            <Stack.Screen name="MemberCallsList" component={MemberCallsListScreen} />
        </Stack.Navigator>
    );
};

export default AdminNavigator;
