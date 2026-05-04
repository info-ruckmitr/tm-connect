import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';

/**
 * Request notification permission (iOS)
 */
export const requestNotificationPermission = async () => {
    try {
        const authStatus = await messaging().requestPermission();
        const enabled =
            authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
            authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (enabled) {
            console.log('✅ Notification permission granted:', authStatus);
        } else {
            console.log('❌ Notification permission denied');
        }

        return enabled;
    } catch (error) {
        console.error('❌ Error requesting notification permission:', error);
        return false;
    }
};

/**
 * Get FCM Token
 */
export const getFCMToken = async (): Promise<string | null> => {
    try {
        const token = await messaging().getToken();
        console.log('🔑 FCM Token:', token);
        return token;
    } catch (error) {
        console.error('❌ Error getting FCM token:', error);
        return null;
    }
};

/**
 * Display notification using Notifee
 */
const displayNotification = async (title: string, body: string, data?: any) => {
    try {
        // Request permission for iOS
        if (Platform.OS === 'ios') {
            await notifee.requestPermission();
        }

        // Create a channel (required for Android)
        const channelId = await notifee.createChannel({
            id: 'default',
            name: 'Default Notifications',
            importance: AndroidImportance.HIGH,
            sound: 'default',
            vibration: true,
        });

        // Display notification
        await notifee.displayNotification({
            title,
            body,
            data,
            android: {
                channelId,
                importance: AndroidImportance.HIGH,
                pressAction: {
                    id: 'default',
                },
                sound: 'default',
                vibrationPattern: [300, 500],
                smallIcon: 'ic_launcher',
            },
            ios: {
                sound: 'default',
                foregroundPresentationOptions: {
                    alert: true,
                    badge: true,
                    sound: true,
                },
            },
        });

        console.log('✅ Notification displayed successfully');
    } catch (error) {
        console.error('❌ Error displaying notification:', error);
    }
};

/**
 * Handle foreground notifications
 */
export const setupForegroundNotificationHandler = () => {
    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
        console.log('📱 ========== FOREGROUND NOTIFICATION ==========');
        // If it's a video call, let the native side handle it exclusively
        if (remoteMessage.data?.type === 'VIDEO_CALL') {
            console.log('Video call detected in foreground, letting native handle it...');
            return; // DO NOT show JS notification
        }
        console.log('📱 Full Message:', JSON.stringify(remoteMessage, null, 2));
        console.log('📱 Title:', remoteMessage.notification?.title);
        console.log('📱 Body:', remoteMessage.notification?.body);
        console.log('📱 Data:', JSON.stringify(remoteMessage.data, null, 2));
        console.log('📱 ===============================================');

        const { notification, data } = remoteMessage;

        // Display notification in foreground
        if (notification) {
            await displayNotification(
                notification.title || 'New Notification',
                notification.body || '',
                data
            );
        }
    });

    return unsubscribe;
};

/**
 * Handle background notifications
 */
export const setupBackgroundNotificationHandler = () => {
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
        console.log('🔵 ========== BACKGROUND NOTIFICATION ==========');
        console.log('🔵 Full Message:', JSON.stringify(remoteMessage, null, 2));
        console.log('🔵 Title:', remoteMessage.notification?.title);
        console.log('🔵 Body:', remoteMessage.notification?.body);
        console.log('🔵 Data:', JSON.stringify(remoteMessage.data, null, 2));
        console.log('🔵 ================================================');

        const { notification, data } = remoteMessage;

        // Display notification in background
        if (notification) {
            await displayNotification(
                notification.title || 'New Notification',
                notification.body || '',
                data
            );
        }
    });
};

/**
 * Handle notification opened from quit/background state
 */
export const setupNotificationOpenedHandler = () => {
    // Handle notification opened from KILL/QUIT state
    messaging()
        .getInitialNotification()
        .then((remoteMessage) => {
            if (remoteMessage) {
                console.log('💀 ========== KILL STATE NOTIFICATION (App Opened) ==========');
                console.log('💀 Full Message:', JSON.stringify(remoteMessage, null, 2));
                console.log('💀 Title:', remoteMessage.notification?.title);
                console.log('💀 Body:', remoteMessage.notification?.body);
                console.log('💀 Data:', JSON.stringify(remoteMessage.data, null, 2));
                console.log('💀 =============================================================');

                handleNotificationAction(remoteMessage.data);
            }
        });

    // Handle notification opened from BACKGROUND state
    messaging().onNotificationOpenedApp((remoteMessage) => {
        console.log('🟡 ========== BACKGROUND STATE NOTIFICATION (Tapped) ==========');
        console.log('🟡 Full Message:', JSON.stringify(remoteMessage, null, 2));
        console.log('🟡 Title:', remoteMessage.notification?.title);
        console.log('🟡 Body:', remoteMessage.notification?.body);
        console.log('🟡 Data:', JSON.stringify(remoteMessage.data, null, 2));
        console.log('🟡 ===============================================================');

        handleNotificationAction(remoteMessage.data);
    });

    // Handle Notifee notification press events (foreground)
    notifee.onForegroundEvent(({ type, detail }) => {
        if (type === EventType.PRESS) {
            console.log('🎯 Notifee notification pressed (foreground):', detail.notification);
            handleNotificationAction(detail.notification?.data);
        }
    });

    // Handle Notifee notification press events (background)
    notifee.onBackgroundEvent(async ({ type, detail }) => {
        if (type === EventType.PRESS) {
            console.log('🎯 Notifee notification pressed (background):', detail.notification);
            handleNotificationAction(detail.notification?.data);
        }
    });
};

/**
 * Handle notification action/navigation
 */
const handleNotificationAction = (data: any) => {
    if (!data) {
        console.log('⚠️ No data in notification');
        return;
    }

    console.log('🎯 Handling notification action with data:', JSON.stringify(data, null, 2));

    // Add your custom navigation logic here based on notification data
    // Example:
    // if (data.type === 'call') {
    //     navigate to call screen
    // } else if (data.type === 'lead') {
    //     navigate to lead details
    // }
};

/**
 * Initialize all notification handlers
 */
export const initializeNotifications = async () => {
    try {
        console.log('🚀 ========== INITIALIZING NOTIFICATIONS ==========');

        // Request permission (iOS)
        if (Platform.OS === 'ios') {
            await requestNotificationPermission();
        }

        // Setup handlers
        setupBackgroundNotificationHandler();
        const unsubscribeForeground = setupForegroundNotificationHandler();
        setupNotificationOpenedHandler();

        // Get FCM token
        const token = await getFCMToken();

        console.log('✅ Notifications initialized successfully');
        console.log('🔑 Your FCM Token:', token);
        console.log('🚀 ==================================================');

        return unsubscribeForeground;
    } catch (error) {
        console.error('❌ Error initializing notifications:', error);
        return () => { };
    }
};
