# TMCRM Project Structure

This project follows a role-based architecture to handle multiple user roles with different screens and navigation.

## Directory Overview

- **`assets/`**: Images, fonts, and other static files.
- **`components/`**: Reusable UI components (buttons, inputs, cards).
- **`constants/`**: App-wide constants including role definitions and API endpoints.
- **`context/`**: React Context for global state (Authentication, Role management).
- **`hooks/`**: Custom React hooks for shared logic.
- **`navigation/`**:
  - `RootNavigator.ts`: Handles Auth vs App flow.
  - `MainNavigator.ts`: Redirects users to their specific role navigator.
  - `roles/`: Contains dedicated navigators for each role.
- **`screens/`**:
  - `auth/`: Login, registration, and password recovery screens.
  - `shared/`: Screens accessible by multiple roles (Profile, Settings).
  - Role-specific folders: Screens exclusive to each role (e.g., `sales-agent/`).
- **`services/`**: API handlers and external service integrations.
- **`theme/`**: Global styles, colors, and typography.
- **`utils/`**: Helper functions and formatters.

## Handling Roles

Roles are defined in `src/constants/roles.ts`. The `AuthContext` stores the user object which includes their role. The `MainNavigator` uses this role to decide which sub-navigator to mount.

### Adding a New Screen for a Role
1. Create the screen in `src/screens/[role-name]/NewScreen.tsx`.
2. Register the screen in `src/navigation/roles/[Role]Navigator.tsx`.
