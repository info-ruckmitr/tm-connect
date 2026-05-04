/**
 * Performance Slice
 * Manages performance stats, earnings, and bonus data
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface PerformanceStats {
    callsPending: number;
    feedback: number;
    subscriptions: number;
    callTime: string;
    navTime: string;
    idleTime: string;
}

interface Earnings {
    currentMonth: string;
    pending: string;
    paidOut: string;
}

interface Bonus {
    progress: number;
    target: string;
    description: string;
}

interface PerformanceState {
    stats: PerformanceStats;
    earnings: Earnings;
    bonus: Bonus;
    loading: boolean;
    error: string | null;
}

const initialState: PerformanceState = {
    stats: {
        callsPending: 0,
        feedback: 0,
        subscriptions: 0,
        callTime: '0h 0m',
        navTime: '0m',
        idleTime: '0m',
    },
    earnings: {
        currentMonth: '₹0',
        pending: '₹0',
        paidOut: '₹0',
    },
    bonus: {
        progress: 0,
        target: '₹5,000',
        description: '',
    },
    loading: false,
    error: null,
};

const performanceSlice = createSlice({
    name: 'performance',
    initialState,
    reducers: {
        fetchPerformanceStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        fetchPerformanceSuccess: (state, action: PayloadAction<Partial<PerformanceState>>) => {
            if (action.payload.stats) state.stats = action.payload.stats;
            if (action.payload.earnings) state.earnings = action.payload.earnings;
            if (action.payload.bonus) state.bonus = action.payload.bonus;
            state.loading = false;
        },
        fetchPerformanceFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        updateStats: (state, action: PayloadAction<Partial<PerformanceStats>>) => {
            state.stats = { ...state.stats, ...action.payload };
        },
        updateEarnings: (state, action: PayloadAction<Partial<Earnings>>) => {
            state.earnings = { ...state.earnings, ...action.payload };
        },
        updateBonus: (state, action: PayloadAction<Partial<Bonus>>) => {
            state.bonus = { ...state.bonus, ...action.payload };
        },
        clearError: (state) => {
            state.error = null;
        },
    },
});

export const {
    fetchPerformanceStart,
    fetchPerformanceSuccess,
    fetchPerformanceFailure,
    updateStats,
    updateEarnings,
    updateBonus,
    clearError,
} = performanceSlice.actions;

export default performanceSlice.reducer;
