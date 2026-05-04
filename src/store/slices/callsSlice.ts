/**
 * Calls Slice
 * Manages call history and call-related state
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CallRecord {
    id: string;
    type: 'MANUAL_CALL' | 'IVR_CALL';
    status: 'Interested' | 'No Answer' | 'Callback Scheduled';
    dateTime: string;
    duration: string;
    assignedTo?: string;
    notes?: string;
    hasRecording?: boolean;
}

interface CallsState {
    callHistory: CallRecord[];
    activeCall: CallRecord | null;
    loading: boolean;
    error: string | null;
}

const initialState: CallsState = {
    callHistory: [],
    activeCall: null,
    loading: false,
    error: null,
};

const callsSlice = createSlice({
    name: 'calls',
    initialState,
    reducers: {
        fetchCallHistoryStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        fetchCallHistorySuccess: (state, action: PayloadAction<CallRecord[]>) => {
            state.callHistory = action.payload;
            state.loading = false;
        },
        fetchCallHistoryFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        setActiveCall: (state, action: PayloadAction<CallRecord | null>) => {
            state.activeCall = action.payload;
        },
        addCallRecord: (state, action: PayloadAction<CallRecord>) => {
            state.callHistory.unshift(action.payload);
        },
        updateCallRecord: (state, action: PayloadAction<CallRecord>) => {
            const index = state.callHistory.findIndex(call => call.id === action.payload.id);
            if (index !== -1) {
                state.callHistory[index] = action.payload;
            }
        },
        clearError: (state) => {
            state.error = null;
        },
    },
});

export const {
    fetchCallHistoryStart,
    fetchCallHistorySuccess,
    fetchCallHistoryFailure,
    setActiveCall,
    addCallRecord,
    updateCallRecord,
    clearError,
} = callsSlice.actions;

export default callsSlice.reducer;
