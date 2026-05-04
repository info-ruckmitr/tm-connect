/**
 * Navigation Helper
 * Utility functions for role-based navigation
 */

import { UserRole } from '../constants/roles';

/**
 * Get the home screen name based on user role
 * @param empFor - The emp_for field from user data
 * @returns Screen name to navigate to
 */
export const getHomeScreenByRole = (empFor: string): string => {
    switch (empFor) {
        case UserRole.WELCOME_TELECALLING:
            return 'WelcomeTelecallingHome';
        
        case UserRole.MATCHMAKING_TELECALLING:
            return 'MatchmakingTelecallingHome';
        
        case UserRole.SALES_AGENT:
            return 'SalesAgentHome';
        
        case UserRole.MARGDARSHAK:
            return 'MargdarshakHome';
        
        default:
            // Default to welcome telecalling if role is unknown
            console.warn(`Unknown role: ${empFor}, defaulting to WelcomeTelecallingHome`);
            return 'WelcomeTelecallingHome';
    }
};

/**
 * Get the navigator name based on user role
 * @param empFor - The emp_for field from user data
 * @returns Navigator name
 */
export const getNavigatorByRole = (empFor: string): string => {
    switch (empFor) {
        case UserRole.WELCOME_TELECALLING:
            return 'WelcomeTelecalling';
        
        case UserRole.MATCHMAKING_TELECALLING:
            return 'MatchmakingTelecalling';
        
        case UserRole.SALES_AGENT:
            return 'SalesAgent';
        
        case UserRole.MARGDARSHAK:
            return 'Margdarshak';
        
        default:
            console.warn(`Unknown role: ${empFor}, defaulting to WelcomeTelecalling`);
            return 'WelcomeTelecalling';
    }
};
