/**
 * Leads Actions
 * Async actions for fetching and managing leads with cursor pagination, filters, and search
 * Optimized with request deduplication and cancellation
 */

import { AppDispatch, RootState } from '../index';
import {
    fetchLeadsStart,
    fetchLeadsSuccess,
    fetchMoreLeadsStart,
    fetchMoreLeadsSuccess,
    fetchLeadsFailure,
    resetLeads,
} from '../slices/leadsSlice';
import { api } from '../../services/api';

interface FetchLeadsParams {
    filter?: string; // 'all', 'new', 'pending', 'connected', 'not_interested'
    search?: string;
}

// Request deduplication - prevent multiple simultaneous requests
let currentLeadsRequest: Promise<any> | null = null;
let currentMoreLeadsRequest: Promise<any> | null = null;

/**
 * Fetch initial leads (first page)
 * Optimized with request deduplication
 */
export const fetchLeads = (params?: FetchLeadsParams) => async (dispatch: AppDispatch) => {
    try {
        // Request deduplication - if already fetching, return existing promise
        if (currentLeadsRequest) {
            console.log('Deduplicating leads request - using existing request');
            return currentLeadsRequest;
        }

        dispatch(fetchLeadsStart());

        const queryParams: any = { per_page: 10 };

        if (params?.filter && params.filter !== 'All') {
            queryParams.filter = params.filter;
        }

        if (params?.search) {
            queryParams.search = params.search;
        }

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📡 [Leads API] Fetching leads with params:', queryParams);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        // Store the request promise for deduplication
        currentLeadsRequest = api.leads.getAll(queryParams);
        const response = await currentLeadsRequest;

        console.log('Leads API Response:', response);

        if (response.success && response.data) {
            const responseData: any = response.data;

            console.log('Response Data:', responseData);

            // Extract the actual data
            if (responseData.data && Array.isArray(responseData.data)) {
                dispatch(fetchLeadsSuccess({
                    data: responseData.data,
                    total_leads: responseData.total_leads || null,
                    pagination: responseData.pagination || {
                        next_cursor: null,
                        has_more: false,
                        per_page: 10,
                    },
                    counts: responseData.counts || null,
                }));
            } else if (Array.isArray(responseData)) {
                dispatch(fetchLeadsSuccess({
                    data: responseData,
                    total_leads: responseData.length,
                    pagination: {
                        next_cursor: null,
                        has_more: false,
                        per_page: 10,
                    },
                    counts: null,
                }));
            } else {
                console.error('Unexpected data structure:', responseData);
                dispatch(fetchLeadsFailure('Unexpected data structure'));
            }
        } else {
            console.error('Leads API Error:', response.error);
            dispatch(fetchLeadsFailure(response.error || 'Failed to fetch leads'));
        }
    } catch (error: any) {
        console.error('Leads Fetch Error:', error);
        dispatch(fetchLeadsFailure(error.message || 'An error occurred'));
    } finally {
        // Clear the request reference
        currentLeadsRequest = null;
    }
};

/**
 * Fetch more leads (next page) - for infinite scroll
 * Optimized with request deduplication
 */
export const fetchMoreLeads = (params?: FetchLeadsParams) => async (dispatch: AppDispatch, getState: () => RootState) => {
    try {
        const { leads } = getState();

        // Don't fetch if already loading or no more data
        if (leads.loadingMore || !leads.hasMore) {
            console.log('Skipping fetch - loadingMore:', leads.loadingMore, 'hasMore:', leads.hasMore);
            return;
        }

        // Request deduplication - if already fetching more, return existing promise
        if (currentMoreLeadsRequest) {
            console.log('Deduplicating more leads request - using existing request');
            return currentMoreLeadsRequest;
        }

        dispatch(fetchMoreLeadsStart());

        const queryParams: any = {
            per_page: leads.perPage,
            cursor: leads.nextCursor,
        };

        if (params?.filter && params.filter !== 'All') {
            queryParams.filter = params.filter;
        }

        if (params?.search) {
            queryParams.search = params.search;
        }

        console.log('Fetching more with params:', queryParams);

        // Store the request promise for deduplication
        currentMoreLeadsRequest = api.leads.getAll(queryParams);
        const response = await currentMoreLeadsRequest;

        console.log('More Leads API Response:', response);

        if (response.success && response.data) {
            const responseData: any = response.data;

            console.log('More Leads Response Data:', responseData);

            // Extract the actual data
            if (responseData.data && Array.isArray(responseData.data)) {
                dispatch(fetchMoreLeadsSuccess({
                    data: responseData.data,
                    total_leads: responseData.total_leads || null,
                    pagination: responseData.pagination || {
                        next_cursor: null,
                        has_more: false,
                        per_page: 10,
                    },
                }));
            } else if (Array.isArray(responseData)) {
                dispatch(fetchMoreLeadsSuccess({
                    data: responseData,
                    total_leads: null,
                    pagination: {
                        next_cursor: null,
                        has_more: false,
                        per_page: 10,
                    },
                }));
            } else {
                console.error('Unexpected data structure:', responseData);
                dispatch(fetchLeadsFailure('Unexpected data structure'));
            }
        } else {
            console.error('More Leads API Error:', response.error);
            dispatch(fetchLeadsFailure(response.error || 'Failed to fetch more leads'));
        }
    } catch (error: any) {
        console.error('More Leads Fetch Error:', error);
        dispatch(fetchLeadsFailure(error.message || 'An error occurred'));
    } finally {
        // Clear the request reference
        currentMoreLeadsRequest = null;
    }
};

/**
 * Refresh leads (reset and fetch first page)
 */
export const refreshLeads = (params?: FetchLeadsParams) => async (dispatch: AppDispatch) => {
    dispatch(resetLeads());
    dispatch(fetchLeads(params));
};
