import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    BackHandler,
    ActivityIndicator,
    Modal,
    Linking,
    Platform,
} from 'react-native';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../theme/colors';
import DeviceInfo from 'react-native-device-info';

interface ForceUpdatePopupProps {
    visible?: boolean;
    onClose?: () => void;
}

const ForceUpdatePopup = ({ visible = true, onClose }: ForceUpdatePopupProps) => {
    const [latestVersion, setLatestVersion] = useState('');
    const [currentVersion, setCurrentVersion] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPopup, setShowPopup] = useState(false);

    // Prevent back button when popup is visible
    useEffect(() => {
        if (showPopup) {
            const backHandler = BackHandler.addEventListener('hardwareBackPress', () => true);
            return () => backHandler.remove();
        }
    }, [showPopup]);

    // Check version on mount
    useEffect(() => {
        if (visible) {
            checkVersion();
        }
    }, [visible]);

    const checkVersion = async () => {
        try {
            // Get current app version
            const current = DeviceInfo.getVersion();
            setCurrentVersion(current);

            // Fetch latest version from Play Store
            const latest = await getLatestVersionFromPlayStore();
            setLatestVersion(latest);

            // Compare versions
            if (compareVersions(current, latest) < 0) {
                setShowPopup(true);
            }
        } catch (error) {
            console.error('Error checking version:', error);
        }
    };

    const getLatestVersionFromPlayStore = async (): Promise<string> => {
        try {
            // Use Google Play API to get version
            const response = await fetch(
                'https://play.google.com/store/apps/details?id=com.tmconnect',
                {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                    }
                }
            );
            
            if (!response.ok) {
                throw new Error('Failed to fetch from Play Store');
            }

            const html = await response.text();

            // Try multiple patterns to extract version
            let version = null;

            // Pattern 1: Look for "Current Version" followed by version number
            const pattern1 = /Current Version<\/span><span[^>]*>([0-9.]+)<\/span>/;
            const match1 = html.match(pattern1);
            if (match1 && match1[1]) {
                version = match1[1];
            }

            // Pattern 2: Look for version in JSON data
            if (!version) {
                const pattern2 = /"versionString":"([0-9.]+)"/;
                const match2 = html.match(pattern2);
                if (match2 && match2[1]) {
                    version = match2[1];
                }
            }

            // Pattern 3: Look for version in script tags
            if (!version) {
                const pattern3 = /\[\[\["([0-9.]+)"\]\]/;
                const match3 = html.match(pattern3);
                if (match3 && match3[1]) {
                    version = match3[1];
                }
            }

            if (version) {
                return version;
            }

            // If all patterns fail, return current version (no update needed)
            return DeviceInfo.getVersion();
        } catch (error) {
            console.error('Error fetching latest version from Play Store:', error);
            // Return current version if fetch fails (no update will be shown)
            return DeviceInfo.getVersion();
        }
    };

    const compareVersions = (current: string, latest: string): number => {
        try {
            const currentParts = current.split('.').map(Number);
            const latestParts = latest.split('.').map(Number);

            for (let i = 0; i < Math.max(currentParts.length, latestParts.length); i++) {
                const curr = currentParts[i] || 0;
                const lat = latestParts[i] || 0;

                if (curr < lat) return -1;
                if (curr > lat) return 1;
            }
            return 0;
        } catch (error) {
            console.error('Error comparing versions:', error);
            return 0;
        }
    };

    const handleUpdate = async () => {
        setLoading(true);
        try {
            const storeUrl = Platform.OS === 'ios'
                ? 'https://apps.apple.com/app/truckmitr/id1234567890' // Replace with actual iOS app ID
                : 'https://play.google.com/store/apps/details?id=com.tmconnect';

            await Linking.openURL(storeUrl);
        } catch (error) {
            console.error('Error opening store:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!showPopup) return null;

    return (
        <Modal
            visible={showPopup}
            transparent={true}
            animationType="fade"
            onRequestClose={() => {
                // Prevent dismissal by doing nothing
            }}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {/* Icon */}
                    <View style={styles.iconContainer}>
                        <FontAwesome6 name="download" size={48} color={Colors.primary} iconStyle="solid" />
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>Update Available</Text>

                    {/* Subtitle */}
                    <Text style={styles.subtitle}>
                        A new version ({latestVersion}) of TruckMitr is available. Please update to continue using the app.
                    </Text>

                    {/* Version Info */}
                    <View style={styles.versionInfo}>
                        <View style={styles.versionRow}>
                            <Text style={styles.versionLabel}>Current Version:</Text>
                            <Text style={styles.versionValue}>{currentVersion}</Text>
                        </View>
                        <View style={styles.versionRow}>
                            <Text style={styles.versionLabel}>Latest Version:</Text>
                            <Text style={[styles.versionValue, { color: Colors.primary, fontWeight: '700' }]}>
                                {latestVersion}
                            </Text>
                        </View>
                    </View>

                    {/* Update Button */}
                    <TouchableOpacity
                        style={[styles.updateButton, loading && styles.updateButtonDisabled]}
                        onPress={handleUpdate}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <>
                                <FontAwesome6 name="download" size={18} color="#FFFFFF" iconStyle="solid" />
                                <Text style={styles.updateButtonText}>Update Now</Text>
                            </>
                        )}
                    </TouchableOpacity>

                    {/* Info Text */}
                    <Text style={styles.infoText}>
                        This update is required to continue using TruckMitr. You cannot dismiss this popup.
                    </Text>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        paddingHorizontal: 24,
        paddingVertical: 32,
        alignItems: 'center',
        width: '85%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 24,
    },
    versionInfo: {
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        width: '100%',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    versionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 6,
    },
    versionLabel: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '600',
    },
    versionValue: {
        fontSize: 13,
        color: '#0F172A',
        fontWeight: '700',
    },
    updateButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        height: 56,
        borderRadius: 28,
        width: '100%',
        marginBottom: 16,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    updateButtonDisabled: {
        opacity: 0.6,
    },
    updateButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
        marginLeft: 8,
    },
    infoText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
        textAlign: 'center',
        fontStyle: 'italic',
    },
});

export default ForceUpdatePopup;
