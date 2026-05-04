import AsyncStorage from '@react-native-async-storage/async-storage';

const PENDING_FEEDBACK_KEY = '@pending_feedback';

export interface PendingFeedback {
    leadData: any;
    callType: 'manual' | 'ivr';
    timestamp: number;
    callHistoryId?: string; // ID from the manual call API response
    callLogId?: string; // ID from the IVR call API response
    isSocialMedia?: boolean; // Flag to indicate if this is a social media lead
    jobBriefId?: number | string; // ID from the job brief manual call API response
    isJobBriefCall?: boolean; // Flag to indicate if this is a job brief call
}

export const savePendingFeedback = async (data: PendingFeedback) => {
    try {
        await AsyncStorage.setItem(PENDING_FEEDBACK_KEY, JSON.stringify(data));
    } catch (e) {
        console.error('Error saving pending feedback', e);
    }
};

export const getPendingFeedback = async (): Promise<PendingFeedback | null> => {
    try {
        const val = await AsyncStorage.getItem(PENDING_FEEDBACK_KEY);
        return val ? JSON.parse(val) : null;
    } catch (e) {
        console.error('Error getting pending feedback', e);
        return null;
    }
};

export const clearPendingFeedback = async () => {
    try {
        await AsyncStorage.removeItem(PENDING_FEEDBACK_KEY);
    } catch (e) {
        console.error('Error clearing pending feedback', e);
    }
};
