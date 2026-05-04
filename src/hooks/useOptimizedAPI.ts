/**
 * useOptimizedAPI Hook
 * Custom hook for optimized API calls with caching, deduplication, and error handling
 */

import { useState, useEffect, useCallback, useRef } from 'react';

interface UseOptimizedAPIOptions<T> {
    cacheKey?: string;
    cacheDuration?: number; // in milliseconds
    retryAttempts?: number;
    retryDelay?: number;
    onSuccess?: (data: T) => void;
    onError?: (error: Error) => void;
}

interface UseOptimizedAPIResult<T> {
    data: T | null;
    loading: boolean;
    error: Error | null;
    refetch: () => Promise<void>;
    clearCache: () => void;
}

// Global cache store
const apiCache = new Map<string, { data: any; timestamp: number }>();

// Global request tracker for deduplication
const pendingRequests = new Map<string, Promise<any>>();

/**
 * Custom hook for optimized API calls
 * Features:
 * - Automatic caching with configurable duration
 * - Request deduplication
 * - Automatic retries on failure
 * - Loading and error states
 */
export function useOptimizedAPI<T>(
    apiCall: () => Promise<T>,
    options: UseOptimizedAPIOptions<T> = {}
): UseOptimizedAPIResult<T> {
    const {
        cacheKey,
        cacheDuration = 10000, // 10 seconds default
        retryAttempts = 2,
        retryDelay = 500,
        onSuccess,
        onError,
    } = options;

    const [data, setData] = useState<T | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<Error | null>(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const fetchWithRetry = async (attempt: number = 0): Promise<T> => {
        try {
            return await apiCall();
        } catch (err) {
            if (attempt < retryAttempts) {
                await new Promise<void>(resolve => setTimeout(() => resolve(), retryDelay));
                return fetchWithRetry(attempt + 1);
            }
            throw err;
        }
    };

    const fetchData = useCallback(async () => {
        // Check cache first
        if (cacheKey) {
            const cached = apiCache.get(cacheKey);
            if (cached && Date.now() - cached.timestamp < cacheDuration) {
                console.log(`[useOptimizedAPI] Cache hit for ${cacheKey}`);
                setData(cached.data);
                return;
            }
        }

        // Check for pending request (deduplication)
        const requestKey = cacheKey || apiCall.toString();
        if (pendingRequests.has(requestKey)) {
            console.log(`[useOptimizedAPI] Deduplicating request for ${requestKey}`);
            try {
                const result = await pendingRequests.get(requestKey);
                if (isMountedRef.current) {
                    setData(result);
                }
                return;
            } catch (err) {
                if (isMountedRef.current) {
                    setError(err as Error);
                }
                return;
            }
        }

        setLoading(true);
        setError(null);

        // Create and store the request promise
        const requestPromise = fetchWithRetry();
        pendingRequests.set(requestKey, requestPromise);

        try {
            const result = await requestPromise;

            if (isMountedRef.current) {
                setData(result);
                setLoading(false);

                // Update cache
                if (cacheKey) {
                    apiCache.set(cacheKey, {
                        data: result,
                        timestamp: Date.now(),
                    });
                }

                onSuccess?.(result);
            }
        } catch (err) {
            if (isMountedRef.current) {
                const error = err as Error;
                setError(error);
                setLoading(false);
                onError?.(error);
            }
        } finally {
            // Clean up pending request
            pendingRequests.delete(requestKey);
        }
    }, [apiCall, cacheKey, cacheDuration, retryAttempts, retryDelay, onSuccess, onError]);

    const clearCache = useCallback(() => {
        if (cacheKey) {
            apiCache.delete(cacheKey);
            console.log(`[useOptimizedAPI] Cache cleared for ${cacheKey}`);
        }
    }, [cacheKey]);

    return {
        data,
        loading,
        error,
        refetch: fetchData,
        clearCache,
    };
}

/**
 * Clear all cached data
 */
export function clearAllAPICache() {
    apiCache.clear();
    console.log('[useOptimizedAPI] All cache cleared');
}

/**
 * Get cache statistics
 */
export function getAPICacheStats() {
    return {
        size: apiCache.size,
        keys: Array.from(apiCache.keys()),
    };
}
