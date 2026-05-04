# TMConnect Application - Complete Workflow Documentation

## Table of Contents
1. [Application Overview](#application-overview)
2. [Entry Point & Authentication](#entry-point--authentication)
3. [Role-Based Navigation](#role-based-navigation)
4. [Screen Workflows by Role](#screen-workflows-by-role)
5. [Common Features](#common-features)
6. [UI Screenshots Reference](#ui-screenshots-reference)

---

## Application Overview

**TMConnect** is a React Native mobile application designed for TruckMitr's telecalling and sales operations. The app provides role-based dashboards and workflows for different types of employees including telecallers, matchmaking experts, sales managers, interview schedulers, and administrators.

### Technology Stack
- **Framework**: React Native 0.84.0
- **State Management**: Redux Toolkit
- **Navigation**: React Navigation (Native Stack & Bottom Tabs)
- **UI Components**: React Native Safe Area Context, Vector Icons
- **Backend Integration**: REST API with Axios
- **Push Notifications**: Firebase Cloud Messaging
- **Real-time Calling**: Agora SDK, IVR Integration
- **Maps**: React Native Maps

---

## Entry Point & Authentication

### Application Entry Point
**File**: `App.tsx`

The application starts with:
1. **Redux Provider** wrapping the entire app
2. **SafeAreaProvider** for handling device notches/safe areas
3. **RootNavigator** managing authentication state
4. **Notification initialization** for push notifications

### Authentication Flow

#### Login Screen
**Location**: `src/screens/auth/LoginScreen.tsx`

**Features**:
- Mobile number and password authentication
- FCM token generation for push notifications
- Android 13+ notification permission handling
- Forgot password navigation
- Auto-navigation based on user role after successful login

**UI Elements**:
- TruckMitr logo with truck icon
- Mobile number input (10 digits max)
- Password input with show/hide toggle
- Login button with loading state
- Forgot password link
- Error message display

**Authentication Process**:
```
1. User enters mobile & password
2. App requests notification permissions (Android 13+)
3. FCM token is generated
4. Login API call with credentials + FCM token
5. On success: User data stored in Redux
6. RootNavigator detects authentication
7. MainNavigator routes to role-specific dashboard
```

#### Forgot Password Flow
**Screens**:
- `ForgotPasswordScreen.tsx` - Request password reset
- `ResetPasswordScreen.tsx` - Enter new password with OTP

---

## Role-Based Navigation

### Main Navigator
**File**: `src/navigation/MainNavigator.tsx`

The app supports 6 user roles, each with dedicated navigation:

| Role | emp_for Value | Navigator | Description |
|------|---------------|-----------|-------------|
| Admin | `admin` | AdminNavigator | System administration & oversight |
| Welcome Telecalling | `welcome-call` | WelcomeTelecallingNavigator | Driver/Transporter onboarding calls |
| Matchmaking Telecalling | `match-making` | MatchmakingTelecallingNavigator | Job matching & placement |
| Sales Manager | `sales-manager` | SalesManagerNavigator | Load management & sales |
| Margdarshak | `margdarshak` | MargdarshakNavigator | Guidance/mentorship role |
| Interview Scheduler | `interview-scheduler` | InterviewSchedulerNavigator | Interview coordination |

---

## Screen Workflows by Role

### 1. ADMIN ROLE

#### Admin Home Screen
**File**: `src/screens/admin/AdminHomeScreen.tsx`

**Dashboard Features**:
- **Balance Overview**: Today's revenue vs total revenue
- **Telecaller Cards**: Horizontal scroll showing each telecaller's performance
  - Color-coded cards (Purple, Teal, Pink, Blue)
  - Today's amount vs total amount
  - Telecaller name and type (Telecalling/Matchmaking)
- **Quick Modules**:
  - All Calls
  - Social Calls  
  - Registration Leads
  - Bills
- **Team Section**: Horizontal scroll of team members with avatars

**Navigation Tabs** (Bottom):
1. **Home** - Dashboard overview
2. **TruckMitr Overview** - Platform statistics
3. **Profile** - Admin profile settings

**Available Screens**:
- `RegistrationLeadsScreen` - View all registration leads
- `SocialLeadsScreen` - Social media lead management
- `AllCallsScreen` - Complete call history
- `TeamMemberDetailScreen` - Individual team member stats
- `MemberCallsListScreen` - Calls by specific member

---

### 2. WELCOME TELECALLING ROLE

#### Welcome Home Screen
**File**: `src/screens/welcome-telecalling/WelcomeHomeScreen.tsx`

**Dashboard Features**:
- **Search Bar**: Search leads by name, TMID, or mobile
- **Tab Filters**: All, New, Pending, Connected, Not Connected, Callback Later, Agree-Subscription, Greenline Survey
- **Lead Cards** displaying:
  - Profile photo or placeholder
  - Name, TMID (copyable)
  - Status badge (color-coded)
  - State, Age/ESTB, Experience/Fleet, Income/Avg KM
  - Last call time, Feedback status
  - Registration & subscription dates
  - Survey information (if applicable)
  - Call history icon, Profile view icon
  - **Manual Call** button (direct dial)
  - **IVR Call** button (automated system)

**Call Workflow**:
```
1. Agent selects Manual or IVR call
2. System initiates call log via API
3. For IVR: System returns bridge number to dial
4. Phone dialer opens automatically
5. After call: Navigate to CallFeedbackScreen
6. Agent submits feedback (connected/not connected/callback/etc.)
7. Lead status updates in system
```

**Navigation Tabs** (Bottom):
1. **Home** - Lead dashboard
2. **Pending Calls** - Leads awaiting calls
3. **Performance** - Agent performance metrics
4. **Trends** - Call trends and analytics
5. **Profile** - Agent profile & settings

**Additional Screens**:
- `CallListScreen` - Filtered call lists
- `CustomerDetailsScreen` - Detailed customer view
- `DriverProfileScreen` - Driver-specific profile
- `TransporterProfileScreen` - Transporter details
- `CallHistoryScreen` - Complete call history for a lead
- `CallFeedbackScreen` - Submit call feedback (CRITICAL - prevents new calls until submitted)
- `FeedbackMissingScreen` - Alert for missing feedback
- `SubscriptionsListScreen` - View subscriptions
- `PerformanceCallsScreen` - Performance-based call lists
- `AddLeadScreen` - Manually add new leads
- `SocialMediaLeadsListScreen` - Social media sourced leads
- `SelfSubscriptionsScreen` - Agent's own subscriptions
- `NotConnectedCallsScreen` - Failed connection attempts
- `NotConnectedLeadsScreen` - Leads never connected
- `CallbackRequestsScreen` - Scheduled callbacks

#### Pending Calls Screen
**File**: `src/screens/welcome-telecalling/PendingCallsScreen.tsx`

**Features**:
- **Lead Type Filters**: All, Manual Leads, Social Media Leads
- **Role Filters**: All, Driver, Transporter, Foreman, Association, Puncture, Dhaba, Shipper
- **Source Filters** (for social media): All Sources, Toll Free, Facebook, WhatsApp, Other
- **Search**: By name, TMID, or mobile number
- **Infinite Scroll**: Pagination with cursor-based loading
- **Lead Cards** showing:
  - Avatar/icon
  - Name with role badge
  - TMID or mobile number
  - Status badge
  - Registration/Chat date
  - Source (for social media)
  - Experience/Fleet size
  - Call and IVR Call buttons

**Pending Feedback Modal**:
- Appears when trying to call with pending feedback
- Shows user details and last call information
- "Submit Feedback Now" button navigates to feedback screen
- Prevents new calls until previous feedback submitted

---

### 3. MATCHMAKING TELECALLING ROLE

#### Matchmaking Home Screen
**File**: `src/screens/matchmaking-telecalling/MatchmakingHomeScreen.tsx`

**Dashboard Stats** (Horizontal Scroll):
- **Subscription** (expired today)
- **Total Jobs**
- **Active Jobs**
- **Pending Jobs** (awaiting approval)
- **Closed Jobs**
- **Expired Jobs**
- **Not Connected Leads**
- **Callback Requests**

**Tab Switcher**:
- **Regular Jobs** - Standard job postings
- **Greenline Jobs** - Premium/priority jobs

**Job Cards** displaying:
- Job ID and title
- Location
- Vehicle type, Salary range
- License type, Experience required
- Transporter name and TMID
- Posted date
- **View Details** button
- **Call** button (opens call bottom sheet)
- **More options** menu

**Call Bottom Sheet Options**:
1. **IVR Call** - Automated connection
2. **Manual Call** - Direct dial
3. **Video Call** - Face-to-face interview

**Navigation Tabs** (Bottom):
1. **Home** - Job dashboard
2. **Call History** - All job-related calls
3. **Analytics** - Performance analytics
4. **Leaderboard** - Team rankings
5. **Profile** - Agent profile

**Additional Screens**:
- `JobApplicantsScreen` - View applicants for a job
- `JobDetailsScreen` - Detailed job information
- `JobCallLogsScreen` - Call logs for specific job
- `MatchMakingHistoryScreen` - Complete matching history
- `MatchmakingFeedbackScreen` - Submit job brief feedback
- `ApplicantFeedbackScreen` - Feedback for individual applicants
- `MatchmakingJobsListScreen` - Filtered job lists
- `AdminApprovalScreen` - Jobs pending admin approval
- `MatchmakingLeadsScreen` - Available leads for matching
- `CallHistoryListScreen` - Comprehensive call history
- `SelectedCandidatesScreen` - Shortlisted candidates
- `ScreeningResultsScreen` - Screening test results
- `GreenlineAnalyticsScreen` - Greenline-specific analytics
- `ApplicantMapScreen` - Geographic view of applicants
- `LeadsSearchScreen` - Advanced lead search
- `NotConnectedLeadsScreen` - Unreachable leads
- `CallbackRequestsScreen` - Scheduled callbacks
- `GreenlinePendingScreen` - Pending greenline jobs

#### Regular Jobs Tab
**File**: `src/screens/matchmaking-telecalling/tabs/RegularJobsTab.tsx`

**Sections**:
1. **Admin Approval Pending**:
   - Horizontal scroll of jobs awaiting verification
   - Job cards with Standard/Premium/Super Premium badges
   - Quick actions: View Details, Call, More options

2. **Posted Jobs**:
   - Status filters: All Jobs, Open, Closed, Expired, Premium, Super Premium
   - Vertical list of active jobs
   - Detailed job cards with all information
   - Infinite scroll with pagination

**Job Card Information**:
- Job ID, Title, Location
- Vehicle type, Salary range
- License type, Experience required
- Transporter details
- Posted date
- Applicant count
- Action buttons

---

### 4. SALES MANAGER ROLE

#### Sales Manager Home Screen
**File**: `src/screens/sales-manager/SalesManagerHomeScreen.tsx`

**Dashboard Stats**:
- **Total Revenue**: ₹57,500 (+12.5%)
- **Active Loads**: Current shipments
- **Completed Deliveries**: Finished loads
- **Avg Delivery Time**: 3.2 days (-5%)

**Analytics Charts**:
1. **Sales Growth Overview**:
   - Line chart showing monthly revenue
   - Highlighted current month
   - Tooltip showing exact values
   - Year selector dropdown

2. **Top Performing Routes**:
   - Bar chart of route volumes
   - Route details: Delhi-Agra (85 loads, +12%)
   - Color-coded performance indicators

**Tabbed Section**:
- **Shippers Tab**: Recent shipper contacts
- **Truckers Tab**: Recent trucker contacts
- Each entry shows:
  - Avatar, Name, ID
  - Location, Last contact time
  - Call button, View profile button

**Recent Load Activities**:
- Load ID, Status (in-transit/in_progress)
- Pickup and delivery locations
- Pickup date, Price
- Company name (if applicable)

**Navigation Tabs** (Bottom):
1. **Home** - Dashboard
2. **Shippers** - Shipper management
3. **Shipment** - Load management
4. **Loads Map** - Geographic view
5. **Truckers** - Trucker database
6. **Profile** - Manager profile

**Additional Screens**:
- `SalesLoadsMapScreen` - Map view of loads
- `AddLeadScreen` - Add new shipper/trucker
- `TruckerBidsScreen` - View bids on loads
- `TransporterProfileScreen` - Transporter details
- `ShipperProfileScreen` - Shipper company profile
- `LoadDetailsScreen` - Detailed load information
- `SalesTeamScreen` - Team management
- `SalesTruckersScreen` - Trucker database
- `ShipmentLoadsScreen` - All shipments
- `ShippersScreen` - Shipper database
- `SalesPerformanceScreen` - Performance metrics
- `SalesProfileScreen` - Manager profile

**Call Bottom Sheet**:
- IVR Call option
- Manual Call option (opens phone dialer)
- Cancel button

---

### 5. INTERVIEW SCHEDULER ROLE

#### Interview Scheduler Home Screen
**File**: `src/screens/interview-scheduler/InterviewSchedulerHomeScreen.tsx`

**Dashboard Stats**:
- **Total Jobs**
- **Active Jobs**
- **Pending Jobs**
- **Closed Jobs**
- **Expired Jobs**

**Tab Switcher**:
- **Regular Jobs** - Standard interviews
- **Greenline Jobs** - Priority interviews

**Job Management**:
- Similar to Matchmaking role but focused on interview scheduling
- Call options: IVR, Manual, Video Call
- Interview feedback submission
- Applicant screening results

**Navigation Tabs** (Bottom):
1. **Home** - Interview dashboard
2. **Call History** - Interview call logs
3. **Analytics** - Interview metrics
4. **Leaderboard** - Scheduler rankings
5. **Profile** - Scheduler profile

**Additional Screens**:
- `InterviewSchedulerJobsListScreen` - All interview jobs
- `InterviewSchedulerJobDetailsScreen` - Job details
- `InterviewSchedulerAdminApprovalScreen` - Pending approvals
- `InterviewSchedulerFeedbackScreen` - Interview feedback
- `InterviewSchedulerApplicantFeedbackScreen` - Applicant-specific feedback
- `InterviewSchedulerApplicantsScreen` - Applicant list
- `InterviewSchedulerJobCallLogsScreen` - Call logs
- `InterviewSchedulerCallHistory` - Complete call history
- `InterviewSchedulerAnalyticsScreen` - Performance analytics

---

### 6. MARGDARSHAK ROLE

#### Margdarshak Home Screen
**File**: `src/screens/margdarshak/MargdarshakHomeScreen.tsx`

**Purpose**: Guidance and mentorship role
- Single screen navigator
- Likely used for training or support functions
- Minimal implementation in current codebase

---

## Common Features

### Incoming Call Screen
**File**: `src/screens/incoming-call/IncomingCallScreen.tsx`

**Triggered by**:
- Firebase push notifications
- Native Android/iOS call handling
- Appears as overlay over any screen

**Features**:
- Caller information display
- Accept/Reject buttons
- Integrates with Agora for voice calls
- Auto-navigates to call feedback after completion

### Call Feedback System
**Critical Feature**: Prevents new calls until feedback is submitted

**Feedback Types**:
1. **Connected** - Successful conversation
2. **Not Connected** - No answer/unreachable
3. **Callback Later** - Reschedule request
4. **Not Interested** - Lead declined
5. **Agree for Subscription** - Lead agreed to subscribe
6. **Wrong Number** - Invalid contact
7. **Language Barrier** - Communication issue

**Feedback Flow**:
```
1. Call completes (manual or IVR)
2. Navigate to CallFeedbackScreen
3. Agent selects feedback type
4. Additional notes (optional)
5. Submit feedback
6. Feedback stored locally and synced to server
7. Lead status updated
8. Agent can make next call
```

### Shared Components

#### Transporter Profile Screen
**File**: `src/screens/shared/TransporterProfile/`

**Displays**:
- Company information
- Fleet details
- Registration date
- Subscription status
- Call history
- Documents/verification status

#### Call History Screen
**File**: `src/screens/shared/CallHistory/`

**Features**:
- Chronological call list
- Filter by date range
- Call type indicators (Manual/IVR)
- Call duration
- Feedback status
- Tap to view details

### Subscriptions List Screen
**File**: `src/screens/common/SubscriptionsListScreen.tsx`

**Shows**:
- Active subscriptions
- Expired subscriptions
- Subscription plans
- Renewal options
- Payment history

---

## UI Screenshots Reference

The application includes 15 UI screenshots located in `UI-Screen_Shots/` folder:

### Screenshot Descriptions

1. **WhatsApp Image 2026-05-02 at 15.11.27.jpeg**
   - Likely: Login screen or splash screen

2. **WhatsApp Image 2026-05-02 at 15.11.28.jpeg**
   - Likely: Welcome Telecalling Home screen with lead cards

3. **WhatsApp Image 2026-05-02 at 15.11.28 (1).jpeg**
   - Likely: Lead detail or profile screen

4. **WhatsApp Image 2026-05-02 at 15.11.28 (2).jpeg**
   - Likely: Call feedback screen

5. **WhatsApp Image 2026-05-02 at 15.11.30.jpeg**
   - Likely: Matchmaking home screen with job cards

6. **WhatsApp Image 2026-05-02 at 15.11.30 (1).jpeg**
   - Likely: Job details screen

7. **WhatsApp Image 2026-05-02 at 15.11.30 (2).jpeg**
   - Likely: Applicants list screen

8. **WhatsApp Image 2026-05-02 at 15.11.31.jpeg**
   - Likely: Sales Manager dashboard

9. **WhatsApp Image 2026-05-02 at 15.11.31 (1).jpeg**
   - Likely: Analytics/charts screen

10. **WhatsApp Image 2026-05-02 at 15.11.31 (2).jpeg**
    - Likely: Load details or map view

11. **WhatsApp Image 2026-05-02 at 15.11.31 (3).jpeg**
    - Likely: Profile screen

12. **WhatsApp Image 2026-05-02 at 15.11.32.jpeg**
    - Likely: Admin dashboard

13. **WhatsApp Image 2026-05-02 at 15.11.32 (1).jpeg**
    - Likely: Team member cards

14. **WhatsApp Image 2026-05-02 at 15.11.32 (2).jpeg**
    - Likely: Call history or performance screen

15. **WhatsApp Image 2026-05-02 at 15.11.33.jpeg**
    - Likely: Settings or additional features

---

## Navigation Flow Diagram

```
App.tsx (Entry Point)
  ↓
RootNavigator
  ↓
├─ Not Authenticated
│   ├─ LoginScreen
│   ├─ ForgotPasswordScreen
│   └─ ResetPasswordScreen
│
└─ Authenticated
    ├─ IncomingCallScreen (Overlay)
    └─ MainNavigator (Role-based)
        │
        ├─ ADMIN
        │   └─ AdminTabNavigator
        │       ├─ AdminHomeScreen
        │       ├─ TruckMitrOverviewScreen
        │       └─ AdminProfileScreen
        │
        ├─ WELCOME TELECALLING
        │   └─ WelcomeTelecallingTabNavigator
        │       ├─ WelcomeHomeScreen
        │       ├─ PendingCallsScreen
        │       ├─ PerformanceScreen
        │       ├─ TrendsScreen
        │       └─ ProfileScreen
        │
        ├─ MATCHMAKING TELECALLING
        │   └─ MatchmakingTabNavigator
        │       ├─ MatchmakingHomeScreen
        │       ├─ CallHistoryTab
        │       ├─ AnalyticsScreen
        │       ├─ LeaderboardScreen
        │       └─ ProfileTab
        │
        ├─ SALES MANAGER
        │   └─ SalesManagerTabNavigator
        │       ├─ SalesHomeScreen
        │       ├─ ShippersScreen
        │       ├─ ShipmentScreen
        │       ├─ LoadsMapScreen
        │       ├─ TruckersScreen
        │       └─ ProfileScreen
        │
        ├─ INTERVIEW SCHEDULER
        │   └─ InterviewSchedulerTabNavigator
        │       ├─ InterviewSchedulerHomeScreen
        │       ├─ CallHistoryTab
        │       ├─ AnalyticsScreen
        │       ├─ LeaderboardScreen
        │       └─ ProfileTab
        │
        └─ MARGDARSHAK
            └─ MargdarshakHomeScreen
```

---

## Key Technical Features

### State Management
- **Redux Toolkit** for global state
- Slices: auth, leads, calls, performance, dashboard, feedback
- Async thunks for API calls
- Persistent storage with AsyncStorage

### API Integration
- **Base URL**: Configured in `src/services/api/config.ts`
- **Endpoints**:
  - Authentication: `/login`, `/forgot-password`, `/reset-password`
  - Leads: `/leads`, `/pending-calls`, `/social-leads`
  - Calls: `/initiate-call`, `/call-history`, `/call-feedback`
  - Jobs: `/jobs`, `/job-applicants`, `/job-details`
  - Dashboard: `/dashboard-stats`, `/performance-metrics`
- **IVR Configuration**: DID numbers per role for automated calling

### Push Notifications
- **Firebase Cloud Messaging** integration
- Notification handlers in `src/utils/notification.ts`
- Foreground and background notification handling
- Deep linking to specific screens
- Call notifications trigger IncomingCallScreen

### Calling Features
- **Manual Calls**: Direct phone dialer integration
- **IVR Calls**: Automated system with bridge numbers
- **Video Calls**: Agora SDK integration (placeholder in some roles)
- **Call Logging**: Every call tracked with timestamps
- **Feedback Requirement**: Mandatory feedback before next call

### Security Features
- **Token-based authentication**: JWT tokens
- **Secure storage**: Encrypted AsyncStorage
- **Permission handling**: Camera, microphone, notifications
- **API token refresh**: Automatic token renewal

---

## Development Guidelines

### Adding a New Screen
1. Create screen file in appropriate role folder
2. Add to role navigator
3. Define navigation types
4. Implement screen with SafeAreaView
5. Add to navigation flow

### Adding a New Role
1. Define role constant in `src/constants/roles.ts`
2. Create role navigator in `src/navigation/roles/`
3. Create tab navigator if needed
4. Add role case in `MainNavigator.tsx`
5. Create role-specific screens
6. Update API endpoints

### Testing Checklist
- [ ] Login with different roles
- [ ] Navigation between screens
- [ ] Call functionality (Manual & IVR)
- [ ] Feedback submission
- [ ] Push notifications
- [ ] Offline handling
- [ ] Permission requests
- [ ] Deep linking
- [ ] State persistence

---

## Conclusion

TMConnect is a comprehensive telecalling and sales management application with role-based access control, real-time calling capabilities, and detailed analytics. The application follows React Native best practices with proper state management, navigation patterns, and API integration.

Each role has a tailored experience optimized for their specific workflow, whether it's onboarding new drivers, matching jobs with candidates, managing sales loads, or scheduling interviews. The mandatory feedback system ensures data quality and prevents call spam, while the IVR integration provides professional automated calling capabilities.

---

**Document Version**: 1.0  
**Last Updated**: May 2, 2026  
**Application Version**: 0.0.1
