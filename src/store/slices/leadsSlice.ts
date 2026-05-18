/**
 * Leads Slice
 * Manages leads/drivers state with cursor-based pagination
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Lead {
    id: number;
    name: string;
    unique_id: string;
    mobile: string;
    email?: string | null;
    state?: string; // For backward compatibility
    state_id?: string;
    state_name?: string;
    age: string | null;
    dob?: string | null;
    experience: string | null;
    income: string | null;
    images: string | null;
    role: string;
    status?: string;
    call_status?: string;
    last_call?: string | null;
    last_call_time?: string | null;
    feedback?: string | null;
    registration_date: string;
    subscription_date?: string | null;
    subscription_status?: string;
    subscription_end_at?: string;
    payment_amount?: string;
    applied_to_job?: boolean;
    total_applied_jobs_count?: number;
    year_of_establishment?: string | null;
    fleet_size?: string | null;
    average_km?: string | null;
    operational_segment?: string | string[] | null;
}

interface LeadsState {
    leads: Lead[];
    filteredLeads: Lead[];
    selectedLead: Lead | null;
    loading: boolean;
    loadingMore: boolean;
    error: string | null;
    totalLeads: number;
    counts: Record<string, number> | null;
    nextCursor: number | null;
    hasMore: boolean;
    perPage: number;
    filters: {
        status: string | null;
        startDate: string;
        endDate: string;
        minSalary: string;
        maxSalary: string;
    };
    activeTab: string;
    searchQuery: string;
}

const initialState: LeadsState = {
    leads: [],
    filteredLeads: [],
    selectedLead: null,
    loading: false,
    loadingMore: false,
    error: null,
    totalLeads: 0,
    counts: null,
    nextCursor: null,
    hasMore: false,
    perPage: 10,
    filters: {
        status: null,
        startDate: '',
        endDate: '',
        minSalary: '',
        maxSalary: '',
    },
    activeTab: 'All',
    searchQuery: '',
};

const leadsSlice = createSlice({
    name: 'leads',
    initialState,
    reducers: {
        fetchLeadsStart: (state) => {
            state.loading = true;
            state.error = null;
        },
        fetchLeadsSuccess: (state, action: PayloadAction<{
            data: Lead[];
            total_leads: number | null;
            pagination: {
                next_cursor: number | null;
                has_more: boolean;
                per_page: number;
            };
            counts?: Record<string, number> | null;
        }>) => {
            state.leads = action.payload.data;
            state.filteredLeads = action.payload.data;
            // Only update totalLeads if it's provided (first request)
            if (action.payload.total_leads !== null) {
                state.totalLeads = action.payload.total_leads;
            }
            state.nextCursor = action.payload.pagination.next_cursor;
            state.hasMore = action.payload.pagination.has_more;
            state.perPage = action.payload.pagination.per_page;
            if (action.payload.counts) {
                state.counts = action.payload.counts;
            }
            state.loading = false;
        },
        fetchMoreLeadsStart: (state) => {
            state.loadingMore = true;
            state.error = null;
        },
        fetchMoreLeadsSuccess: (state, action: PayloadAction<{
            data: Lead[];
            total_leads: number | null;
            pagination: {
                next_cursor: number | null;
                has_more: boolean;
                per_page: number;
            };
            counts?: Record<string, number> | null;
        }>) => {
            state.leads = [...state.leads, ...action.payload.data];
            state.filteredLeads = [...state.filteredLeads, ...action.payload.data];
            // Don't update totalLeads on paginated requests (it will be null)
            if (action.payload.total_leads !== null) {
                state.totalLeads = action.payload.total_leads;
            }
            state.nextCursor = action.payload.pagination.next_cursor;
            state.hasMore = action.payload.pagination.has_more;
            if (action.payload.counts) {
                state.counts = action.payload.counts;
            }
            state.loadingMore = false;
        },
        fetchLeadsFailure: (state, action: PayloadAction<string>) => {
            state.loading = false;
            state.loadingMore = false;
            state.error = action.payload;
        },
        setSelectedLead: (state, action: PayloadAction<Lead | null>) => {
            state.selectedLead = action.payload;
        },
        updateLead: (state, action: PayloadAction<Lead>) => {
            const index = state.leads.findIndex(lead => lead.id === action.payload.id);
            if (index !== -1) {
                state.leads[index] = action.payload;
            }
        },
        setFilters: (state, action: PayloadAction<Partial<LeadsState['filters']>>) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        applyFilters: (state) => {
            let filtered = [...state.leads];

            // Filter by status
            if (state.filters.status) {
                filtered = filtered.filter(lead => lead.status === state.filters.status);
            }

            state.filteredLeads = filtered;
        },
        clearFilters: (state) => {
            state.filters = initialState.filters;
            state.filteredLeads = state.leads;
        },
        clearError: (state) => {
            state.error = null;
        },
        resetLeads: (state) => {
            state.leads = [];
            state.filteredLeads = [];
            state.nextCursor = null;
            state.hasMore = false;
        },
        setActiveTab: (state, action: PayloadAction<string>) => {
            state.activeTab = action.payload;
        },
        setSearchQuery: (state, action: PayloadAction<string>) => {
            state.searchQuery = action.payload;
        },
    },
});

export const {
    fetchLeadsStart,
    fetchLeadsSuccess,
    fetchMoreLeadsStart,
    fetchMoreLeadsSuccess,
    fetchLeadsFailure,
    setSelectedLead,
    updateLead,
    setFilters,
    applyFilters,
    clearFilters,
    clearError,
    resetLeads,
    setActiveTab,
    setSearchQuery,
} = leadsSlice.actions;

export default leadsSlice.reducer;
