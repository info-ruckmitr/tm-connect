/**
 * Lead Helper
 * Utility functions for lead data transformation
 */

import { Lead } from '../store/slices/leadsSlice';

/**
 * Get status badge colors based on status
 */
export const getStatusColors = (status: string): { backgroundColor: string; textColor: string } => {
    const statusLower = status.toLowerCase();

    if (statusLower === 'new') {
        return { backgroundColor: '#DBEAFE', textColor: '#1E40AF' };
    } else if (statusLower === 'pending') {
        return { backgroundColor: '#FFEDD5', textColor: '#9A3412' };
    } else if (statusLower === 'interested' || statusLower.includes('agree')) {
        return { backgroundColor: '#DCFCE7', textColor: '#166534' };
    } else if (statusLower.includes('not') || statusLower === 'rejected') {
        return { backgroundColor: '#FEE2E2', textColor: '#991B1B' };
    } else if (statusLower === 'follow-up' || statusLower === 'callback') {
        return { backgroundColor: '#FEF3C7', textColor: '#92400E' };
    }

    // Default
    return { backgroundColor: '#F1F5F9', textColor: '#64748B' };
};

/**
 * Calculate age from date of birth
 */
export const calculateAge = (dob: string | null | undefined): string => {
    if (!dob) return 'N/A';

    try {
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        return `${age} Yrs`;
    } catch {
        return 'N/A';
    }
};

/**
 * Format date string to DD-MM-YYYY
 */
export const formatDate = (dateStr: string | null | undefined): string => {
    if (!dateStr) return '—';

    try {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr; // Return original if invalid

        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();

        return `${day}-${month}-${year}`;
    } catch {
        return dateStr;
    }
};

/**
 * Format lead data for display
 */
export const formatLeadForDisplay = (lead: Lead) => {
    const colors = getStatusColors(lead.status);

    return {
        id: lead.id.toString(),
        name: lead.name,
        role: lead.role,
        tmid: lead.unique_id,
        state: lead.state || 'N/A',
        age: lead.age ? calculateAge(lead.age) : 'N/A',
        exp: lead.experience || 'N/A',
        income: lead.income || 'N/A',
        lastCall: lead.last_call || 'Never',
        lastCallTime: lead.last_call_time || 'Never',
        feedback: lead.feedback || 'Initial',
        status: lead.status,
        statusColor: colors.backgroundColor,
        statusTextColor: colors.textColor,
        registrationDate: lead.registration_date,
        subscriptionDate: lead.subscription_date || 'N/A',
        mobile: lead.mobile,
        images: lead.images,
        estb: lead.year_of_establishment || 'N/A',
        fleetSize: lead.fleet_size || 'N/A',
        avgKm: lead.average_km || 'N/A',
        // Transporter-specific fields for TransporterProfileScreen
        Transport_Name: lead.name, // Usually transport name is used as name in list
        Year_of_Establishment: lead.year_of_establishment || 'N/A',
        Fleet_Size: lead.fleet_size || 'N/A',
        Average_KM: lead.average_km || 'N/A',
        Operational_Segment: Array.isArray(lead.operational_segment)
            ? lead.operational_segment.join(', ')
            : (lead.operational_segment || 'N/A'),
    };
};
