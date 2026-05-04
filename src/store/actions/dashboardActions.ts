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
        
        // Store the request promise for deduplication
        currentDashboardRequest = api.performance.getDashboard();
        const response = await currentDashboardRequest;

        console.log('Dashboard API Response:', response);

        if (response.success && response.data) {
            // The API returns: {"status": true, "data": {...}}
            // So response.data contains the whole object with status and data
            const dashboardData = response.data.data || response.data;
            
            console.log('Dashboard Data:', dashboardData);
            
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
