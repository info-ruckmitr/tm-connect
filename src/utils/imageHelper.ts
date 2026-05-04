/**
 * Image Helper
 * Utility functions for handling image URLs
 */

import { API_CONFIG } from '../services/api/config';

/**
 * Get full image URL from relative path
 * @param relativePath - Relative path from API response (e.g., "employee/TM2511BREM85314/photos/...")
 * @returns Full image URL
 */
export const getImageUrl = (relativePath: string | null | undefined): string | null => {
    if (!relativePath) return null;

    // If already a full URL, return as is
    if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
        return relativePath;
    }

    // Combine base URL with relative path
    return `${API_CONFIG.IMAGE_BASE_URL}${relativePath}`;
};

/**
 * Get telecaller image URL
 */
export const getTelecallerImageUrl = (relativePath: string | null | undefined): string | null => {
    if (!relativePath) return null;
    if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
        return relativePath;
    }
    return `${API_CONFIG.IMAGE_BASE_URL_telecaller}${relativePath}`;
};

/**
 * Get user profile photo URL
 * @param user - User object from Redux state
 * @returns Full profile photo URL or null
 */
export const getUserPhotoUrl = (user: any): string | null => {
    if (!user?.employee_details?.photo_path) return null;
    return getTelecallerImageUrl(user.employee_details.photo_path);
};

/**
 * Get document URL (PAN, Aadhaar, etc.)
 * @param documentPath - Document path from API
 * @returns Full document URL or null
 */
export const getDocumentUrl = (documentPath: string | null | undefined): string | null => {
    return getImageUrl(documentPath);
};
