/**
 * Feedback Slice
 * Manages feedback state for driver and transporter
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface DriverFeedbackData {
    callHistoryId?: string;
    callLogId?: string;
    matchId?: string;
    callStatus?: string;
    callFeedback?: string;
    callRemarks?: string;
    matchStatus?: string;
    jobId?: string;
    leadData?: any;
}

export interface TransporterFeedbackData {
    callHistoryId?: string;
    callStatus?: string;
    callFeedback?: string;
    callRemarks?: string;
    leadData?: any;
}

interface FeedbackState {
    driverFeedback: DriverFeedbackData | null;
    transporterFeedback: TransporterFeedbackData | null;
    showTransporterCard: boolean;
    transporterData: any | null;
}

const initialState: FeedbackState = {
    driverFeedback: null,
    transporterFeedback: null,
    showTransporterCard: false,
    transporterData: null,
};

const feedbackSlice = createSlice({
    name: 'feedback',
    initialState,
    reducers: {
        // Store driver feedback when "Driver Wants to Connect with Transporter" is selected
        setDriverFeedback: (state, action: PayloadAction<DriverFeedbackData>) => {
            state.driverFeedback = action.payload;
        },

        // Show transporter card after driver feedback
        showTransporterCard: (state, action: PayloadAction<any>) => {
            state.showTransporterCard = true;
            state.transporterData = action.payload;
        },

        // Store transporter feedback
        setTransporterFeedback: (state, action: PayloadAction<TransporterFeedbackData>) => {
            state.transporterFeedback = action.payload;
        },

        // Clear all feedback after submission
        clearAllFeedback: (state) => {
            state.driverFeedback = null;
            state.transporterFeedback = null;
            state.showTransporterCard = false;
            state.transporterData = null;
        },

        // Clear driver feedback
        clearDriverFeedback: (state) => {
            state.driverFeedback = null;
        },

        // Clear transporter feedback
        clearTransporterFeedback: (state) => {
            state.transporterFeedback = null;
        },

        // Hide transporter card
        hideTransporterCard: (state) => {
            state.showTransporterCard = false;
        },
    },
});

export const {
    setDriverFeedback,
    showTransporterCard,
    setTransporterFeedback,
    clearAllFeedback,
    clearDriverFeedback,
    clearTransporterFeedback,
    hideTransporterCard,
} = feedbackSlice.actions;

export default feedbackSlice.reducer;
