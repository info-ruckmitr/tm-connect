/**
 * Redux Store Configuration
 * Combines all slices and configures the store
 */

import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';

// Import reducers
import authReducer from './slices/authSlice';
import leadsReducer from './slices/leadsSlice';
import callsReducer from './slices/callsSlice';
import performanceReducer from './slices/performanceSlice';
import dashboardReducer from './slices/dashboardSlice';
import feedbackReducer from './slices/feedbackSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        leads: leadsReducer,
        calls: callsReducer,
        performance: performanceReducer,
        dashboard: dashboardReducer,
        feedback: feedbackReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                // Ignore these action types
                ignoredActions: ['your/action/type'],
                // Ignore these field paths in all actions
                ignoredActionPaths: ['meta.arg', 'payload.timestamp'],
                // Ignore these paths in the state
                ignoredPaths: ['items.dates'],
            },
        }),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Export typed hooks for usage in components
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
