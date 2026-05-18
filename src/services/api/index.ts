/**
 * API Service
 * All API calls organized by role
 */

import axios from 'axios';
import { apiClient, ApiResponse } from './client';
import { WELCOME_TELECALLING_ENDPOINTS, COMMON_ENDPOINTS, MATCHMAKING_TELECALLING_ENDPOINTS, INTERVIEW_SCHEDULER_ENDPOINTS, IVR_CONFIG } from './config';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface LoginCredentials {
    mobile: string;
    password: string;
    fcm_token?: string;
}

export interface LoginResponse {
    status: boolean;
    message: string;
    token: string;
    data: {
        id: number;
        unique_id: string;
        name: string;
        role: string;
        emp_for: string;
        mobile: string;
        employee_details: any;
    };
}

export interface Lead {
    id: string;
    name: string;
    images: string;
    role: string;
    tmid: string;
    state: string;
    age: string;
    exp: string;
    income: string;
    lastCall: string;
    lastCallTime: string;
    feedback: string;
    status: string;
    statusColor: string;
    statusTextColor: string;
    registrationDate?: string;
    subscriptionDate?: string;
}

// ─── Lead Detail Types ──────────────────────────────────────────────────────

export interface LeadProfile {
    id: number;
    unique_id: string;
    name: string;
    mobile: string;
    email: string | null;
    city: string | null;
    state_name: string;
    pincode: string | null;
    address: string | null;
    images: string | null;
    Father_Name: string | null;
    DOB: string | null;
    Sex: string | null;
    Marital_Status: string | null;
    Highest_Education: string | null;
    Driving_Experience: string | null;
    Type_of_License: string | null;
    License_Number: string | null;
    Expiry_date_of_License: string | null;
    Current_Monthly_Income: string | null;
    Expected_Monthly_Income: string | null;
    job_placement: string | null;
    previous_employer: string | null;
    vehicle_type_names: string[];
    profile_completion_percentage: number;
    status: string;
    licence_endorsement?: string[] | null;
    PAN_Number?: string | null;
    Driving_License?: string | null;
    Driving_License_Back?: string | null;
    PAN_Image?: string | null;
}

export interface LeadTrainingVideo {
    video_id: string;
    title: string;
    module: string;
    topic: string;
    thumbnail: string | null;
    watch_time: number;
    is_completed: boolean;
    status_label: string;
}

export interface LeadTraining {
    progress_summary: {
        total_modules: number;
        completed_modules: number;
        completion_percentage: number;
    };
    videos: LeadTrainingVideo[];
}

export interface LeadVerification {
    court_verification: string;
    dl_verification: string;
    pan_verification: string;
    face_match_verification: string;
    dav_verification: string;
    overall_status: string;
}

export interface LeadPlan {
    status: string;
    amount?: string;
    date?: string;
    expiry?: string;
}

export interface LeadDetail {
    profile: LeadProfile;
    training: LeadTraining;
    verification: LeadVerification;
    plan: LeadPlan;
    applied_jobs?: any[];
    applied_jobs_count?: number;
}


export interface Driver {
    id: string;
    name: string;
    tmId: string;
    email: string;
    phone: string;
    isOnline: boolean;
    // Add other driver fields as needed
}

export interface CallRecord {
    id: string;
    type: 'MANUAL_CALL' | 'IVR_CALL';
    status: string;
    dateTime: string;
    duration: string;
    assignedTo?: string;
    notes?: string;
    hasRecording?: boolean;
}

export interface Plan {
    id: string;
    name: string;
    price: string;
    features: string[];
    isActive: boolean;
}

export interface FilterParams {
    status?: string;
    startDate?: string;
    endDate?: string;
    minSalary?: string;
    maxSalary?: string;
}

export interface DashboardData {
    calls_pending: string;
    feedback_missing: number;
    subscriptions: number;
    call_time: string;
    idle_time: string;
    nav_time: string;
}

// ─── WELCOME TELECALLING API ──────────────────────────────────────────────────

export const welcomeTelecallingApi = {
    // ─── Auth APIs ────────────────────────────────────────────────────────────
    auth: {
        login: (credentials: LoginCredentials): Promise<ApiResponse<LoginResponse>> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.AUTH.LOGIN, credentials);
        },

        logout: (): Promise<ApiResponse> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.AUTH.LOGOUT);
        },

        refreshToken: (refreshToken: string): Promise<ApiResponse> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.AUTH.REFRESH_TOKEN, { refreshToken });
        },

        verifyOtp: (otp: string): Promise<ApiResponse> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.AUTH.VERIFY_OTP, { otp });
        },
    },

    // ─── Leads APIs ───────────────────────────────────────────────────────────
    leads: {
        getAll: (params?: FilterParams): Promise<ApiResponse<Lead[]>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.LEADS.GET_ALL, params);
        },

        createSocialLead: (leadData: any): Promise<ApiResponse<any>> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.LEADS.CREATE_SOCIAL_LEAD, leadData);
        },

        getById: (id: string): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.LEADS.GET_BY_ID(id));
        },


        create: (leadData: Partial<Lead>): Promise<ApiResponse<Lead>> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.LEADS.CREATE, leadData);
        },

        update: (id: string, leadData: Partial<Lead>): Promise<ApiResponse<Lead>> => {
            return apiClient.put(WELCOME_TELECALLING_ENDPOINTS.LEADS.UPDATE(id), leadData);
        },

        delete: (id: string): Promise<ApiResponse> => {
            return apiClient.delete(WELCOME_TELECALLING_ENDPOINTS.LEADS.DELETE(id));
        },

        filter: (filters: FilterParams): Promise<ApiResponse<Lead[]>> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.LEADS.FILTER, filters);
        },

        search: (query: string): Promise<ApiResponse<Lead[]>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.LEADS.SEARCH, { q: query });
        },
        getCallHistory: (id: string): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.LEADS.GET_CALL_HISTORY(id));
        },
        getPendingCalls: (params?: any): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.LEADS.PENDING_CALLS, params);
        },
        getFeedbackMissing: (params?: any): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.LEADS.FEEDBACK_MISSING, params);
        },
        getTodayPendingSocial: (params?: any): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.LEADS.TODAY_PENDING_SOCIAL, params);
        },
        initiateManualCall: (params: { unique_id: string, user_id: string, assigned_to: string, process: string }): Promise<ApiResponse<any>> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.LEADS.MANUAL_CALL, params);
        },
        updateManualCall: (params: { id: string, call_status: string, call_feedback: string, call_remarks: string, call_recording?: any }): Promise<ApiResponse<any>> => {
            if (params.call_recording && typeof params.call_recording === 'object' && params.call_recording.uri) {
                const formData = new FormData();
                formData.append('id', params.id);
                formData.append('call_status', params.call_status);
                formData.append('call_feedback', params.call_feedback);
                formData.append('call_remarks', params.call_remarks);
                formData.append('call_recording', params.call_recording);
                return apiClient.postMultipart(WELCOME_TELECALLING_ENDPOINTS.LEADS.MANUAL_CALL_UPDATE, formData);
            }
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.LEADS.MANUAL_CALL_UPDATE, params);
        },
        initiateSocialMediaManualCall: (params: { assigned_id: number, lead_id?: number, name?: string, mobile: string, source?: string, role?: string, lead_remarks?: string }): Promise<ApiResponse<any>> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.LEADS.SOCIAL_MEDIA_MANUAL_CALL, params);
        },
        updateSocialMediaManualCall: (params: { id: string, call_status: string, call_feedbacks?: string, call_remarks?: string, call_recording?: any }): Promise<ApiResponse<any>> => {
            if (params.call_recording && typeof params.call_recording === 'object' && params.call_recording.uri) {
                const formData = new FormData();
                formData.append('id', params.id);
                formData.append('call_status', params.call_status);
                if (params.call_feedbacks) formData.append('call_feedbacks', params.call_feedbacks);
                if (params.call_remarks) formData.append('call_remarks', params.call_remarks);
                formData.append('call_recording', params.call_recording);
                return apiClient.postMultipart(WELCOME_TELECALLING_ENDPOINTS.LEADS.SOCIAL_MEDIA_MANUAL_CALL_UPDATE, formData);
            }
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.LEADS.SOCIAL_MEDIA_MANUAL_CALL_UPDATE, params);
        },
        initiateIvrCall: (params: any): Promise<ApiResponse<any>> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.LEADS.IVR_CALL_INITIATED, params);
        },
        updateIvrCall: (params: { id: string, call_status: string, call_feedback?: string, call_feedbacks?: string, call_remarks: string, call_type?: string, call_recording?: any }): Promise<ApiResponse<any>> => {
            if (params.call_recording && typeof params.call_recording === 'object' && params.call_recording.uri) {
                const formData = new FormData();
                formData.append('id', params.id);
                formData.append('call_status', params.call_status);
                if (params.call_feedbacks) formData.append('call_feedbacks', params.call_feedbacks);
                if (params.call_feedback) formData.append('call_feedback', params.call_feedback);
                formData.append('call_remarks', params.call_remarks);
                if (params.call_type) formData.append('call_type', params.call_type);
                formData.append('call_recording', params.call_recording);
                return apiClient.postMultipart(WELCOME_TELECALLING_ENDPOINTS.LEADS.IVR_CALL_UPDATE, formData);
            }
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.LEADS.IVR_CALL_UPDATE, params);
        },
    },

    // ─── Drivers APIs ─────────────────────────────────────────────────────────
    drivers: {
        getAll: (): Promise<ApiResponse<Driver[]>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.DRIVERS.GET_ALL);
        },

        getById: (id: string): Promise<ApiResponse<Driver>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.DRIVERS.GET_BY_ID(id));
        },

        getProfile: (id: string): Promise<ApiResponse> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.DRIVERS.GET_PROFILE(id));
        },

        updateProfile: (id: string, profileData: any): Promise<ApiResponse> => {
            return apiClient.put(WELCOME_TELECALLING_ENDPOINTS.DRIVERS.UPDATE_PROFILE(id), profileData);
        },

        getDocuments: (id: string): Promise<ApiResponse> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.DRIVERS.GET_DOCUMENTS(id));
        },

        verifyDocument: (id: string, docType: string, verificationData: any): Promise<ApiResponse> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.DRIVERS.VERIFY_DOCUMENT(id, docType), verificationData);
        },
    },

    // ─── Calls APIs ───────────────────────────────────────────────────────────
    calls: {
        getHistory: (driverId: string): Promise<ApiResponse<CallRecord[]>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.CALLS.GET_HISTORY(driverId));
        },

        makeManualCall: (callData: { driverId: string; phone: string }): Promise<ApiResponse> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.CALLS.MAKE_MANUAL_CALL, callData);
        },

        makeIvrCall: (callData: { driverId: string; phone: string }): Promise<ApiResponse> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.CALLS.MAKE_IVR_CALL, callData);
        },

        getCallDetails: (callId: string): Promise<ApiResponse> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.CALLS.GET_CALL_DETAILS(callId));
        },

        getRecording: (callId: string): Promise<ApiResponse> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.CALLS.GET_RECORDING(callId));
        },

        updateCallStatus: (callId: string, status: string): Promise<ApiResponse> => {
            return apiClient.patch(WELCOME_TELECALLING_ENDPOINTS.CALLS.UPDATE_CALL_STATUS(callId), { status });
        },
    },

    // ─── Plans APIs ───────────────────────────────────────────────────────────
    plans: {
        getAll: (): Promise<ApiResponse<Plan[]>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PLANS.GET_ALL);
        },

        getActive: (driverId: string): Promise<ApiResponse<Plan>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PLANS.GET_ACTIVE(driverId));
        },

        subscribe: (planData: { driverId: string; planId: string }): Promise<ApiResponse> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.PLANS.SUBSCRIBE, planData);
        },

        upgrade: (upgradeData: { driverId: string; newPlanId: string }): Promise<ApiResponse> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.PLANS.UPGRADE, upgradeData);
        },
    },

    // ─── Performance APIs ─────────────────────────────────────────────────────
    performance: {
        getStats: (): Promise<ApiResponse> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_STATS);
        },

        getEarnings: (): Promise<ApiResponse> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_EARNINGS);
        },

        getBonus: (): Promise<ApiResponse> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_BONUS);
        },

        getDashboard: (): Promise<ApiResponse<DashboardData>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_DASHBOARD);
        },

        getDashboardNew: (): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_DASHBOARD_NEW);
        },

        getPerformance: (filter?: string): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_PERFORMANCE, { filter });
        },
        getTopPerformance: (filter?: string): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_TOP_PERFORMANCE, { filter });
        },
        getSubscriptions: (params?: { cursor?: string; per_page?: number }): Promise<ApiResponse<any>> => {
            const endpoint = WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_SUBSCRIPTIONS;
            // Build query string explicitly since the backend expects it even for POST
            const qs = params ? `?${new URLSearchParams(params as any).toString()}` : '';
            return apiClient.post(`${endpoint}${qs}`, {});
        },
        getSelfSubscriptions: (params?: { cursor?: number; per_page?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_SELF_SUBSCRIPTIONS, params);
        },
        getPerformanceCalls: (filter?: string, cursor?: string): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_PERFORMANCE_CALLS, { filter, cursor });
        },
        getSocialLeads: (): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_SOCIAL_LEADS);
        },
        getNotConnectedCalls: (): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_NOT_CONNECTED_CALLS);
        },
        getNotConnectedLeads: (params: { date_filter?: string; start_date?: string; end_date?: string; cursor?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_NOT_CONNECTED_LEADS, params);
        },
        getCallbackRequests: (params: { date_filter?: string; start_date?: string; end_date?: string; cursor?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.PERFORMANCE.GET_CALLBACK_REQUESTS, params);
        },
    },

    // ─── Training APIs ────────────────────────────────────────────────────────
    training: {
        getModules: (): Promise<ApiResponse> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.TRAINING.GET_MODULES);
        },

        getProgress: (driverId: string): Promise<ApiResponse> => {
            return apiClient.get(WELCOME_TELECALLING_ENDPOINTS.TRAINING.GET_PROGRESS(driverId));
        },

        completeModule: (moduleId: string): Promise<ApiResponse> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.TRAINING.COMPLETE_MODULE(moduleId));
        },
    },
};

// ─── COMMON API (Used by all roles) ──────────────────────────────────────────

export const commonApi = {
    profile: {
        get: (): Promise<ApiResponse> => {
            return apiClient.get(COMMON_ENDPOINTS.PROFILE.GET);
        },

        update: (profileData: any): Promise<ApiResponse> => {
            return apiClient.put(COMMON_ENDPOINTS.PROFILE.UPDATE, profileData);
        },

        changePassword: (passwordData: { oldPassword: string; newPassword: string }): Promise<ApiResponse> => {
            return apiClient.post(COMMON_ENDPOINTS.PROFILE.CHANGE_PASSWORD, passwordData);
        },
    },

    notifications: {
        getAll: (): Promise<ApiResponse> => {
            return apiClient.get(COMMON_ENDPOINTS.NOTIFICATIONS.GET_ALL);
        },

        markRead: (id: string): Promise<ApiResponse> => {
            return apiClient.patch(COMMON_ENDPOINTS.NOTIFICATIONS.MARK_READ(id));
        },

        markAllRead: (): Promise<ApiResponse> => {
            return apiClient.post(COMMON_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ);
        },
    },

    states: {
        getAll: (): Promise<ApiResponse<any>> => {
            // States API doesn't require authentication
            return axios.get('https://truckmitr.com/api/states');
        },
    },

    // Common IVR Call (used by all roles)
    ivrCall: {
        initiate: (params: {
            transporter_id?: string;
            transporter_tm_id?: string;
            transporter_name?: string;
            transporter_mobile?: string;
            driver_id?: string;
            driver_name?: string;
            driver_mobile?: string;
            driver_tm_id?: string;
            assigned_to: string;
            assigned_name: string;
            assigned_number: string;
            did_number: string;
            process: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.LEADS.IVR_CALL_INITIATED, params);
        },

        update: (params: {
            id: string;
            call_status: string;
            call_feedbacks: string;
            call_remarks: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(WELCOME_TELECALLING_ENDPOINTS.LEADS.IVR_CALL_UPDATE, params);
        },
    },
};

// ─── Matchmaking Telecalling API ──────────────────────────────────────────────
export const matchmakingTelecallingApi = {
    // Dashboard/Home
    home: {
        getStats: (): Promise<ApiResponse> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.HOME);
        },
    },

    // Jobs
    jobs: {
        getAll: (params?: { type?: string; section?: string; status?: string; category?: string; cursor?: number; limit?: number }): Promise<ApiResponse> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.JOBS.GET_ALL, params);
        },

        search: (searchQuery: string, params?: { type?: string }): Promise<ApiResponse> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.JOBS.SEARCH, {
                search: searchQuery,
                type: params?.type || 'regular',
                ...params
            });
        },

        searchPending: (searchQuery: string): Promise<ApiResponse> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.JOBS.SEARCH, {
                search: searchQuery,
                type: 'regular',
                section: 'pending'
            });
        },

        getById: (id: string): Promise<ApiResponse> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.JOBS.GET_BY_ID(id));
        },

        getCategories: (params?: { type?: string }): Promise<ApiResponse> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.JOBS.GET_CATEGORIES, params);
        },

        getApplicants: (jobId: string, params?: { status?: string }): Promise<ApiResponse> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.JOBS.GET_APPLICANTS(jobId), params);
        },

        getGreenlineApplicants: (params?: { status?: string, cursor?: string }): Promise<ApiResponse> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.JOBS.GET_GREENLINE_APPLICANTS, params);
        },

        getCallLogs: (jobId: string): Promise<ApiResponse> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.JOBS.GET_CALL_LOGS(jobId));
        },

        getMatchMakingHistory: (jobId: string): Promise<ApiResponse> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.JOBS.GET_MATCH_MAKING_HISTORY(jobId));
        },
        toggleJobClosure: (jobId: string): Promise<ApiResponse> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.JOBS.TOGGLE_CLOSURE, { job_id: jobId });
        },

        updateStatus: (params: {
            job_id: string;
            match_status: string;
            transporter_id: number;
            transporter_tm_id: string;
            driver_id: number;
            driver_tm_id: string;
            assigned_to: number;
            assigned_name: string;
        }): Promise<ApiResponse> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.JOBS.UPDATE_STATUS, params);
        },
    },

    // Screening
    screening: {
        submit: (params: {
            screened_by: number;
            user_id: number;
            unique_id: string;
            status: string;
            answers: string[];
            telecaller_remarks?: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.SCREENING.SUBMIT, params);
        },

        getResults: (driverId: number): Promise<ApiResponse<any>> => {
            return apiClient.get(`/match-making/driver/${driverId}/screening`);
        },
        updateInterviewAvailability: (params: {
            user_id: number;
            physical_interview_availability: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.SCREENING.UPDATE_INTERVIEW_AVAILABILITY, params);
        },
    },

    // Interview
    interview: {
        action: (params: {
            interview_id: number | string;
            type: 'online' | 'physical';
            action: 'accepted' | 'schedule_requested';
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.INTERVIEW.ACTION, params);
        },
        update: (params: {
            user_id: number;
            transporter_id: number;
            job_id: number;
            online_interview_timing?: string;
            online_interview_status?: string;
            physical_interview_start_date?: string;
            physical_interview_end_date?: string;
            physical_interview_status?: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.INTERVIEW.UPDATE, params);
        },
        submitTripConsent: (params: {
            mobile_number: string;
            user_id: number | string;
            job_id: number | string;
            name: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.INTERVIEW.TRIP_CONSENT, params);
        },
        checkConsent: (params: {
            mobile_number: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.INTERVIEW.CHECK_CONSENT, params);
        },
        getTripDetails: (params: { trip_id: string }): Promise<ApiResponse<any>> => {
            return apiClient.post('/match-making/interview/trip-details', params);
        }
    },

    // Job Brief
    jobBrief: {
        submit: (params: any): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.JOB_BRIEF.SUBMIT, params);
        },
        initiateManualCall: (params: {
            unique_id: string;
            user_id: number | string;
            assigned_to: number | string;
            job_id: string;
            name?: string;
            job_location?: string;
            route?: string;
            vehicle_type?: string;
            license_type?: string;
            experience?: string;
            salary_fixed?: string;
            salary_variable?: string;
            esi_pf?: string;
            food_allowance?: string | number;
            trip_incentive?: string | number;
            rehne_ki_suvidha?: string;
            mileage?: string;
            fast_tag_road_kharcha?: string | number;
            required_drivers?: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.JOB_BRIEF.INITIATE_MANUAL_CALL, params);
        },

        initiateIvrCall: (params: {
            user_id?: string;
            user_name?: string;
            user_mobile?: string;
            user_tm_id?: string;
            assigned_to: string;
            assigned_name: string;
            assigned_number: string;
            did_number: string;
            process: string;
            call_type?: string;
            // legacy fields (optional for backward compat)
            job_id?: string;
            transporter_id?: string;
            transporter_tm_id?: string;
            transporter_name?: string;
            transporter_mobile?: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.JOB_BRIEF.INITIATE_IVR_CALL, params);
        },

        updateManualCall: (params: {
            id: number | string;
            call_status: string;
            call_feedback?: string;
            call_feedbacks?: string;
            call_remarks?: string;
            call_recording?: any;
            call_type?: string;
            match_status?: string;
            driver_name?: string;
            transporter_name?: string;
        }): Promise<ApiResponse<any>> => {
            if (params.call_recording && typeof params.call_recording === 'object' && params.call_recording.uri) {
                const formData = new FormData();
                formData.append('id', String(params.id));
                formData.append('call_status', params.call_status);
                if (params.call_feedbacks) formData.append('call_feedbacks', params.call_feedbacks);
                if (params.call_feedback) formData.append('call_feedback', params.call_feedback);
                if (params.call_remarks) formData.append('call_remarks', params.call_remarks);
                if (params.call_type) formData.append('call_type', params.call_type);
                if (params.match_status) formData.append('match_status', params.match_status);
                if (params.driver_name) formData.append('driver_name', params.driver_name);
                if (params.transporter_name) formData.append('transporter_name', params.transporter_name);
                formData.append('call_recording', params.call_recording);

                return apiClient.postMultipart(MATCHMAKING_TELECALLING_ENDPOINTS.JOB_BRIEF.UPDATE_MANUAL_CALL, formData);
            }
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.JOB_BRIEF.UPDATE_MANUAL_CALL, params);
        },
    },

    // Job Matching (Applicant Matching)
    jobMatching: {
        initiateManualCall: (params: any): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.JOB_MATCHING.INITIATE_MANUAL_CALL, params);
        },

        updateManualCall: (params: {
            id: number | string;
            call_status: string;
            call_feedback?: string;
            call_feedbacks?: string;
            call_remarks?: string;
            call_recording?: any;
            call_type?: string;
            match_status?: string;
            driver_name?: string;
            transporter_name?: string;
        }): Promise<ApiResponse<any>> => {
            if (params.call_recording && typeof params.call_recording === 'object' && params.call_recording.uri) {
                const formData = new FormData();
                formData.append('id', String(params.id));
                formData.append('call_status', params.call_status);
                if (params.call_feedbacks) formData.append('call_feedbacks', params.call_feedbacks);
                if (params.call_feedback) formData.append('call_feedback', params.call_feedback);
                if (params.call_remarks) formData.append('call_remarks', params.call_remarks);
                if (params.call_type) formData.append('call_type', params.call_type);
                if (params.match_status) formData.append('match_status', params.match_status);
                if (params.driver_name) formData.append('driver_name', params.driver_name);
                if (params.transporter_name) formData.append('transporter_name', params.transporter_name);
                formData.append('call_recording', params.call_recording);
                return apiClient.postMultipart(MATCHMAKING_TELECALLING_ENDPOINTS.JOB_MATCHING.UPDATE_MANUAL_CALL, formData);
            }
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.JOB_MATCHING.UPDATE_MANUAL_CALL, params);
        },

        initiateIvrCall: (params: any): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.JOB_MATCHING.INITIATE_IVR_CALL, params);
        },

        updateIvrCall: (params: {
            id: number | string;
            call_status: string;
            call_feedbacks?: string;
            call_remarks?: string;
            call_type?: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.JOB_MATCHING.UPDATE_IVR_CALL, params);
        },
    },

    // Fresh Leads
    leads: {
        getFreshLeads: (cursor?: number, search?: string, filter?: string, status?: string): Promise<ApiResponse<any>> => {
            const params: any = {};
            if (cursor) params.cursor = cursor;
            if (search) params.search = search;
            if (filter) params.filter = filter;
            if (status) params.status = status;
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.LEADS.GET_FRESH_LEADS, params);
        },
        getAssignedLeads: (cursor?: string, source?: string, status?: string): Promise<ApiResponse<any>> => {
            const params: any = {};
            if (cursor) params.cursor = cursor;
            if (source) params.source = source;
            if (status) params.status = status;
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.LEADS.GET_ASSIGNED_LEADS, params);
        },
        getSocialLeadProfile: (mobile: string): Promise<ApiResponse<any>> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.LEADS.GET_SOCIAL_LEAD_PROFILE(mobile));
        },
        initiateIvrCall: (params: any): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.LEADS.INITIATE_IVR_CALL, params);
        },
        globalSearchDriver: (params?: { search?: string; filter?: string; cursor?: number; per_page?: number; state?: string }): Promise<ApiResponse<any>> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.LEADS.GLOBAL_SEARCH_DRIVER, params);
        },
        getUsersData: (params?: { subscription?: 'subscribed' | 'unsubscribed'; applied_job?: 'applied' | 'not_applied'; state?: number; cursor?: number; per_page?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.LEADS.GET_USERS_DATA, params);
        },
    },

    // Call Management
    callManagement: {
        getCalls: (type: 'driver' | 'transporter' | 'con_call' | 'social_media' | 'agree_for_subscription', cursor?: number): Promise<ApiResponse<any>> => {
            const params: any = { type };
            if (cursor) params.cursor = cursor;
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.CALL_MANAGEMENT.GET_CALLS, params);
        },
        getCallHistory: (id: string): Promise<ApiResponse<any>> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.CALL_MANAGEMENT.GET_CALL_HISTORY(id));
        },
    },

    // Analytics
    analytics: {
        getAnalytics: (params: { type?: string; period?: string; job_id?: string }): Promise<ApiResponse<any>> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.ANALYTICS.GET_ANALYTICS, params);
        },
        getScreeningPendingAnalytics: (params: { period?: string; cursor?: number; per_page?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.ANALYTICS.GET_SCREENING_PENDING, params);
        },
        getCallHistory: (params?: { filter?: string; cursor?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.ANALYTICS.GET_CALL_HISTORY, params);
        },
        getSelectedCandidates: (params?: { period?: string; cursor?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.ANALYTICS.GET_SELECTED_CANDIDATES, params);
        },
    },

    // Leaderboard
    leaderboard: {
        getLeaderboard: (type: 'regular' | 'greenline' = 'regular'): Promise<ApiResponse<any>> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.LEADERBOARD.GET_LEADERBOARD, { type });
        },
    },

    // Surveys
    surveys: {
        getGreenline: (params?: { cursor?: number; limit?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.SURVEYS.GET_GREENLINE, params);
        },
    },

    // Telecallers
    telecallers: {
        getAll: (): Promise<ApiResponse<any>> => {
            return apiClient.get(MATCHMAKING_TELECALLING_ENDPOINTS.TELECALLERS.GET_ALL);
        },
        assignJob: (params: { job_id: number | string; assigned_to: number }): Promise<ApiResponse<any>> => {
            return apiClient.post(MATCHMAKING_TELECALLING_ENDPOINTS.TELECALLERS.JOB_ASSIGN, params);
        },
    },

    // Driver Profile
    profile: {
        update: (params: {
            user_id: string | number;
            name?: string;
            email?: string;
            state?: string;
            city?: string;
            address?: string;
            dob?: string;
            License_Number?: string;
            expiry_date_of_license?: string;
            Driving_Experience?: string;
            licence_endorsement?: string[];
            // File URIs (file:// or content://) — will be uploaded as multipart
            Driving_License?: string | null;
            Driving_License_Back?: string | null;
            images?: string | null;
            pan_image?: string | null;
        }): Promise<ApiResponse<any>> => {
            const formData = new FormData();
            formData.append('user_id', String(params.user_id));

            const isLocalUri = (uri?: string | null) =>
                uri && (uri.startsWith('file:') || uri.startsWith('content:'));

            // Text fields
            if (params.name !== undefined) formData.append('name', params.name);
            if (params.email !== undefined) formData.append('email', params.email);
            if (params.state !== undefined) formData.append('state', params.state);
            if (params.city !== undefined) formData.append('city', params.city);
            if (params.address !== undefined) formData.append('address', params.address);
            if (params.dob !== undefined) formData.append('dob', params.dob);
            if (params.License_Number !== undefined) formData.append('License_Number', params.License_Number);
            if (params.expiry_date_of_license !== undefined) formData.append('expiry_date_of_license', params.expiry_date_of_license);
            if (params.Driving_Experience !== undefined) formData.append('Driving_Experience', params.Driving_Experience);
            if (params.licence_endorsement !== undefined) {
                params.licence_endorsement.forEach(e => formData.append('licence_endorsement[]', e));
            }

            // File fields — only upload if a local URI was picked
            if (isLocalUri(params.Driving_License)) {
                const ext = params.Driving_License!.split('.').pop() || 'jpg';
                formData.append('Driving_License', {
                    uri: params.Driving_License,
                    name: `license_${Date.now()}.${ext}`,
                    type: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
                } as any);
            }
            if (isLocalUri(params.Driving_License_Back)) {
                const ext = params.Driving_License_Back!.split('.').pop() || 'jpg';
                formData.append('Driving_License_Back', {
                    uri: params.Driving_License_Back,
                    name: `license_back_${Date.now()}.${ext}`,
                    type: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
                } as any);
            }
            if (isLocalUri(params.images)) {
                const ext = params.images!.split('.').pop() || 'jpg';
                formData.append('images', {
                    uri: params.images,
                    name: `profile_${Date.now()}.${ext}`,
                    type: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
                } as any);
            }
            if (isLocalUri(params.pan_image)) {
                const ext = params.pan_image!.split('.').pop() || 'jpg';
                formData.append('pan_image', {
                    uri: params.pan_image,
                    name: `pan_${Date.now()}.${ext}`,
                    type: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
                } as any);
            }

            return apiClient.postMultipart(MATCHMAKING_TELECALLING_ENDPOINTS.PROFILE.UPDATE, formData);
        },
    },
};

// ─── Interview Scheduler API ──────────────────────────────────────────────
export const interviewSchedulerApi = {
    // Dashboard/Home
    home: {
        getStats: (): Promise<ApiResponse> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.HOME);
        },
    },

    // Jobs
    jobs: {
        getAll: (params?: { type?: string; section?: string; status?: string; category?: string; cursor?: number; limit?: number }): Promise<ApiResponse> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.JOBS.GET_ALL, params);
        },

        search: (searchQuery: string, params?: { type?: string }): Promise<ApiResponse> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.JOBS.SEARCH, {
                search: searchQuery,
                type: params?.type || 'regular',
                ...params
            });
        },

        searchPending: (searchQuery: string): Promise<ApiResponse> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.JOBS.SEARCH, {
                search: searchQuery,
                type: 'regular',
                section: 'pending'
            });
        },

        getById: (id: string): Promise<ApiResponse> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.JOBS.GET_BY_ID(id));
        },

        getCategories: (params?: { type?: string }): Promise<ApiResponse> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.JOBS.GET_CATEGORIES, params);
        },

        getApplicants: (jobId: string, params?: { status?: string }): Promise<ApiResponse> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.JOBS.GET_APPLICANTS(jobId), params);
        },

        getCallLogs: (jobId: string): Promise<ApiResponse> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.JOBS.GET_CALL_LOGS(jobId));
        },

        getMatchMakingHistory: (jobId: string): Promise<ApiResponse> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.JOBS.GET_MATCH_MAKING_HISTORY(jobId));
        },
        toggleJobClosure: (jobId: string): Promise<ApiResponse> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.JOBS.TOGGLE_CLOSURE, { job_id: jobId });
        },

        updateStatus: (params: {
            job_id: string;
            match_status: string;
            transporter_id: number;
            transporter_tm_id: string;
            driver_id: number;
            driver_tm_id: string;
            assigned_to: number;
            assigned_name: string;
        }): Promise<ApiResponse> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.JOBS.UPDATE_STATUS, params);
        },
    },

    // Screening
    screening: {
        submit: (params: {
            screened_by: number;
            user_id: number;
            unique_id: string;
            status: string;
            answers: string[];
            telecaller_remarks?: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.SCREENING.SUBMIT, params);
        },
    },

    // Interview
    interview: {
        action: (params: {
            interview_id: number | string;
            type: 'online' | 'physical';
            action: 'accepted' | 'schedule_requested';
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.INTERVIEW.ACTION, params);
        },
        update: (params: {
            user_id: number;
            transporter_id: number;
            job_id: number;
            online_interview_timing?: string;
            online_interview_status?: string;
            physical_interview_start_date?: string;
            physical_interview_end_date?: string;
            physical_interview_status?: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.INTERVIEW.UPDATE, params);
        },
    },

    // Job Brief
    jobBrief: {
        submit: (params: any): Promise<ApiResponse<any>> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.JOB_BRIEF.SUBMIT, params);
        },
        initiateManualCall: (params: {
            unique_id: string;
            user_id: number | string;
            assigned_to: number | string;
            job_id: string;
            name?: string;
            job_location?: string;
            route?: string;
            vehicle_type?: string;
            license_type?: string;
            experience?: string;
            salary_fixed?: string;
            salary_variable?: string;
            esi_pf?: string;
            food_allowance?: string | number;
            trip_incentive?: string | number;
            rehne_ki_suvidha?: string;
            mileage?: string;
            fast_tag_road_kharcha?: string | number;
            required_drivers?: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.JOB_BRIEF.INITIATE_MANUAL_CALL, params);
        },

        initiateIvrCall: (params: {
            user_id?: string;
            user_name?: string;
            user_mobile?: string;
            user_tm_id?: string;
            assigned_to: string;
            assigned_name: string;
            assigned_number: string;
            did_number: string;
            process: string;
            call_type?: string;
            // legacy fields (optional for backward compat)
            job_id?: string;
            transporter_id?: string;
            transporter_tm_id?: string;
            transporter_name?: string;
            transporter_mobile?: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.JOB_BRIEF.INITIATE_IVR_CALL, params);
        },

        updateManualCall: (params: {
            id: number | string;
            call_status: string;
            call_feedback?: string;
            call_feedbacks?: string;
            call_remarks?: string;
            call_recording?: any;
            call_type?: string;
            match_status?: string;
            driver_name?: string;
            transporter_name?: string;
        }): Promise<ApiResponse<any>> => {
            if (params.call_recording && typeof params.call_recording === 'object' && params.call_recording.uri) {
                const formData = new FormData();
                formData.append('id', String(params.id));
                formData.append('call_status', params.call_status);
                if (params.call_feedbacks) formData.append('call_feedbacks', params.call_feedbacks);
                if (params.call_feedback) formData.append('call_feedback', params.call_feedback);
                if (params.call_remarks) formData.append('call_remarks', params.call_remarks);
                if (params.call_type) formData.append('call_type', params.call_type);
                if (params.match_status) formData.append('match_status', params.match_status);
                if (params.driver_name) formData.append('driver_name', params.driver_name);
                if (params.transporter_name) formData.append('transporter_name', params.transporter_name);
                formData.append('call_recording', params.call_recording);

                return apiClient.postMultipart(INTERVIEW_SCHEDULER_ENDPOINTS.JOB_BRIEF.UPDATE_MANUAL_CALL, formData);
            }
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.JOB_BRIEF.UPDATE_MANUAL_CALL, params);
        },
    },

    // Job Matching (Applicant Matching)
    jobMatching: {
        initiateManualCall: (params: any): Promise<ApiResponse<any>> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.JOB_MATCHING.INITIATE_MANUAL_CALL, params);
        },

        updateManualCall: (params: {
            id: number | string;
            call_status: string;
            call_feedback?: string;
            call_feedbacks?: string;
            call_remarks?: string;
            call_recording?: any;
            call_type?: string;
            match_status?: string;
            driver_name?: string;
            transporter_name?: string;
        }): Promise<ApiResponse<any>> => {
            if (params.call_recording && typeof params.call_recording === 'object' && params.call_recording.uri) {
                const formData = new FormData();
                formData.append('id', String(params.id));
                formData.append('call_status', params.call_status);
                if (params.call_feedbacks) formData.append('call_feedbacks', params.call_feedbacks);
                if (params.call_feedback) formData.append('call_feedback', params.call_feedback);
                if (params.call_remarks) formData.append('call_remarks', params.call_remarks);
                if (params.call_type) formData.append('call_type', params.call_type);
                if (params.match_status) formData.append('match_status', params.match_status);
                if (params.driver_name) formData.append('driver_name', params.driver_name);
                if (params.transporter_name) formData.append('transporter_name', params.transporter_name);
                formData.append('call_recording', params.call_recording);
                return apiClient.postMultipart(INTERVIEW_SCHEDULER_ENDPOINTS.JOB_MATCHING.UPDATE_MANUAL_CALL, formData);
            }
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.JOB_MATCHING.UPDATE_MANUAL_CALL, params);
        },

        initiateIvrCall: (params: any): Promise<ApiResponse<any>> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.JOB_MATCHING.INITIATE_IVR_CALL, params);
        },

        updateIvrCall: (params: {
            id: number | string;
            call_status: string;
            call_feedbacks?: string;
            call_remarks?: string;
            call_type?: string;
        }): Promise<ApiResponse<any>> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.JOB_MATCHING.UPDATE_IVR_CALL, params);
        },
    },

    // Fresh Leads
    leads: {
        getFreshLeads: (cursor?: number, search?: string, filter?: string): Promise<ApiResponse<any>> => {
            const params: any = {};
            if (cursor) params.cursor = cursor;
            if (search) params.search = search;
            if (filter) params.filter = filter;
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.LEADS.GET_FRESH_LEADS, params);
        },
        getAssignedLeads: (cursor?: string, source?: string): Promise<ApiResponse<any>> => {
            const params: any = {};
            if (cursor) params.cursor = cursor;
            if (source) params.source = source;
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.LEADS.GET_ASSIGNED_LEADS, params);
        },
        getSocialLeadProfile: (mobile: string): Promise<ApiResponse<any>> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.LEADS.GET_SOCIAL_LEAD_PROFILE(mobile));
        },
        initiateIvrCall: (params: any): Promise<ApiResponse<any>> => {
            return apiClient.post(INTERVIEW_SCHEDULER_ENDPOINTS.LEADS.INITIATE_IVR_CALL, params);
        },
    },

    // Call Management
    callManagement: {
        getCalls: (type: 'driver' | 'transporter' | 'con_call', cursor?: number): Promise<ApiResponse<any>> => {
            const params: any = { type };
            if (cursor) params.cursor = cursor;
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.CALL_MANAGEMENT.GET_CALLS, params);
        },
        getCallHistory: (id: string): Promise<ApiResponse<any>> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.CALL_MANAGEMENT.GET_CALL_HISTORY(id));
        },
        getCallsCountByJob: (params?: { cursor?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.CALL_MANAGEMENT.CALL_COUNT_BY_JOB, params);
        },
        getCallHistoryByJob: (params: { job_id: string; cursor?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.CALL_MANAGEMENT.CALL_HISTORY_BY_JOB, params);
        },
    },

    // Analytics
    analytics: {
        getAnalytics: (period: 'today' | 'week' | 'month' | 'all'): Promise<ApiResponse<any>> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.ANALYTICS.GET_ANALYTICS, { period });
        },
        getCallHistory: (params?: { filter?: string; cursor?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.ANALYTICS.GET_CALL_HISTORY, params);
        },
        getSelectedCandidates: (params?: { period?: string; cursor?: number }): Promise<ApiResponse<any>> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.ANALYTICS.GET_SELECTED_CANDIDATES, params);
        },
    },

    // Leaderboard
    leaderboard: {
        getLeaderboard: (type: 'regular' | 'greenline' = 'regular'): Promise<ApiResponse<any>> => {
            return apiClient.get(INTERVIEW_SCHEDULER_ENDPOINTS.LEADERBOARD.GET_LEADERBOARD, { type });
        },
    },
};

// ─── Default Export (Welcome Telecalling) ─────────────────────────────────────
// For backward compatibility, export welcomeTelecallingApi as default 'api'
export const api = welcomeTelecallingApi;

// Export everything
export * from './client';
export * from './config';
