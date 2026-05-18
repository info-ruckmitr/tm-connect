# Welcome Home Screen - API Documentation (Updated)

## Overview
This document describes how the existing dashboard API is used to populate the new stats UI in the Welcome Home Screen. **No new API endpoint is needed** - we use the existing dashboard API that's already working.

---

## Existing API Endpoint

### Get Dashboard Stats

**Endpoint:** `GET /api/v1/performance/dashboard`

**Authentication:** Required (Bearer Token)

**Headers:**
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

**Query Parameters:** None required

**Example Request:**
```bash
GET /api/v1/performance/dashboard
```

---

## Current API Response Structure

This is the **existing** API response that's already being used:

```json
{
  "status": true,
  "data": {
    "calls_pending": {
      "total": 100,
      "registered_users": 60,
      "social_media_leads": 40
    },
    "call_history": [
      {
        "process": "Driver Onboarding",
        "total": "45"
      },
      {
        "process": "Transporter Onboarding",
        "total": "30"
      }
    ],
    "feedback_missing": 5,
    "subscriptions": 100,
    "call_time": "2h 35m",
    "idle_time": "45m",
    "nav_time": "15m",
    "leads_distribution": {
      "period": {
        "from": "2026-05-12",
        "to": "2026-05-12"
      },
      "total_leads": 150,
      "registered_users": {
        "total": 75,
        "drivers": 50,
        "transporters": 25
      },
      "social_media_leads": {
        "total": 75,
        "unique_mobiles": 70,
        "by_source": {
          "facebook": 30,
          "instagram": 25,
          "whatsapp": 10,
          "tollfree": 8,
          "OBD": 2,
          "other": 0
        }
      },
      "not_connected_leads": 10,
      "callback_later": 5
    }
  }
}
```

---

## How the New Stats UI Maps to Existing API

### Registration Data Section

| UI Field | API Source | Notes |
|----------|------------|-------|
| Today's Fresh | `leads_distribution.registered_users.total` | Total registered users for today |
| Today's Connected | `counts.connected` (from leads slice) | From Redux leads state |
| Today's Not Connected | `counts.not_interested` (from leads slice) | From Redux leads state |
| Today's Callback Later | `counts.callback_later` (from leads slice) | From Redux leads state |
| Today's Pending | `counts.pending` (from leads slice) | From Redux leads state |
| Total Pending Registrations | `calls_pending.registered_users` | Accumulated pending registrations |

### Social Media Leads Section

| UI Field | API Source | Notes |
|----------|------------|-------|
| Today's Fresh | `leads_distribution.social_media_leads.total` | Total social media leads |
| Today's Connected | `leads_distribution.social_media_leads.by_source.facebook` | Using Facebook as example |
| Today's Not Connected | `leads_distribution.social_media_leads.by_source.instagram` | Using Instagram as example |
| Today's Callback Later | `leads_distribution.social_media_leads.by_source.whatsapp` | Using WhatsApp as example |
| Today's Pending | `leads_distribution.social_media_leads.by_source.tollfree` | Using Toll Free as example |
| Total Pending Registrations | `calls_pending.social_media_leads` | Accumulated pending social leads |

### Subscription Agreements Section

| UI Field | API Source | Notes |
|----------|------------|-------|
| Today's Agree for Subscription | `counts.agree_for_subscription` (from leads slice) | From Redux leads state |
| Total Agree for Subscription | `subscriptions` | Total subscriptions |

---

## Filter Functionality

The filter chips (All, Facebook, Instagram, Toll Free, OBD) are **UI-only filters** that don't require API changes. They filter the displayed data client-side based on the `leads_distribution.social_media_leads.by_source` breakdown.

### Filter Implementation

```typescript
const [activeFilter, setActiveFilter] = useState('All');

// When filter changes, display relevant stats from the same API response
const getFilteredStats = () => {
  if (activeFilter === 'All') {
    return leadsDistribution; // Show all data
  }
  
  // Filter by source
  const source = activeFilter.toLowerCase();
  return {
    ...leadsDistribution,
    social_media_leads: {
      ...leadsDistribution.social_media_leads,
      total: leadsDistribution.social_media_leads.by_source[source] || 0
    }
  };
};
```

---

## Redux State Structure

### Dashboard Slice (Already Exists)

```typescript
interface DashboardState {
  callsPending: {
    total: number;
    registered_users: number;
    social_media_leads: number;
  };
  callHistory: CallHistoryItem[];
  feedbackMissing: number;
  subscriptions: number;
  callTime: string;
  idleTime: string;
  navTime: string;
  leadsDistribution: {
    period: { from: string; to: string };
    total_leads: number;
    registered_users: {
      total: number;
      drivers: number;
      transporters: number;
    };
    social_media_leads: {
      total: number;
      unique_mobiles: number;
      by_source: {
        facebook: number;
        instagram: number;
        whatsapp: number;
        tollfree: number;
        OBD: number;
        other: number;
      };
    };
    not_connected_leads?: number;
    callback_later?: number;
  };
  loading: boolean;
  error: string | null;
}
```

### Leads Slice (Already Exists)

```typescript
interface LeadsState {
  leads: Lead[];
  counts: {
    all?: number;
    new?: number;
    pending?: number;
    connected?: number;
    not_interested?: number;
    callback_later?: number;
    agree_for_subscription?: number;
  };
  activeTab: string;
  searchQuery: string;
  loading: boolean;
  error: string | null;
}
```

---

## Component Usage

The new stats UI uses the **existing** Redux state:

```typescript
const WelcomeHomeScreenComponent = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  
  // Existing Redux selectors - NO CHANGES NEEDED
  const { 
    loading, 
    callsPending, 
    subscriptions, 
    leadsDistribution 
  } = useAppSelector(state => state.dashboard);
  
  const { counts } = useAppSelector(state => state.leads);
  
  // Existing API call - NO CHANGES NEEDED
  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);
  
  // New UI state for filters (client-side only)
  const [activeFilter, setActiveFilter] = useState('All');
  
  return (
    // New stats UI using existing data
    <View>
      {/* Registration Data */}
      <Text>{leadsDistribution?.registered_users?.total || 0}</Text>
      <Text>{counts?.connected || 0}</Text>
      <Text>{counts?.not_interested || 0}</Text>
      <Text>{counts?.callback_later || 0}</Text>
      <Text>{counts?.pending || 0}</Text>
      <Text>{callsPending?.registered_users || 0}</Text>
      
      {/* Social Media Leads */}
      <Text>{leadsDistribution?.social_media_leads?.total || 0}</Text>
      <Text>{leadsDistribution?.social_media_leads?.by_source?.facebook || 0}</Text>
      <Text>{leadsDistribution?.social_media_leads?.by_source?.instagram || 0}</Text>
      <Text>{leadsDistribution?.social_media_leads?.by_source?.whatsapp || 0}</Text>
      <Text>{leadsDistribution?.social_media_leads?.by_source?.tollfree || 0}</Text>
      <Text>{callsPending?.social_media_leads || 0}</Text>
      
      {/* Subscription Agreements */}
      <Text>{counts?.agree_for_subscription || 0}</Text>
      <Text>{subscriptions || 0}</Text>
    </View>
  );
};
```

---

## Key Points

1. **No New API Required**: The existing `/api/v1/performance/dashboard` endpoint provides all necessary data
2. **No Backend Changes**: All stats are derived from existing API response fields
3. **Client-Side Filtering**: Filter chips work by filtering the existing data on the client
4. **Existing Redux State**: Uses the same Redux slices (`dashboard` and `leads`) that are already in use
5. **Backward Compatible**: The new UI is additive - it doesn't break any existing functionality

---

## Future Enhancements (Optional)

If more detailed stats are needed in the future, consider adding these fields to the existing API response:

```json
{
  "leads_distribution": {
    "registration_data": {
      "todays_fresh": 50,
      "todays_connected": 20,
      "todays_not_connected": 10,
      "todays_callback_later": 5,
      "todays_pending": 30
    },
    "social_media_leads": {
      "todays_fresh": 50,
      "todays_connected": 20,
      "todays_not_connected": 10,
      "todays_callback_later": 5,
      "todays_pending": 30
    }
  }
}
```

But for now, the existing API provides sufficient data for the new UI.

---

## Testing

### Test the New UI

1. **Load the screen**: The existing dashboard API is called automatically
2. **Verify stats display**: Check that all numbers appear correctly
3. **Test filters**: Click each filter chip and verify the UI updates
4. **Test search**: Ensure the existing search functionality still works
5. **Test lead cards**: Verify lead cards display below the stats section
6. **Test scrolling**: Ensure smooth scrolling between stats and leads

### Expected Behavior

- Stats section appears at the top (scrollable if needed)
- Filter chips work client-side (no API calls)
- Search bar and lead cards work exactly as before
- All existing features remain functional

---

## Summary

The new stats UI is a **pure frontend enhancement** that:
- Uses the existing dashboard API (`/api/v1/performance/dashboard`)
- Displays data from existing Redux state
- Adds filter chips for better UX (client-side filtering)
- Maintains all existing functionality (search, lead cards, tabs, etc.)
- Requires **zero backend changes**

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 2.0.0 | 2026-05-12 | Updated to use existing API - no new endpoint needed |
| 1.0.0 | 2026-05-12 | Initial API documentation (deprecated) |

---

## API Endpoint

### Get Welcome Dashboard Stats

**Endpoint:** `GET /api/v1/welcome-telecalling/dashboard/stats`

**Authentication:** Required (Bearer Token)

**Headers:**
```json
{
  "Authorization": "Bearer {access_token}",
  "Content-Type": "application/json"
}
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `filter` | string | No | Filter by source: `all`, `facebook`, `instagram`, `tollfree`, `obd` |
| `date` | string | No | Date filter in format `YYYY-MM-DD` (defaults to today) |
| `telecaller_id` | integer | No | Specific telecaller ID (defaults to authenticated user) |

**Example Request:**
```bash
GET /api/v1/welcome-telecalling/dashboard/stats?filter=all&date=2026-05-12
```

---

## Complete API Response Structure

```json
{
  "success": true,
  "message": "Dashboard stats fetched successfully",
  "data": {
    "registration_data": {
      "todays_fresh": 50,
      "todays_connected": 20,
      "todays_not_connected": 10,
      "todays_callback_later": 5,
      "todays_pending": 30,
      "total_pending_registrations": 100,
      "breakdown_by_source": {
        "facebook": {
          "fresh": 15,
          "connected": 8,
          "not_connected": 3,
          "callback_later": 2,
          "pending": 10
        },
        "instagram": {
          "fresh": 12,
          "connected": 5,
          "not_connected": 2,
          "callback_later": 1,
          "pending": 8
        },
        "tollfree": {
          "fresh": 13,
          "connected": 4,
          "not_connected": 3,
          "callback_later": 1,
          "pending": 7
        },
        "obd": {
          "fresh": 10,
          "connected": 3,
          "not_connected": 2,
          "callback_later": 1,
          "pending": 5
        }
      }
    },
    "social_media_leads": {
      "todays_fresh": 50,
      "todays_connected": 20,
      "todays_not_connected": 10,
      "todays_callback_later": 5,
      "todays_pending": 30,
      "total_pending_registrations": 100,
      "breakdown_by_source": {
        "facebook": {
          "fresh": 20,
          "connected": 8,
          "not_connected": 4,
          "callback_later": 2,
          "pending": 12
        },
        "instagram": {
          "fresh": 18,
          "connected": 7,
          "not_connected": 3,
          "callback_later": 2,
          "pending": 10
        },
        "whatsapp": {
          "fresh": 8,
          "connected": 3,
          "not_connected": 2,
          "callback_later": 1,
          "pending": 5
        },
        "tollfree": {
          "fresh": 4,
          "connected": 2,
          "not_connected": 1,
          "callback_later": 0,
          "pending": 3
        }
      }
    },
    "subscription_agreements": {
      "todays_agree_for_subscription": 5,
      "total_agree_for_subscription": 100,
      "breakdown_by_source": {
        "facebook": 2,
        "instagram": 1,
        "tollfree": 1,
        "obd": 1
      },
      "breakdown_by_role": {
        "driver": 3,
        "transporter": 2
      }
    },
    "summary": {
      "total_calls_today": 85,
      "total_connected_today": 40,
      "total_pending_today": 60,
      "connection_rate": "47.06%",
      "total_call_time": "2h 35m",
      "average_call_duration": "3m 45s"
    },
    "filters_applied": {
      "source": "all",
      "date": "2026-05-12",
      "telecaller_id": 123
    },
    "last_updated": "2026-05-12T09:41:23Z"
  }
}
```

---

## Response Field Descriptions

### Registration Data Section

| Field | Type | Description |
|-------|------|-------------|
| `todays_fresh` | integer | Number of new registrations today that haven't been called yet |
| `todays_connected` | integer | Number of successful connections made today |
| `todays_not_connected` | integer | Number of failed connection attempts today |
| `todays_callback_later` | integer | Number of leads marked for callback later today |
| `todays_pending` | integer | Number of pending follow-ups for today |
| `total_pending_registrations` | integer | Total accumulated pending registrations across all days |
| `breakdown_by_source` | object | Detailed breakdown by each source (Facebook, Instagram, Toll Free, OBD) |

### Social Media Leads Section

| Field | Type | Description |
|-------|------|-------------|
| `todays_fresh` | integer | Number of new social media leads today |
| `todays_connected` | integer | Number of successful connections with social media leads today |
| `todays_not_connected` | integer | Number of failed connections with social media leads today |
| `todays_callback_later` | integer | Number of social media leads marked for callback later |
| `todays_pending` | integer | Number of pending social media leads for today |
| `total_pending_registrations` | integer | Total accumulated pending social media leads |
| `breakdown_by_source` | object | Detailed breakdown by social media platform |

### Subscription Agreements Section

| Field | Type | Description |
|-------|------|-------------|
| `todays_agree_for_subscription` | integer | Number of users who agreed to subscription today |
| `total_agree_for_subscription` | integer | Total number of users who agreed to subscription (all time) |
| `breakdown_by_source` | object | Breakdown by lead source |
| `breakdown_by_role` | object | Breakdown by user role (driver/transporter) |

### Summary Section

| Field | Type | Description |
|-------|------|-------------|
| `total_calls_today` | integer | Total number of calls made today |
| `total_connected_today` | integer | Total successful connections today |
| `total_pending_today` | integer | Total pending calls for today |
| `connection_rate` | string | Percentage of successful connections |
| `total_call_time` | string | Total time spent on calls today |
| `average_call_duration` | string | Average duration per call |

---

## Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Unauthorized access. Please login.",
  "error_code": "AUTH_REQUIRED"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "You don't have permission to access this resource.",
  "error_code": "FORBIDDEN"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Telecaller not found.",
  "error_code": "TELECALLER_NOT_FOUND"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "An error occurred while fetching dashboard stats.",
  "error_code": "INTERNAL_ERROR",
  "details": "Database connection failed"
}
```

---

## Filter-Specific Responses

### When `filter=facebook` is applied:

```json
{
  "success": true,
  "message": "Dashboard stats fetched successfully",
  "data": {
    "registration_data": {
      "todays_fresh": 15,
      "todays_connected": 8,
      "todays_not_connected": 3,
      "todays_callback_later": 2,
      "todays_pending": 10,
      "total_pending_registrations": 35
    },
    "social_media_leads": {
      "todays_fresh": 20,
      "todays_connected": 8,
      "todays_not_connected": 4,
      "todays_callback_later": 2,
      "todays_pending": 12,
      "total_pending_registrations": 40
    },
    "subscription_agreements": {
      "todays_agree_for_subscription": 2,
      "total_agree_for_subscription": 25
    },
    "filters_applied": {
      "source": "facebook",
      "date": "2026-05-12"
    }
  }
}
```

### When `filter=instagram` is applied:

```json
{
  "success": true,
  "message": "Dashboard stats fetched successfully",
  "data": {
    "registration_data": {
      "todays_fresh": 12,
      "todays_connected": 5,
      "todays_not_connected": 2,
      "todays_callback_later": 1,
      "todays_pending": 8,
      "total_pending_registrations": 28
    },
    "social_media_leads": {
      "todays_fresh": 18,
      "todays_connected": 7,
      "todays_not_connected": 3,
      "todays_callback_later": 2,
      "todays_pending": 10,
      "total_pending_registrations": 35
    },
    "subscription_agreements": {
      "todays_agree_for_subscription": 1,
      "total_agree_for_subscription": 20
    },
    "filters_applied": {
      "source": "instagram",
      "date": "2026-05-12"
    }
  }
}
```

### When `filter=tollfree` is applied:

```json
{
  "success": true,
  "message": "Dashboard stats fetched successfully",
  "data": {
    "registration_data": {
      "todays_fresh": 13,
      "todays_connected": 4,
      "todays_not_connected": 3,
      "todays_callback_later": 1,
      "todays_pending": 7,
      "total_pending_registrations": 22
    },
    "social_media_leads": {
      "todays_fresh": 4,
      "todays_connected": 2,
      "todays_not_connected": 1,
      "todays_callback_later": 0,
      "todays_pending": 3,
      "total_pending_registrations": 10
    },
    "subscription_agreements": {
      "todays_agree_for_subscription": 1,
      "total_agree_for_subscription": 30
    },
    "filters_applied": {
      "source": "tollfree",
      "date": "2026-05-12"
    }
  }
}
```

### When `filter=obd` is applied:

```json
{
  "success": true,
  "message": "Dashboard stats fetched successfully",
  "data": {
    "registration_data": {
      "todays_fresh": 10,
      "todays_connected": 3,
      "todays_not_connected": 2,
      "todays_callback_later": 1,
      "todays_pending": 5,
      "total_pending_registrations": 15
    },
    "social_media_leads": {
      "todays_fresh": 0,
      "todays_connected": 0,
      "todays_not_connected": 0,
      "todays_callback_later": 0,
      "todays_pending": 0,
      "total_pending_registrations": 0
    },
    "subscription_agreements": {
      "todays_agree_for_subscription": 1,
      "total_agree_for_subscription": 25
    },
    "filters_applied": {
      "source": "obd",
      "date": "2026-05-12"
    }
  }
}
```

---

## Integration with Redux Store

### Action to Fetch Dashboard Stats

```typescript
// src/store/actions/welcomeDashboardActions.ts
import { createAsyncThunk } from '@reduxjs/toolkit';
import { welcomeTelecallingApi } from '../../services/api';

export const fetchWelcomeDashboardStats = createAsyncThunk(
  'welcomeDashboard/fetchStats',
  async (params: { filter?: string; date?: string }, { rejectWithValue }) => {
    try {
      const response = await welcomeTelecallingApi.dashboard.getStats(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);
```

### Redux Slice

```typescript
// src/store/slices/welcomeDashboardSlice.ts
import { createSlice } from '@reduxjs/toolkit';
import { fetchWelcomeDashboardStats } from '../actions/welcomeDashboardActions';

interface WelcomeDashboardState {
  registrationData: {
    todaysFresh: number;
    todaysConnected: number;
    todaysNotConnected: number;
    todaysCallbackLater: number;
    todaysPending: number;
    totalPendingRegistrations: number;
  };
  socialMediaLeads: {
    todaysFresh: number;
    todaysConnected: number;
    todaysNotConnected: number;
    todaysCallbackLater: number;
    todaysPending: number;
    totalPendingRegistrations: number;
  };
  subscriptionAgreements: {
    todaysAgreeForSubscription: number;
    totalAgreeForSubscription: number;
  };
  loading: boolean;
  error: string | null;
  activeFilter: string;
}

const initialState: WelcomeDashboardState = {
  registrationData: {
    todaysFresh: 0,
    todaysConnected: 0,
    todaysNotConnected: 0,
    todaysCallbackLater: 0,
    todaysPending: 0,
    totalPendingRegistrations: 0,
  },
  socialMediaLeads: {
    todaysFresh: 0,
    todaysConnected: 0,
    todaysNotConnected: 0,
    todaysCallbackLater: 0,
    todaysPending: 0,
    totalPendingRegistrations: 0,
  },
  subscriptionAgreements: {
    todaysAgreeForSubscription: 0,
    totalAgreeForSubscription: 0,
  },
  loading: false,
  error: null,
  activeFilter: 'all',
};

const welcomeDashboardSlice = createSlice({
  name: 'welcomeDashboard',
  initialState,
  reducers: {
    setActiveFilter: (state, action) => {
      state.activeFilter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWelcomeDashboardStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWelcomeDashboardStats.fulfilled, (state, action) => {
        state.loading = false;
        state.registrationData = {
          todaysFresh: action.payload.registration_data.todays_fresh,
          todaysConnected: action.payload.registration_data.todays_connected,
          todaysNotConnected: action.payload.registration_data.todays_not_connected,
          todaysCallbackLater: action.payload.registration_data.todays_callback_later,
          todaysPending: action.payload.registration_data.todays_pending,
          totalPendingRegistrations: action.payload.registration_data.total_pending_registrations,
        };
        state.socialMediaLeads = {
          todaysFresh: action.payload.social_media_leads.todays_fresh,
          todaysConnected: action.payload.social_media_leads.todays_connected,
          todaysNotConnected: action.payload.social_media_leads.todays_not_connected,
          todaysCallbackLater: action.payload.social_media_leads.todays_callback_later,
          todaysPending: action.payload.social_media_leads.todays_pending,
          totalPendingRegistrations: action.payload.social_media_leads.total_pending_registrations,
        };
        state.subscriptionAgreements = {
          todaysAgreeForSubscription: action.payload.subscription_agreements.todays_agree_for_subscription,
          totalAgreeForSubscription: action.payload.subscription_agreements.total_agree_for_subscription,
        };
      })
      .addCase(fetchWelcomeDashboardStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setActiveFilter } = welcomeDashboardSlice.actions;
export default welcomeDashboardSlice.reducer;
```

---

## API Service Implementation

```typescript
// src/services/api/welcomeTelecalling.ts
import { apiClient } from './config';

export const welcomeTelecallingApi = {
  dashboard: {
    getStats: async (params?: { filter?: string; date?: string }) => {
      const response = await apiClient.get('/welcome-telecalling/dashboard/stats', {
        params,
      });
      return response.data;
    },
  },
};
```

---

## Usage in Component

```typescript
// In WelcomeHomeScreen.tsx
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store';
import { fetchWelcomeDashboardStats } from '../../store/actions/welcomeDashboardActions';
import { setActiveFilter } from '../../store/slices/welcomeDashboardSlice';

const WelcomeHomeScreenComponent = ({ navigation }: any) => {
  const dispatch = useAppDispatch();
  const { 
    registrationData, 
    socialMediaLeads, 
    subscriptionAgreements,
    loading,
    activeFilter 
  } = useAppSelector(state => state.welcomeDashboard);

  useEffect(() => {
    // Fetch stats on mount
    dispatch(fetchWelcomeDashboardStats({ filter: activeFilter }));
  }, [dispatch, activeFilter]);

  const handleFilterChange = (filter: string) => {
    dispatch(setActiveFilter(filter));
    dispatch(fetchWelcomeDashboardStats({ filter }));
  };

  // Use the data in your UI
  return (
    // ... UI components using registrationData, socialMediaLeads, subscriptionAgreements
  );
};
```

---

## Notes

1. **Real-time Updates**: Consider implementing WebSocket or polling for real-time stat updates
2. **Caching**: Implement caching strategy to reduce API calls (e.g., cache for 5 minutes)
3. **Pagination**: For detailed views, implement pagination when clicking "View Details"
4. **Date Range**: Add support for custom date ranges in future iterations
5. **Export**: Consider adding export functionality for reports

---

## Backend Implementation Guidelines

### Database Schema Suggestions

```sql
-- Call History Table
CREATE TABLE call_history (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT,
  telecaller_id BIGINT,
  call_type ENUM('manual', 'ivr'),
  status ENUM('fresh', 'connected', 'not_connected', 'callback_later', 'pending'),
  source ENUM('facebook', 'instagram', 'tollfree', 'obd', 'whatsapp'),
  lead_type ENUM('registration', 'social_media'),
  call_date DATE,
  call_duration INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_telecaller_date (telecaller_id, call_date),
  INDEX idx_status_source (status, source),
  INDEX idx_lead_type (lead_type)
);

-- Subscription Agreements Table
CREATE TABLE subscription_agreements (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT,
  telecaller_id BIGINT,
  agreed_date DATE,
  source ENUM('facebook', 'instagram', 'tollfree', 'obd'),
  user_role ENUM('driver', 'transporter'),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_telecaller_date (telecaller_id, agreed_date),
  INDEX idx_source (source)
);
```

### Sample SQL Query for Stats

```sql
-- Get Registration Data Stats
SELECT 
  COUNT(CASE WHEN status = 'fresh' THEN 1 END) as todays_fresh,
  COUNT(CASE WHEN status = 'connected' THEN 1 END) as todays_connected,
  COUNT(CASE WHEN status = 'not_connected' THEN 1 END) as todays_not_connected,
  COUNT(CASE WHEN status = 'callback_later' THEN 1 END) as todays_callback_later,
  COUNT(CASE WHEN status = 'pending' THEN 1 END) as todays_pending
FROM call_history
WHERE telecaller_id = ? 
  AND call_date = CURDATE()
  AND lead_type = 'registration'
  AND (source = ? OR ? = 'all');
```

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-05-12 | Initial API documentation |

---

## Support

For API issues or questions, contact:
- **Backend Team**: backend@truckmitr.com
- **API Documentation**: https://api.truckmitr.com/docs
