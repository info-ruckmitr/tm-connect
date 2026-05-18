/**
 * Dashboard Actions
 * Async actions for fetching dashboard stats
 * Optimized with caching and request deduplication
 */

import { AppDispatch } from '../index';
import {
    fetchDashboardStart,
    fetchDashboardSuccess,
    fetchDashboardFailure,
} from '../slices/dashboardSlice';
import { api } from '../../services/api';

// Request deduplication - prevent multiple simultaneous requests
let currentDashboardRequest: Promise<any> | null = null;

// Cache dashboard data for 10 seconds to reduce API calls
let dashboardCache: { data: any; timestamp: number } | null = null;
const CACHE_DURATION = 10000; // 10 seconds

/**
 * Fetch dashboard stats with caching
 */
export const fetchDashboard = (forceRefresh: boolean = false) => async (dispatch: AppDispatch) => {
    try {
        // Check cache first (unless force refresh)
        if (!forceRefresh && dashboardCache) {
            const now = Date.now();
            if (now - dashboardCache.timestamp < CACHE_DURATION) {
                console.log('Using cached dashboard data');
                dispatch(fetchDashboardSuccess(dashboardCache.data));
                return;
            }
        }

        // Request deduplication - if already fetching, return existing promise
        if (currentDashboardRequest) {
            console.log('Deduplicating dashboard request - using existing request');
            return currentDashboardRequest;
        }

        dispatch(fetchDashboardStart());
        
        // Store the request promise for deduplication - using new API
        currentDashboardRequest = api.performance.getDashboardNew();
        const response = await currentDashboardRequest;

        console.log('Dashboard API Response:', JSON.stringify(response, null, 2));

        if (response.success && response.data) {
            // The apiClient wraps the response, so response.data contains the full API response
            // API returns: {"status": true, "data": {...}}
            // apiClient returns: {success: true, data: {"status": true, "data": {...}}}
            
            let dashboardData;
            
            // Check if response.data has status and data properties (nested structure)
            if (response.data.status && response.data.data) {
                dashboardData = response.data.data;
                console.log('Using nested data structure');
            } else {
                dashboardData = response.data;
                console.log('Using direct data structure');
            }
            
            console.log('Dashboard Data (processed):', JSON.stringify(dashboardData, null, 2));
            console.log('Registration Stats:', dashboardData.registration_stats);
            console.log('Social Media Stats:', dashboardData.social_media_stats);
            console.log('Agree for Subscription:', dashboardData.agree_for_subscription);
            
            // Update cache
            dashboardCache = {
                data: dashboardData,
                timestamp: Date.now(),
            };
            
            dispatch(fetchDashboardSuccess(dashboardData));
        } else {
            console.error('Dashboard API Error:', response.error);
            dispatch(fetchDashboardFailure(response.error || 'Failed to fetch dashboard'));
        }
    } catch (error: any) {
        console.error('Dashboard Fetch Error:', error);
        dispatch(fetchDashboardFailure(error.message || 'An error occurred'));
    } finally {
        // Clear the request reference
        currentDashboardRequest = null;
    }
};
