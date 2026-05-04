import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    PermissionsAndroid,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import messaging from '@react-native-firebase/messaging';
import { useAppDispatch, useAppSelector } from '../../store';
import { login } from '../../store/actions/authActions';
import { clearError } from '../../store/slices/authSlice';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';

const LoginScreen = ({ navigation }: any) => {
    const { scale } = useResponsiveScale();
    const dispatch = useAppDispatch();
    const { loading, error } = useAppSelector(state => state.auth);

    const [mobile, setMobile] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async () => {
        // Clear previous errors
        dispatch(clearError());

        // Validate inputs
        if (!mobile.trim()) {
            Alert.alert('Error', 'Please enter your mobile number');
            return;
        }

        if (!password.trim()) {
            Alert.alert('Error', 'Please enter your password');
            return;
        }

        // Request push notification permission on Android
        if (Platform.OS === 'android' && Platform.Version >= 33) {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                );

                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                    Alert.alert(
                        'Notification Permission',
                        'Push notifications are disabled. You may miss important updates.',
                        [{ text: 'OK' }]
                    );
                }
            } catch (err) {
                console.warn('Error requesting notification permission:', err);
            }
        }

        // Generate FCM token
        let fcmToken: string | undefined;
        try {
            fcmToken = await messaging().getToken();
            console.log('FCM Token:', fcmToken);
        } catch (err) {
            console.warn('Error getting FCM token:', err);
        }

        // Attempt login with FCM token
        const result = await dispatch(login({ mobile, password, fcm_token: fcmToken }));

        if (result.success) {
            // RootNavigator will automatically navigate to the correct dashboard
            // based on isAuthenticated state and user.emp_for
            console.log('Login successful');
        } else {
            // Show error alert
            Alert.alert('Login Failed', result.error || 'An error occurred');
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <View style={styles.content}>
                    {/* Logo/Header */}
                    <View style={styles.header}>
                        <View style={styles.logoContainer}>
                            <FontAwesome6 name="truck" size={48} color={Colors.primary} iconStyle="solid" />
                        </View>
                        <Text style={styles.title}>TruckMitr</Text>
                        <Text style={styles.subtitle}>Telecaller Login</Text>
                    </View>

                    {/* Login Form */}
                    <View style={styles.form}>
                        {/* Mobile Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Mobile Number</Text>
                            <View style={styles.inputWrapper}>
                                <FontAwesome6 name="phone" size={18} color="#64748B" iconStyle="solid" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter mobile number"
                                    placeholderTextColor="#94A3B8"
                                    value={mobile}
                                    onChangeText={setMobile}
                                    keyboardType="phone-pad"
                                    maxLength={10}
                                    editable={!loading}
                                />
                            </View>
                        </View>

                        {/* Password Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Password</Text>
                            <View style={styles.inputWrapper}>
                                <FontAwesome6 name="lock" size={18} color="#64748B" iconStyle="solid" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter password"
                                    placeholderTextColor="#94A3B8"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    editable={!loading}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowPassword(!showPassword)}
                                    style={styles.eyeIcon}
                                >
                                    <FontAwesome6
                                        name={showPassword ? 'eye' : 'eye-slash'}
                                        size={18}
                                        color="#64748B"
                                        iconStyle="solid"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Error Message */}
                        {error && (
                            <View style={styles.errorContainer}>
                                <FontAwesome6 name="circle-exclamation" size={16} color="#EF4444" iconStyle="solid" />
                                <Text style={styles.errorText}>{error}</Text>
                            </View>
                        )}

                        {/* Login Button */}
                        <TouchableOpacity
                            style={[styles.loginButton, loading && styles.loginButtonDisabled]}
                            onPress={handleLogin}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <>
                                    <Text style={styles.loginButtonText}>Login</Text>
                                    <FontAwesome6 name="arrow-right" size={18} color="#FFFFFF" iconStyle="solid" />
                                </>
                            )}
                        </TouchableOpacity>

                        {/* Forgot Password */}
                        <TouchableOpacity 
                            style={styles.forgotPassword}
                            onPress={() => navigation.navigate('ForgotPassword')}
                        >
                            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    keyboardView: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: 48,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#64748B',
        fontWeight: '600',
    },
    form: {
        width: '100%',
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 8,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#0F172A',
        marginLeft: 12,
    },
    eyeIcon: {
        padding: 8,
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEE2E2',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        marginBottom: 20,
    },
    errorText: {
        fontSize: 14,
        color: '#EF4444',
        fontWeight: '600',
        marginLeft: 8,
        flex: 1,
    },
    loginButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        height: 56,
        borderRadius: 28,
        marginTop: 8,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    loginButtonDisabled: {
        opacity: 0.6,
    },
    loginButtonText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFFFFF',
        marginRight: 8,
    },
    forgotPassword: {
        alignItems: 'center',
        marginTop: 20,
    },
    forgotPasswordText: {
        fontSize: 14,
        color: Colors.primary,
        fontWeight: '600',
    },
    testCredentials: {
        marginTop: 40,
        padding: 16,
        backgroundColor: '#FEF3C7',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FDE047',
    },
    testTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#92400E',
        marginBottom: 8,
    },
    testText: {
        fontSize: 12,
        color: '#92400E',
        fontWeight: '500',
        marginBottom: 4,
    },
});

export default LoginScreen;

