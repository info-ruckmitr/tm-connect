/**
 * API Client
 * Handles all HTTP requests with error handling and token management
 */

import { API_CONFIG } from './config';

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

class ApiClient {
    private baseURL: string;
    private headers: Record<string, string>;
    private authToken: string | null = null;

    constructor() {
        this.baseURL = API_CONFIG.BASE_URL;
        this.headers = { ...API_CONFIG.HEADERS };
    }

    /**
     * Set authentication token
     */
    setAuthToken(token: string) {
        this.authToken = token;
    }

    /**
     * Clear authentication token
     */
    clearAuthToken() {
        this.authToken = null;
    }

    /**
     * Get headers with auth token if available
     */
    private getHeaders(): Record<string, string> {
        const headers = { ...this.headers };
        if (this.authToken) {
            headers['Authorization'] = `Bearer ${this.authToken}`;
        }
        return headers;
    }

    /**
     * Handle API response
     */
    private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
        try {
            const data = await response.json();

            // Handle 401 Unauthorized
            if (response.status === 401) {
                return {
                    success: false,
                    error: data.message || 'Unauthorized - Please login again',
                    data: data,
                };
            }

            // Handle other error status codes
            if (!response.ok) {
                return {
                    success: false,
                    error: data.message || data.error || 'Something went wrong',
                    data: data,
                };
            }

            // Handle API response with status field (like login API)
            if (data.hasOwnProperty('status') && data.status === false) {
                return {
                    success: false,
                    error: data.message || 'Request failed',
                    data: data,
                };
            }

            // Handle API response with success field
            if (data.hasOwnProperty('success') && data.success === false) {
                return {
                    success: false,
                    error: data.message || 'Request failed',
                    data: data,
                };
            }

            return {
                success: true,
                data: data,
                message: data.message,
            };
        } catch (error) {
            return {
                success: false,
                error: 'Failed to parse response',
            };
        }
    }

    /**
     * Handle network errors
     */
    private handleError(error: any): ApiResponse {
        console.error('API Error:', error);
        return {
            success: false,
            error: error.message || 'Network error occurred',
        };
    }

    /**
     * GET request
     */
    async get<T = any>(endpoint: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
        try {
            let url = `${this.baseURL}${endpoint}`;

            // Add query parameters
            if (params) {
                // Filter out undefined/null values
                const cleanParams: Record<string, any> = {};
                Object.keys(params).forEach(key => {
                    if (params[key] !== undefined && params[key] !== null) {
                        cleanParams[key] = params[key];
                    }
                });

                if (Object.keys(cleanParams).length > 0) {
                    const queryString = new URLSearchParams(cleanParams).toString();
                    url += `?${queryString}`;
                }
            }

            console.log('🌐 API GET Request:', url);
            console.log('🔑 Auth Token Present:', !!this.authToken);

            const response = await fetch(url, {
                method: 'GET',
                headers: this.getHeaders(),
            });

            return this.handleResponse<T>(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    /**
     * POST request
     */
    async post<T = any>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(body),
            });

            return this.handleResponse<T>(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    /**
     * POST Multipart request (for file uploads)
     */
    async postMultipart<T = any>(endpoint: string, formData: FormData): Promise<ApiResponse<T>> {
        try {
            const headers = this.getHeaders();
            // IMPORTANT: Remove Content-Type so fetch can set it with the correct boundary
            delete headers['Content-Type'];

            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'POST',
                headers: headers,
                body: formData,
            });

            return this.handleResponse<T>(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    /**
     * PUT request
     */
    async put<T = any>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'PUT',
                headers: this.getHeaders(),
                body: JSON.stringify(body),
            });

            return this.handleResponse<T>(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    /**
     * PATCH request
     */
    async patch<T = any>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'PATCH',
                headers: this.getHeaders(),
                body: JSON.stringify(body),
            });

            return this.handleResponse<T>(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    /**
     * DELETE request
     */
    async delete<T = any>(endpoint: string): Promise<ApiResponse<T>> {
        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                method: 'DELETE',
                headers: this.getHeaders(),
            });

            return this.handleResponse<T>(response);
        } catch (error) {
            return this.handleError(error);
        }
    }
}

// Export singleton instance
export const apiClient = new ApiClient();
