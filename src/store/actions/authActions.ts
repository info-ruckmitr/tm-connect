/**
 * Auth Actions
 * Async actions for authentication
 */

import { AppDispatch } from '../index';
import {
    loginStart,
    loginSuccess,
    loginFailure,
    logout as logoutAction,
    restoreState,
    stopLoading,
} from '../slices/authSlice';
import { api, LoginCredentials } from '../../services/api';
import { apiClient } from '../../services/api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { clearPendingFeedback } from '../../utils/feedbackHelper';

/**
 * Login user
 */
export const login = (credentials: LoginCredentials) => async (dispatch: AppDispatch) => {
    try {
        dispatch(loginStart());
        const response = await api.auth.login(credentials);

        // Check if API call was successful
        if (response.success && response.data) {
            const { status, token, data, message } = response.data;

            // Check if login was successful (status: true)
            if (status) {
                // Set token in API client
                apiClient.setAuthToken(token);

                // Store credentials in AsyncStorage
                await AsyncStorage.setItem('authToken', token);
                await AsyncStorage.setItem('authUser', JSON.stringify(data));

                dispatch(loginSuccess({ user: data, token }));
                return { success: true, message };
            } else {
                // Login failed with status: false
                const errorMessage = message || 'Login failed';
                dispatch(loginFailure(errorMessage));
                return { success: false, error: errorMessage };
            }
        } else {
            // API call failed or returned error
            const errorMessage = response.error || 'Login failed';
            dispatch(loginFailure(errorMessage));
            return { success: false, error: errorMessage };
        }
    } catch (error: any) {
        const errorMessage = error.message || 'An error occurred';
        dispatch(loginFailure(errorMessage));
        return { success: false, error: errorMessage };
    }
};

/**
 * Logout user
 */
export const logout = () => async (dispatch: AppDispatch) => {
    try {
        // Call logout API
        const response = await api.auth.logout();

        // Clear token from API client regardless of API response
        apiClient.clearAuthToken();

        // Clear from AsyncStorage
        await AsyncStorage.removeItem('authToken');
        await AsyncStorage.removeItem('authUser');
        await clearPendingFeedback();

        // Dispatch logout action to clear Redux state
        dispatch(logoutAction());

        // Log the response
        if (response.success && response.data?.status) {
            console.log('Logout successful:', response.data.message);
        }

        return { success: true };
    } catch (error) {
        // Even if API call fails, logout locally
        apiClient.clearAuthToken();
        await AsyncStorage.removeItem('authToken');
        await AsyncStorage.removeItem('authUser');
        await clearPendingFeedback();
        dispatch(logoutAction());

        console.error('Logout error:', error);
        return { success: true }; // Still return success since local logout succeeded
    }
};

/**
 * Check if user is already logged in
 */
export const checkAuth = () => async (dispatch: AppDispatch) => {
    try {
        dispatch(loginStart());
        const token = await AsyncStorage.getItem('authToken');
        const userData = await AsyncStorage.getItem('authUser');

        if (token && userData) {
            const user = JSON.parse(userData);
            apiClient.setAuthToken(token);
            dispatch(restoreState({ user, token }));
            return true;
        } else {
            dispatch(stopLoading());
            return false;
        }
    } catch (error) {
        console.error('Error checking auth state:', error);
        dispatch(stopLoading());
        return false;
    }
};

/**
 * Verify OTP
 */
export const verifyOtp = (otp: string) => async (dispatch: AppDispatch) => {
    try {
        dispatch(loginStart());
        const response = await api.auth.verifyOtp(otp);

        if (response.success && response.data) {
            const { status, token, data } = response.data;

            if (status) {
                apiClient.setAuthToken(token);

                // Store credentials in AsyncStorage
                await AsyncStorage.setItem('authToken', token);
                await AsyncStorage.setItem('authUser', JSON.stringify(data));

                dispatch(loginSuccess({ user: data, token }));
                return { success: true };
            } else {
                dispatch(loginFailure(response.data.message || 'OTP verification failed'));
                return { success: false, error: response.data.message };
            }
        } else {
            dispatch(loginFailure(response.error || 'OTP verification failed'));
            return { success: false, error: response.error };
        }
    } catch (error: any) {
        dispatch(loginFailure(error.message || 'An error occurred'));
        return { success: false, error: error.message };
    }
};
