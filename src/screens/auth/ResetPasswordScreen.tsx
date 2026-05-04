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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { apiClient } from '../../services/api/client';

const ResetPasswordScreen = ({ navigation, route }: any) => {
    const { mobile: initialMobile, token: initialToken } = route.params || {};
    
    const [mobile, setMobile] = useState(initialMobile || '');
    const [token, setToken] = useState(initialToken || '');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleResetPassword = async () => {
        setError('');

        if (!mobile.trim()) {
            Alert.alert('Error', 'Please enter your mobile number');
            return;
        }

        if (!token.trim()) {
            Alert.alert('Error', 'Please enter your verification token');
            return;
        }

        if (!password.trim()) {
            Alert.alert('Error', 'Please enter your new password');
            return;
        }

        if (!confirmPassword.trim()) {
            Alert.alert('Error', 'Please confirm your password');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        if (password.length < 8) {
            Alert.alert('Error', 'Password must be at least 8 characters long');
            return;
        }

        setLoading(true);
        try {
            const response = await apiClient.post('/reset-password', {
                mobile,
                token,
                password,
            });

            if (response.success && response.data) {
                Alert.alert('Success', response.data.message || 'Password reset successfully');
                // Navigate back to login
                navigation.navigate('Auth');
            } else {
                setError(response.error || 'Failed to reset password. Please try again.');
            }
        } catch (err: any) {
            setError(err.message || 'Failed to reset password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                {/* Header with Back Button and Title */}
                <View style={styles.headerTop}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => navigation.goBack()}
                    >
                        <FontAwesome6 name="arrow-left" size={24} color="#0F172A" iconStyle="solid" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Reset Password</Text>
                    <View style={{ width: 48 }} />
                </View>

                <View style={styles.content}>
                    {/* Subtitle */}
                    <Text style={styles.subtitle}>
                        Enter your details to reset your password
                    </Text>

                    {/* Form */}
                    <View style={styles.form}>
                        {/* Mobile Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Mobile Number*</Text>
                            <View style={styles.inputWrapper}>
                                <FontAwesome6 name="phone" size={18} color="#64748B" iconStyle="solid" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter mobile number"
                                    placeholderTextColor="#94A3B8"
                                    value={mobile}
                                    onChangeText={setMobile}
                                    keyboardType="phone-pad"
                                    editable={!loading}
                                    maxLength={10}
                                />
                            </View>
                        </View>

                        {/* Token Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Verification Token*</Text>
                            <View style={styles.inputWrapper}>
                                <FontAwesome6 name="ticket" size={18} color="#64748B" iconStyle="solid" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter verification token"
                                    placeholderTextColor="#94A3B8"
                                    value={token}
                                    onChangeText={setToken}
                                    editable={!loading}
                                />
                            </View>
                        </View>

                        {/* New Password Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>New Password*</Text>
                            <View style={styles.inputWrapper}>
                                <FontAwesome6 name="lock" size={18} color="#64748B" iconStyle="solid" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter new password"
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

                        {/* Confirm Password Input */}
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Confirm Password*</Text>
                            <View style={styles.inputWrapper}>
                                <FontAwesome6 name="lock" size={18} color="#64748B" iconStyle="solid" />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Confirm password"
                                    placeholderTextColor="#94A3B8"
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showConfirmPassword}
                                    editable={!loading}
                                />
                                <TouchableOpacity
                                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                    style={styles.eyeIcon}
                                >
                                    <FontAwesome6
                                        name={showConfirmPassword ? 'eye' : 'eye-slash'}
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

                        {/* Reset Password Button */}
                        <TouchableOpacity
                            style={[styles.resetButton, loading && styles.resetButtonDisabled]}
                            onPress={handleResetPassword}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <>
                                    <FontAwesome6 name="check" size={18} color="#FFFFFF" iconStyle="solid" />
                                    <Text style={styles.resetButtonText}>Reset Password</Text>
                                </>
                            )}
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
        backgroundColor: '#FFFFFF',
    },
    keyboardView: {
        flex: 1,
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
    },
    backButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0F172A',
        flex: 1,
        textAlign: 'center',
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 16,
    },
    subtitle: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
        textAlign: 'left',
        marginBottom: 32,
        lineHeight: 20,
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
        backgroundColor: '#F8FAFC',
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
        marginBottom: 16,
    },
    errorText: {
        fontSize: 14,
        color: '#EF4444',
        fontWeight: '600',
        marginLeft: 8,
        flex: 1,
    },
    resetButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        height: 56,
        borderRadius: 28,
        marginTop: 24,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    resetButtonDisabled: {
        opacity: 0.6,
    },
    resetButtonText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFFFFF',
        marginLeft: 8,
    },
});

export default ResetPasswordScreen;
