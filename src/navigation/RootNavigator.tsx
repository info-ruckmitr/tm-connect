import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppSelector, useAppDispatch } from '../store';
import { MainNavigator } from './MainNavigator';
import { LoginScreen, ForgotPasswordScreen, ResetPasswordScreen } from '../screens/auth';
import { View, ActivityIndicator, Text } from 'react-native';
import { Colors } from '../theme/colors';
import { checkAuth } from '../store/actions/authActions';
import { AppState, DeviceEventEmitter, NativeModules } from 'react-native';
import { navigationRef } from './navigationRef';
import IncomingCallScreen from '../screens/incoming-call/IncomingCallScreen';
import ForceUpdatePopup from '../components/ForceUpdatePopup';

const Stack = createNativeStackNavigator();

export const RootNavigator = () => {
    const dispatch = useAppDispatch();
    const { isAuthenticated, loading, user } = useAppSelector(state => state.auth);

    useEffect(() => {
        dispatch(checkAuth());
    }, [dispatch]);

    // Handle Incoming Call Navigation (from native bridge)
    useEffect(() => {
        if (!isAuthenticated || !user) return;

        const checkCallData = async () => {
            const { IncomingCallModule } = NativeModules;
            if (!IncomingCallModule) return;
            const callData = await IncomingCallModule.getCallData();
            if (callData) {
                console.log('--- FOUND CALL DATA, NAVIGATING ---', callData);
                navigationRef.current?.navigate('IncomingCall', callData);
            }
        };

        const timer = setTimeout(checkCallData, 500);

        // Also when app comes to foreground
        const appStateSub = AppState.addEventListener('change', (nextAppState) => {
            if (nextAppState === 'active') setTimeout(checkCallData, 300);
        });

        // Listen for native accept event
        const callAcceptedSub = DeviceEventEmitter.addListener('onCallAccepted', () => {
            console.log('--- ON CALL ACCEPTED EVENT ---');
            setTimeout(checkCallData, 300);
        });

        return () => {
            clearTimeout(timer);
            appStateSub.remove();
            callAcceptedSub.remove();
        };
    }, [isAuthenticated, user]);

    // Show loading screen while checking auth state
    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' }}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={{ marginTop: 16, fontSize: 16, color: '#64748B', fontWeight: '600' }}>
                    Loading...
                </Text>
            </View>
        );
    }

    return (
        <NavigationContainer ref={navigationRef}>
            <ForceUpdatePopup visible={true} />
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {isAuthenticated && user ? (
                    <>
                        <Stack.Screen name="App" component={MainNavigator} />
                        <Stack.Screen
                            name="IncomingCall"
                            component={IncomingCallScreen}
                            options={{ animation: 'fade', gestureEnabled: false }}
                        />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Auth" component={LoginScreen} />
                        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};
