/**
 * API Configuration
 * Base URL and common configurations for API calls
 */

export const API_CONFIG = {
    // BASE_URL: 'https://devtruckmitr.in/api/tmapp',
    BASE_URL: 'https://truckmitr.com/api/tmapp',
    IMAGE_BASE_URL: 'https://truckmitr.com/public/',
    IMAGE_BASE_URL_telecaller: 'https://truckmitr.com/storage/app/public/',
    TIMEOUT: 15000, // Reduced from 30s to 15s for faster failure detection
    HEADERS: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    // Performance optimizations
    RETRY_ATTEMPTS: 2, // Retry failed requests twice
    RETRY_DELAY: 500, // Wait 500ms between retries
};

/**
 * IVR Configuration
 * DID numbers for different roles
 */
export const IVR_CONFIG = {
    DID_NUMBERS: {
        WELCOME_CALLING: '8062982912',  // For welcome calling role
        MATCHMAKING: '8062982913',      // For matchmaking role
    },
    // Get DID number based on user emp_for field
    getDidNumber: (empFor?: string): string => {
        console.log('🔍 IVR DID Selection - empFor:', empFor);

        if (empFor === 'match-making' || empFor === 'interview-scheduler') {
            console.log(`✅ Selected ${empFor.toUpperCase()} DID: 8062982913`);
            return IVR_CONFIG.DID_NUMBERS.MATCHMAKING;
        }
        console.log('✅ Selected WELCOME_CALLING DID: 8062982912');
        return IVR_CONFIG.DID_NUMBERS.WELCOME_CALLING;
    },
};

/**
 * API Endpoints organized by Role
 */

// ─── WELCOME TELECALLING ROLE ENDPOINTS ──────────────────────────────────────
export const WELCOME_TELECALLING_ENDPOINTS = {
    // Auth endpoints
    AUTH: {
        LOGIN: '/login',
        LOGOUT: '/logout',
        REFRESH_TOKEN: '/welcome/auth/refresh',
        VERIFY_OTP: '/welcome/auth/verify-otp',
    },

    // Leads endpoints
    LEADS: {
        GET_ALL: '/welcome-calling/leads',
        GET_BY_ID: (id: string) => `/welcome-calling/leads/${id}`,
        CREATE: '/welcome-calling/leads',
        CREATE_SOCIAL_LEAD: '/welcome-calling/create-social-lead',
        TODAY_PENDING_SOCIAL: '/welcome-calling/social-leads/today-pending',
        UPDATE: (id: string) => `/welcome-calling/leads/${id}`,
        DELETE: (id: string) => `/welcome-calling/leads/${id}`,
        FILTER: '/welcome-calling/leads/filter',
        SEARCH: '/welcome-calling/leads/search',
        GET_CALL_HISTORY: (id: string) => `/welcome-calling/leads/${id}/call-history`,
        PENDING_CALLS: '/welcome-calling/pending-calls',
        FEEDBACK_MISSING: '/welcome-calling/feedback-missing',
        MANUAL_CALL: '/welcome-calling/leads/manual-call',
        MANUAL_CALL_UPDATE: '/welcome-calling/leads/manual-call-update',
        SOCIAL_MEDIA_MANUAL_CALL: '/welcome-calling/social-media-manual-call',
        SOCIAL_MEDIA_MANUAL_CALL_UPDATE: '/welcome-calling/social-media-manual-call-update',
        IVR_CALL_INITIATED: '/welcome-calling/ivr-call-initiated',
        IVR_CALL_UPDATE: '/welcome-calling/ivr-call-update',
    },

    // Driver endpoints
    DRIVERS: {
        GET_ALL: '/welcome/drivers',
        GET_BY_ID: (id: string) => `/welcome/drivers/${id}`,
        GET_PROFILE: (id: string) => `/welcome/drivers/${id}/profile`,
        UPDATE_PROFILE: (id: string) => `/welcome/drivers/${id}/profile`,
        GET_DOCUMENTS: (id: string) => `/welcome/drivers/${id}/documents`,
        VERIFY_DOCUMENT: (id: string, docType: string) => `/welcome/drivers/${id}/documents/${docType}/verify`,
    },

    // Call endpoints
    CALLS: {
        GET_HISTORY: (driverId: string) => `/welcome/calls/history/${driverId}`,
        MAKE_MANUAL_CALL: '/welcome/calls/manual',
        MAKE_IVR_CALL: '/welcome/calls/ivr',
        GET_CALL_DETAILS: (callId: string) => `/welcome/calls/${callId}`,
        GET_RECORDING: (callId: string) => `/welcome/calls/${callId}/recording`,
        UPDATE_CALL_STATUS: (callId: string) => `/welcome/calls/${callId}/status`,
    },

    // Plans endpoints
    PLANS: {
        GET_ALL: '/welcome/plans',
        GET_ACTIVE: (driverId: string) => `/welcome/plans/active/${driverId}`,
        SUBSCRIBE: '/welcome/plans/subscribe',
        UPGRADE: '/welcome/plans/upgrade',
    },

    // Performance endpoints
    PERFORMANCE: {
        GET_STATS: '/welcome/performance/stats',
        GET_EARNINGS: '/welcome/performance/earnings',
        GET_BONUS: '/welcome/performance/bonus',
        GET_DASHBOARD: '/welcome-calling/dashboard',
        GET_DASHBOARD_NEW: '/welcome-calling/dashboard-new',
        GET_PERFORMANCE: '/welcome-calling/performance',
        GET_TOP_PERFORMANCE: '/welcome-calling/top-performance',
        GET_SUBSCRIPTIONS: '/welcome-calling/subscriptions_as_assigned',
        GET_SELF_SUBSCRIPTIONS: '/welcome-calling/self-subscription',
        GET_PERFORMANCE_CALLS: '/welcome-calling/performance-calls',
        GET_SOCIAL_LEADS: '/welcome-calling/my-social-lead',
        GET_NOT_CONNECTED_CALLS: '/welcome-calling/not-connected-calls',
        GET_NOT_CONNECTED_LEADS: '/welcome-calling/not-connected-leads',
        GET_CALLBACK_REQUESTS: '/welcome-calling/callback-requests',
    },

    // Training endpoints
    TRAINING: {
        GET_MODULES: '/welcome/training/modules',
        GET_PROGRESS: (driverId: string) => `/welcome/training/progress/${driverId}`,
        COMPLETE_MODULE: (moduleId: string) => `/welcome/training/modules/${moduleId}/complete`,
    },
};

// ─── MATCHMAKING TELECALLING ROLE ENDPOINTS ────────────────────────────────────
export const MATCHMAKING_TELECALLING_ENDPOINTS = {
    // Dashboard/Home endpoints
    HOME: '/match-making/home',

    // Jobs endpoints
    JOBS: {
        GET_ALL: '/match-making/jobs',
        GET_BY_ID: (id: string) => `/match-making/job/${id}`,
        GET_CATEGORIES: '/match-making/job-categories',
        GET_APPLICANTS: (jobId: string) => `/match-making/job/${jobId}/applicants`,
        GET_GREENLINE_APPLICANTS: '/match-making/greenline/applicants',
        GET_CALL_LOGS: (jobId: string) => `/match-making/job/${jobId}/call-logs`,
        GET_MATCH_MAKING_HISTORY: (jobId: string) => `/match-making/job/${jobId}/match-making-history`,
        TOGGLE_CLOSURE: '/match-making/toggle-closure',
        SEARCH: '/match-making/jobs',
        UPDATE_STATUS: '/match-making/driver-job-status',
    },

    // Surveys endpoints
    SURVEYS: {
        GET_GREENLINE: '/match-making/surveys/greenline',
    },

    // Screening endpoints
    SCREENING: {
        SUBMIT: '/match-making/driver-screening-submit',
        UPDATE_INTERVIEW_AVAILABILITY: '/match-making/screening/update-interview-availability',
    },

    // Interview endpoints
    INTERVIEW: {
        ACTION: '/match-making/interview/action',
        UPDATE: '/match-making/greenline/interview/update',
        TRIP_CONSENT: '/match-making/interview/trip-consent',
        CHECK_CONSENT: '/match-making/interview/check-consent',
    },

    // Job Brief endpoints
    JOB_BRIEF: {
        SUBMIT: '/match-making/job-brief',
        INITIATE_MANUAL_CALL: '/match-making/ivr-call-initiated-match-making',
        INITIATE_IVR_CALL: '/match-making/ivr-call-initiated-match-making',
        UPDATE_MANUAL_CALL: '/match-making/ivr-call-update-match-making',
    },

    // Job Matching (Applicant Matching) endpoints
    JOB_MATCHING: {
        INITIATE_MANUAL_CALL: '/match-making/ivr-call-initiated-match-making',
        UPDATE_MANUAL_CALL: '/match-making/ivr-call-update-match-making',
        INITIATE_IVR_CALL: '/match-making/ivr-call-initiated-match-making',
        UPDATE_IVR_CALL: '/match-making/ivr-call-update-match-making',
    },

    // Fresh Leads endpoint
    LEADS: {
        GET_FRESH_LEADS: '/match-making/today-leads-new',
        GET_ASSIGNED_LEADS: '/match-making/leads-by-assigned',
        GET_SOCIAL_LEAD_PROFILE: (mobile: string) => `/match-making/social-leads-profile/${mobile}`,
        INITIATE_IVR_CALL: '/match-making/ivr-call-initiated-match-making',
        GLOBAL_SEARCH_DRIVER: '/match-making/global-search-driver',
        GET_USERS_DATA: '/match-making/users-data',
    },

    // Call Management endpoint
    CALL_MANAGEMENT: {
        GET_CALLS: '/match-making/call-management',
        GET_CALL_HISTORY: (id: string) => `/welcome-calling/leads/${id}/call-history`,
    },

    // Analytics endpoint
    ANALYTICS: {
        GET_ANALYTICS: '/match-making/analytics',
        GET_SCREENING_PENDING: '/match-making/analytics/screening-pending-analytics',
        GET_CALL_HISTORY: '/match-making/call-history',
        GET_SELECTED_CANDIDATES: '/match-making/selected-candidates',
    },

    // Leaderboard endpoint
    LEADERBOARD: {
        GET_LEADERBOARD: '/match-making/leaderboard',
    },

    // Telecallers endpoint
    TELECALLERS: {
        GET_ALL: '/match-making/get-match-making-telecaller',
        JOB_ASSIGN: '/match-making/job-assign',
    },

    // Profile
    PROFILE: {
        UPDATE: '/match-making/profile/update',
    },
}

// ─── INTERVIEW SCHEDULER ROLE ENDPOINTS ────────────────────────────────────────
export const INTERVIEW_SCHEDULER_ENDPOINTS = {
    // Dashboard/Home endpoints
    HOME: '/interview-scheduler/home',

    // Jobs endpoints
    JOBS: {
        GET_ALL: '/interview-scheduler/jobs',
        GET_BY_ID: (id: string) => `/interview-scheduler/job/${id}`,
        GET_CATEGORIES: '/interview-scheduler/job-categories',
        GET_APPLICANTS: (jobId: string) => `/interview-scheduler/job/${jobId}/applicants`,
        GET_CALL_LOGS: (jobId: string) => `/interview-scheduler/job/${jobId}/call-logs`,
        GET_MATCH_MAKING_HISTORY: (jobId: string) => `/interview-scheduler/job/${jobId}/match-making-history`,
        TOGGLE_CLOSURE: '/interview-scheduler/toggle-closure',
        SEARCH: '/interview-scheduler/jobs',
        UPDATE_STATUS: '/interview-scheduler/driver-job-status',
    },

    // Screening endpoints
    SCREENING: {
        SUBMIT: '/interview-scheduler/driver-screening-submit',
    },

    // Interview endpoints
    INTERVIEW: {
        ACTION: '/interview-scheduler/interview/action',
        UPDATE: '/interview-scheduler/greenline/interview/update',
    },

    // Job Brief endpoints
    JOB_BRIEF: {
        SUBMIT: '/interview-scheduler/job-brief',
        INITIATE_MANUAL_CALL: '/match-making/ivr-call-initiated-match-making',
        INITIATE_IVR_CALL: '/match-making/ivr-call-initiated-match-making',
        UPDATE_MANUAL_CALL: '/match-making/ivr-call-update-match-making',
    },

    // Job Matching (Applicant Matching) endpoints
    JOB_MATCHING: {
        INITIATE_MANUAL_CALL: '/match-making/ivr-call-initiated-match-making',
        UPDATE_MANUAL_CALL: '/match-making/ivr-call-update-match-making',
        INITIATE_IVR_CALL: '/match-making/ivr-call-initiated-match-making',
        UPDATE_IVR_CALL: '/match-making/ivr-call-update-match-making',
    },

    // Fresh Leads endpoint
    LEADS: {
        GET_FRESH_LEADS: '/interview-scheduler/today-leads',
        GET_ASSIGNED_LEADS: '/interview-scheduler/leads-by-assigned',
        GET_SOCIAL_LEAD_PROFILE: (mobile: string) => `/interview-scheduler/social-leads-profile/${mobile}`,
        INITIATE_IVR_CALL: '/match-making/ivr-call-initiated-match-making',
    },

    // Call Management endpoint
    CALL_MANAGEMENT: {
        GET_CALLS: '/interview-scheduler/call-management',
        GET_CALL_HISTORY: (id: string) => `/welcome-calling/leads/${id}/call-history`,
        CALL_COUNT_BY_JOB: '/interview-scheduler/calls/count-by-job',
        CALL_HISTORY_BY_JOB: '/interview-scheduler/calls/history-by-job',
    },

    // Analytics endpoint
    ANALYTICS: {
        GET_ANALYTICS: '/interview-scheduler/analytics',
        GET_CALL_HISTORY: '/interview-scheduler/call-history',
        GET_SELECTED_CANDIDATES: '/interview-scheduler/selected-candidates',
        GET_TELECALLER_ANALYTICS: '/interview-scheduler/calls/count-by-telecaller',
    },

    // Leaderboard endpoint
    LEADERBOARD: {
        GET_LEADERBOARD: '/interview-scheduler/leaderboard',
    },
}

// ─── ADMIN ROLE ENDPOINTS ──────────────────────────────────────────────────
export const ADMIN_ENDPOINTS = {
    HOME: '/admin/home',
    GET_ALL_CALLS: '/admin/get-all-calls',
    GET_SOCIAL_MEDIA: '/admin/get-social-media',
    TELE_CALL_HISTORY: '/admin/tele-call-history',
    TEAM_PERFORMANCE: '/admin/team-performance',
}

// ─── COMMON ENDPOINTS (Used by all roles) ────────────────────────────────────
export const COMMON_ENDPOINTS = {
    // User profile
    PROFILE: {
        GET: '/profile',
        UPDATE: '/profile',
        CHANGE_PASSWORD: '/profile/change-password',
    },

    // Notifications
    NOTIFICATIONS: {
        GET_ALL: '/notifications',
        MARK_READ: (id: string) => `/notifications/${id}/read`,
        MARK_ALL_READ: '/notifications/read-all',
    },

    // States (no auth required)
    STATES: {
        GET_ALL: '/states',
    },
};

/**
 * Legacy endpoints (for backward compatibility)
 * @deprecated Use role-specific endpoints instead
 */
export const API_ENDPOINTS = WELCOME_TELECALLING_ENDPOINTS;

