/**
 * Auth Slice
 * Manages authentication state
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface EmployeeDetails {
    id: number;
    emp_id: string;
    full_name: string;
    guardian_name: string;
    dob: string;
    gender: string;
    mobile: string;
    email: string;
    photo_path: string;
    current_address: string;
    permanent_address: string;
    city: string;
    state: string;
    pin: string;
    bank_account_name: string;
    bank_name: string;
    bank_account_number: string;
    ifsc: string;
    cheque_path: string;
    upi_id: string;
    department: string;
    designation: string;
    doj: string;
    work_location: string;
    employment_type: string;
    reporting_manager: string;
    ctc: string;
    pan: string;
    pan_file_path: string;
    aadhaar: string | null;
    aadhaar_file_path: string | null;
    highest_qualification: string;
    education_file_path: string;
    emergency_name: string;
    emergency_relation: string;
    emergency_phone: string;
    esign_path: string;
    consent: boolean;
    status: string;
    login_otp: string | null;
    created_at: string;
    updated_at: string;
    basic_salary: string;
    hra: string;
    conveyance_allowance: string;
    special_allowance: string;
    gross_salary: string;
    epf: string | null;
    esi: string | null;
    medical: string | null;
    gratuity: string | null;
    bonus: string | null;
    is_reporting_manager: string;
    working_hours: string | null;
    employement_work_type: string | null;
}

interface User {
    id: number;
    unique_id: string;
    name: string;
    role: string;
    emp_for: string;
    mobile: string;
    employee_details: EmployeeDetails;
}

interface AuthState {
    isAuthenticated: boolean;
    user: User | null;
    token: string | null;
    loading: boolean;
    error: string | null;
}

const initialState: AuthState = {
    isAuthenticated: false,
    user: null,
    token: null,
    loading: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        loginSuccess: (state, action: PayloadAction<{ user: User; token: string }>) => {
            state.isAuthenticated = true;
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.loading = false;
            state.error = null;
        },
        loginFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.error = action.payload;
        },
        logout: (state) => {
            state.isAuthenticated = false;
            state.user = null;
            state.token = null;
            state.error = null;
        },
        restoreState: (state, action: PayloadAction<{ user: User; token: string }>) => {
            state.isAuthenticated = true;
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.loading = false;
            state.error = null;
        },
        stopLoading: (state) => {
            state.loading = false;
        },
        updateUser: (state, action: PayloadAction<Partial<User>>) => {
            if (state.user) {
                state.user = { ...state.user, ...action.payload };
            }
        },
        clearError: (state) => {
            state.error = null;
        },
    },
});

export const {
    loginStart,
    loginSuccess,
    loginFailure,
    logout,
    restoreState,
    stopLoading,
    updateUser,
    clearError,
} = authSlice.actions;

export default authSlice.reducer;
