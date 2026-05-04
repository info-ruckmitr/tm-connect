# TMConnect - Developer Quick Reference Guide

## Project Structure

```
TMConnect/
├── android/                    # Android native code
├── ios/                        # iOS native code
├── src/
│   ├── components/            # Reusable UI components
│   ├── constants/             # App constants (roles, colors, etc.)
│   ├── context/               # React context providers
│   ├── hooks/                 # Custom React hooks
│   ├── navigation/            # Navigation configuration
│   │   ├── roles/            # Role-specific navigators
│   │   ├── MainNavigator.tsx
│   │   └── RootNavigator.tsx
│   ├── screens/               # All app screens
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── common/
│   │   ├── incoming-call/
│   │   ├── interview-scheduler/
│   │   ├── margdarshak/
│   │   ├── matchmaking-telecalling/
│   │   ├── sales-agent/
│   │   ├── sales-manager/
│   │   ├── shared/
│   │   └── welcome-telecalling/
│   ├── services/              # API services
│   │   └── api/
│   ├── store/                 # Redux store
│   │   ├── actions/
│   │   ├── slices/
│   │   └── index.ts
│   ├── theme/                 # Theme configuration
│   ├── types/                 # TypeScript types
│   └── utils/                 # Utility functions
├── App.tsx                    # App entry point
└── package.json
```

---

## Key Files & Their Purpose

### Entry Point
- **App.tsx**: Main app component, sets up Redux, SafeArea, and Navigation

### Navigation
- **RootNavigator.tsx**: Handles auth state, shows Login or MainNavigator
- **MainNavigator.tsx**: Routes to role-specific navigator based on user.emp_for
- **roles/*.tsx**: Individual navigators for each role

### State Management
- **store/index.ts**: Redux store configuration
- **store/slices/**: Redux slices (auth, leads, calls, performance, dashboard, feedback)
- **store/actions/**: Async thunks for API calls

### API Services
- **services/api/client.ts**: Axios client configuration
- **services/api/config.ts**: API endpoints and IVR configuration
- **services/api/index.ts**: API service exports

### Utilities
- **utils/feedbackHelper.ts**: Pending feedback management
- **utils/imageHelper.ts**: Image URL generation
- **utils/leadHelper.ts**: Lead data formatting
- **utils/notification.ts**: Push notification handling

---

## User Roles & Navigation

| Role | emp_for Value | Navigator | Main Screen |
|------|---------------|-----------|-------------|
| Admin | `admin` | AdminNavigator | AdminHomeScreen |
| Welcome Telecalling | `welcome-call` | WelcomeTelecallingNavigator | WelcomeHomeScreen |
| Matchmaking | `match-making` | MatchmakingTelecallingNavigator | MatchmakingHomeScreen |
| Sales Manager | `sales-manager` | SalesManagerNavigator | SalesManagerHomeScreen |
| Interview Scheduler | `interview-scheduler` | InterviewSchedulerNavigator | InterviewSchedulerHomeScreen |
| Margdarshak | `margdarshak` | MargdarshakNavigator | MargdarshakHomeScreen |

---

## Common Development Tasks

### Adding a New Screen

1. **Create screen file**:
```typescript
// src/screens/[role]/NewScreen.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const NewScreen = ({ navigation, route }: any) => {
  return (
    <SafeAreaView style={styles.container}>
      <Text>New Screen</Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});

export default NewScreen;
```

2. **Add to navigator**:
```typescript
// src/navigation/roles/[Role]Navigator.tsx
import NewScreen from '../../screens/[role]/NewScreen';

<Stack.Screen name="NewScreen" component={NewScreen} />
```

3. **Navigate to screen**:
```typescript
navigation.navigate('NewScreen', { param1: 'value' });
```

### Making API Calls

1. **Define API endpoint**:
```typescript
// src/services/api/endpoints.ts
export const END_POINTS = {
  NEW_ENDPOINT: '/api/new-endpoint',
};
```

2. **Create API service**:
```typescript
// src/services/api/index.ts
export const api = {
  newService: {
    getData: async (params: any) => {
      return apiClient.get(END_POINTS.NEW_ENDPOINT, { params });
    },
  },
};
```

3. **Use in component**:
```typescript
import { api } from '../../services/api';

const fetchData = async () => {
  try {
    const response = await api.newService.getData({ id: 123 });
    if (response.success) {
      console.log(response.data);
    }
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### Adding Redux State

1. **Create slice**:
```typescript
// src/store/slices/newSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface NewState {
  data: any[];
  loading: boolean;
}

const initialState: NewState = {
  data: [],
  loading: false,
};

const newSlice = createSlice({
  name: 'new',
  initialState,
  reducers: {
    setData: (state, action: PayloadAction<any[]>) => {
      state.data = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { setData, setLoading } = newSlice.actions;
export default newSlice.reducer;
```

2. **Add to store**:
```typescript
// src/store/index.ts
import newReducer from './slices/newSlice';

export const store = configureStore({
  reducer: {
    // ... existing reducers
    new: newReducer,
  },
});
```

3. **Use in component**:
```typescript
import { useAppSelector, useAppDispatch } from '../../store';
import { setData } from '../../store/slices/newSlice';

const MyComponent = () => {
  const dispatch = useAppDispatch();
  const { data, loading } = useAppSelector(state => state.new);
  
  const updateData = (newData: any[]) => {
    dispatch(setData(newData));
  };
};
```

### Implementing Call Functionality

```typescript
import { api, IVR_CONFIG } from '../../services/api';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { Linking, Alert } from 'react-native';

const handleCall = async (item: any, type: 'manual' | 'ivr') => {
  const didNumber = IVR_CONFIG.getDidNumber(user?.emp_for);
  const phoneNumber = item.mobile;

  try {
    const reqBody = {
      user_id: String(item.id),
      user_name: item.name,
      user_mobile: phoneNumber,
      user_tm_id: item.unique_id,
      assigned_to: String(user?.id),
      assigned_name: user?.name,
      assigned_number: user?.mobile,
      did_number: didNumber,
      process: 'Driver Onboarding',
      call_type: type,
    };

    const response = await api.leads.initiateIvrCall(reqBody);

    if (response.success) {
      const callLogId = response.data?.call_log_id;
      const phoneToCall = type === 'ivr' ? response.data?.phone : phoneNumber;

      await savePendingFeedback({
        leadData: item,
        callType: type,
        timestamp: Date.now(),
        callLogId: String(callLogId),
      });

      Linking.openURL(`tel:${phoneToCall}`);

      navigation.navigate('CallFeedback', {
        leadData: item,
        callType: type,
        callLogId: String(callLogId),
      });
    }
  } catch (error) {
    Alert.alert('Error', 'Failed to initiate call');
  }
};
```

---

## Common Patterns

### Loading States

```typescript
const [loading, setLoading] = useState(true);
const [data, setData] = useState([]);

useEffect(() => {
  fetchData();
}, []);

const fetchData = async () => {
  setLoading(true);
  try {
    const response = await api.getData();
    setData(response.data);
  } finally {
    setLoading(false);
  }
};

if (loading) {
  return (
    <View style={styles.centerContainer}>
      <ActivityIndicator size="large" color={Colors.primary} />
    </View>
  );
}
```

### Pull to Refresh

```typescript
const [refreshing, setRefreshing] = useState(false);

const onRefresh = async () => {
  setRefreshing(true);
  await fetchData();
  setRefreshing(false);
};

<FlatList
  data={data}
  renderItem={renderItem}
  refreshing={refreshing}
  onRefresh={onRefresh}
/>
```

### Infinite Scroll

```typescript
const [loadingMore, setLoadingMore] = useState(false);
const [hasMore, setHasMore] = useState(true);
const [cursor, setCursor] = useState<number | undefined>(undefined);

const loadMore = async () => {
  if (loadingMore || !hasMore) return;
  
  setLoadingMore(true);
  try {
    const response = await api.getData({ cursor });
    setData(prev => [...prev, ...response.data]);
    setCursor(response.pagination.next_cursor);
    setHasMore(response.pagination.has_more);
  } finally {
    setLoadingMore(false);
  }
};

<FlatList
  data={data}
  renderItem={renderItem}
  onEndReached={loadMore}
  onEndReachedThreshold={0.3}
  ListFooterComponent={
    loadingMore ? <ActivityIndicator /> : null
  }
/>
```

### Search with Debounce

```typescript
const [searchQuery, setSearchQuery] = useState('');
const [filteredData, setFilteredData] = useState([]);

useEffect(() => {
  const timer = setTimeout(() => {
    if (searchQuery) {
      const filtered = data.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredData(filtered);
    } else {
      setFilteredData(data);
    }
  }, 300);

  return () => clearTimeout(timer);
}, [searchQuery, data]);
```

### Modal/Bottom Sheet

```typescript
const [modalVisible, setModalVisible] = useState(false);

<Modal
  visible={modalVisible}
  transparent={true}
  animationType="slide"
  onRequestClose={() => setModalVisible(false)}
>
  <TouchableOpacity
    style={styles.modalOverlay}
    activeOpacity={1}
    onPress={() => setModalVisible(false)}
  >
    <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
      <View style={styles.handleBar} />
      <Text>Modal Content</Text>
      <TouchableOpacity onPress={() => setModalVisible(false)}>
        <Text>Close</Text>
      </TouchableOpacity>
    </View>
  </TouchableOpacity>
</Modal>
```

---

## Styling Guidelines

### Colors (from theme/colors.ts)

```typescript
export const Colors = {
  primary: '#3B82F6',      // Blue
  secondary: '#10B981',    // Green
  warning: '#F59E0B',      // Orange
  error: '#EF4444',        // Red
  text: '#0F172A',         // Dark
  textSecondary: '#64748B', // Gray
  background: '#F8FAFC',   // Light Gray
  white: '#FFFFFF',
  border: '#E2E8F0',
};
```

### Common Styles

```typescript
const commonStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  button: {
    backgroundColor: '#3B82F6',
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
```

---

## Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage
```

### Writing Tests

```typescript
// __tests__/MyComponent.test.tsx
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import MyComponent from '../src/components/MyComponent';

describe('MyComponent', () => {
  it('renders correctly', () => {
    const { getByText } = render(<MyComponent />);
    expect(getByText('Hello')).toBeTruthy();
  });

  it('handles button press', () => {
    const onPress = jest.fn();
    const { getByText } = render(<MyComponent onPress={onPress} />);
    fireEvent.press(getByText('Press Me'));
    expect(onPress).toHaveBeenCalled();
  });
});
```

---

## Building & Running

### Development

```bash
# Install dependencies
npm install

# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run linter
npm run lint
```

### Production Build

```bash
# Android
cd android
./gradlew assembleRelease

# iOS
cd ios
xcodebuild -workspace testing.xcworkspace -scheme testing -configuration Release
```

---

## Debugging

### React Native Debugger

1. Install React Native Debugger
2. Start app in debug mode
3. Open debugger: `Cmd+D` (iOS) or `Cmd+M` (Android)
4. Select "Debug"

### Console Logging

```typescript
console.log('Debug:', data);
console.warn('Warning:', error);
console.error('Error:', error);
```

### Redux DevTools

```typescript
// Already configured in store/index.ts
// Use Redux DevTools Extension in browser
```

---

## Common Issues & Solutions

### Issue: White Screen on Launch
**Solution**: Check if all dependencies are installed and linked properly
```bash
npm install
cd ios && pod install
```

### Issue: Metro Bundler Cache
**Solution**: Clear cache and restart
```bash
npm start -- --reset-cache
```

### Issue: Android Build Fails
**Solution**: Clean and rebuild
```bash
cd android
./gradlew clean
./gradlew assembleDebug
```

### Issue: iOS Build Fails
**Solution**: Clean build folder
```bash
cd ios
rm -rf build
pod install
```

### Issue: Navigation Not Working
**Solution**: Ensure screen is registered in navigator
```typescript
<Stack.Screen name="ScreenName" component={ScreenComponent} />
```

### Issue: API Calls Failing
**Solution**: Check API base URL and token
```typescript
// src/services/api/config.ts
export const API_BASE_URL = 'https://your-api.com';
```

---

## Performance Optimization

### Memoization

```typescript
import React, { useMemo, useCallback } from 'react';

const MyComponent = ({ data }) => {
  const processedData = useMemo(() => {
    return data.map(item => ({ ...item, processed: true }));
  }, [data]);

  const handlePress = useCallback(() => {
    console.log('Pressed');
  }, []);

  return <View>{/* ... */}</View>;
};
```

### FlatList Optimization

```typescript
<FlatList
  data={data}
  renderItem={renderItem}
  keyExtractor={item => item.id}
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
  updateCellsBatchingPeriod={50}
  initialNumToRender={10}
  windowSize={10}
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
/>
```

### Image Optimization

```typescript
<Image
  source={{ uri: imageUrl }}
  style={styles.image}
  resizeMode="cover"
  defaultSource={require('./placeholder.png')}
/>
```

---

## Security Best Practices

### Secure Storage

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

// Store sensitive data
await AsyncStorage.setItem('@secure_key', encryptedValue);

// Retrieve sensitive data
const value = await AsyncStorage.getItem('@secure_key');
```

### API Token Management

```typescript
// Store token after login
await AsyncStorage.setItem('@auth_token', token);

// Add token to API requests
apiClient.setAuthToken(token);

// Clear token on logout
await AsyncStorage.removeItem('@auth_token');
```

### Input Validation

```typescript
const validateMobile = (mobile: string) => {
  const regex = /^[0-9]{10}$/;
  return regex.test(mobile);
};

const validateEmail = (email: string) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};
```

---

## Useful Commands

```bash
# Check React Native version
npx react-native --version

# Upgrade React Native
npx react-native upgrade

# Link native dependencies
npx react-native link

# Generate release APK
cd android && ./gradlew assembleRelease

# Install specific package version
npm install package-name@version

# Remove node_modules and reinstall
rm -rf node_modules && npm install

# Check for outdated packages
npm outdated

# Update all packages
npm update
```

---

## Resources

### Documentation
- React Native: https://reactnative.dev/
- React Navigation: https://reactnavigation.org/
- Redux Toolkit: https://redux-toolkit.js.org/
- TypeScript: https://www.typescriptlang.org/

### Tools
- React Native Debugger
- Flipper
- Reactotron
- Redux DevTools

### Community
- React Native Community: https://github.com/react-native-community
- Stack Overflow: https://stackoverflow.com/questions/tagged/react-native

---

**Document Version**: 1.0  
**Last Updated**: May 2, 2026  
**For**: TMConnect Application Development Team
