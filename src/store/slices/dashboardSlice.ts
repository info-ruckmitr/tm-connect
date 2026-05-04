/**
 * Dashboard Slice
 * Manages dashboard stats state
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CallHistoryItem {
    process: string;
    total: string;
}

interface CallsPending {
    total: number;
    registered_users: number;
    social_media_leads: number;
}

interface LeadsDistribution {
    period: {
        from: string;
        to: string;
    };
    total_leads: number;
    registered_users: {
        total: number;
        drivers: number;
        transporters: number;
    };
    social_media_leads: {
        total: number;
        unique_mobiles: number;
        by_source: {
            facebook: number;
            instagram: number;
            whatsapp: number;
            tollfree: number;
            OBD: number;
            other: number;
        };
    };
}

interface DashboardState {
    callsPending: CallsPending;
    callHistory: CallHistoryItem[];
    feedbackMissing: number;
    subscriptions: number;
    callTime: string;
    idleTime: string;
    navTime: string;
    leadsDistribution: LeadsDistribution;
    loading: boolean;
    error: string | null;
}

const initialState: DashboardState = {
    callsPending: {
        total: 0,
        registered_users: 0,
        social_media_leads: 0,
    },
    callHistory: [],
    feedbackMissing: 0,
    subscriptions: 0,
    callTime: '0s',
    idleTime: '0s',
    navTime: '0s',
    leadsDistribution: {
        period: { from: '', to: '' },
        total_leads: 0,
        registered_users: { total: 0, drivers: 0, transporters: 0 },
        social_media_leads: { total: 0, unique_mobiles: 0, by_source: { facebook: 0, instagram: 0, whatsapp: 0, tollfree: 0, OBD: 0, other: 0 } },
    },
    loading: false,
    error: null,
};

const dashboardSlice = createSlice({
    name: 'dashboard',
    initialState,
    reducers: {
        fetchDashboardStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        fetchDashboardSuccess: (state, action: PayloadAction<{
            calls_pending: CallsPending;
            call_history: CallHistoryItem[];
            feedback_missing: number;
            subscriptions: number;
            call_time: string;
            idle_time: string;
            nav_time: string;
            leads_distribution: LeadsDistribution;
        }>) => {
            state.callsPending = action.payload.calls_pending || initialState.callsPending;
            state.callHistory = action.payload.call_history || [];
            state.feedbackMissing = action.payload.feedback_missing || 0;
            state.subscriptions = action.payload.subscriptions || 0;
            state.callTime = action.payload.call_time || '0s';
            state.idleTime = action.payload.idle_time || '0s';
            state.navTime = action.payload.nav_time || '0s';
            state.leadsDistribution = action.payload.leads_distribution || initialState.leadsDistribution;
            state.loading = false;
            state.error = null;
        },
        fetchDashboardFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        clearDashboardError: (state) => {
            state.error = null;
        },
    },
});

export const {
    fetchDashboardStart,
    fetchDashboardSuccess,
    fetchDashboardFailure,
    clearDashboardError,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
