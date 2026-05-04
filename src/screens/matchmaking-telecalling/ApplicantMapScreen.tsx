import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    ActivityIndicator,
    ScrollView,
    Linking,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { matchmakingTelecallingApi } from '../../services/api';

export const ApplicantMapScreen = ({ navigation, route }: any) => {
    const { applicant } = route.params || {};
    const [loading, setLoading] = useState(false);
    const [routeLocations, setRouteLocations] = useState<any[]>([]);
    const [tripInfo, setTripInfo] = useState<any>(null);
    const [activeStep, setActiveStep] = useState<number | null>(null);
    const [showSteps, setShowSteps] = useState(false);
    const mapRef = useRef<MapView>(null);

    const tripId = applicant?.interview?.location_id || applicant?.location_id || applicant?.trip_id;

    useEffect(() => {
        if (tripId) {
            fetchTripDetails();
        } else {
            console.warn('No tripId available for applicant:', applicant);
        }
    }, [tripId]);

    const fetchTripDetails = async () => {
        try {
            setLoading(true);
            console.log('Fetching trip details for ID:', tripId);
            const response = await matchmakingTelecallingApi.interview.getTripDetails({ trip_id: tripId });
            console.log('API Response data:', JSON.stringify(response.data, null, 2));

            if (response.data?.success) {
                const data = response.data.data;
                const routeHistory = response.data.route_history;

                let locations = routeHistory?.locations || [];
                locations = locations.filter((loc: any) =>
                    Math.abs(loc.latitude) > 0.01 && Math.abs(loc.longitude) > 0.01
                );

                if (data?.trips?.[0]) {
                    setTripInfo(data.trips[0]);
                } else if (response.data?.trips?.[0]) {
                    setTripInfo(response.data.trips[0]);
                }

                setRouteLocations(locations);

                if (locations.length > 0) {
                    setTimeout(() => {
                        mapRef.current?.fitToCoordinates(
                            locations.map((l: any) => ({ latitude: l.latitude, longitude: l.longitude })),
                            { edgePadding: { top: 120, right: 60, bottom: 300, left: 60 }, animated: true }
                        );
                    }, 500);
                }
            }
        } catch (error) {
            console.error('Error fetching trip details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStepPress = (index: number) => {
        const loc = routeLocations[index];
        if (!loc) return;
        setActiveStep(index === activeStep ? null : index);
        mapRef.current?.animateToRegion({
            latitude: loc.latitude,
            longitude: loc.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
        }, 500);
    };

    const handleOpenDetails = () => {
        console.log('Trip details data:', JSON.stringify(tripInfo, null, 2));
        if (tripInfo?.share_url) {
            Linking.openURL(tripInfo.share_url).catch(() => {
                Alert.alert('Error', 'Unable to open trip details link.');
            });
        } else {
            Alert.alert('Not Available', 'Trip dashboard is not available for this applicant.');
        }
    };

    const mapCoords = routeLocations.length > 0
        ? { latitude: routeLocations[0].latitude, longitude: routeLocations[0].longitude }
        : {
            latitude: parseFloat(applicant?.latitude || applicant?.lat || '28.6139'),
            longitude: parseFloat(applicant?.longitude || applicant?.lng || '77.2090'),
        };

    const startLoc = routeLocations[0];
    const currentLoc = routeLocations[routeLocations.length - 1];

    const getStepIcon = (index: number, total: number) => {
        if (index === 0) return { name: 'flag', color: '#10B981', bg: '#DCFCE7' };
        if (index === total - 1) return { name: 'location', color: '#EF4444', bg: '#FEE2E2' };
        return { name: 'radio-button-on', color: '#2563EB', bg: '#DBEAFE' };
    };

    const isCompleted = tripInfo?.trip_status === 'completed';

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

            {/* Map fills the screen */}
            <MapView
                ref={mapRef}
                style={StyleSheet.absoluteFillObject}
                provider={PROVIDER_GOOGLE}
                initialRegion={{ ...mapCoords, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
                customMapStyle={uberMapStyle}
            >
                {/* Outer glow polyline */}
                {routeLocations.length > 1 && (
                    <Polyline
                        coordinates={routeLocations.map((loc: any) => ({ latitude: loc.latitude, longitude: loc.longitude }))}
                        strokeColor="rgba(37, 99, 235, 0.15)"
                        strokeWidth={10}
                    />
                )}
                {/* Main route polyline */}
                {routeLocations.length > 1 && (
                    <Polyline
                        coordinates={routeLocations.map((loc: any) => ({ latitude: loc.latitude, longitude: loc.longitude }))}
                        strokeColor="#2563EB"
                        strokeWidth={3}
                    />
                )}

                {/* Waypoint markers */}
                {routeLocations.slice(1, -1).map((loc: any, index: number) => (
                    <Marker
                        key={`wp-${index}`}
                        coordinate={{ latitude: loc.latitude, longitude: loc.longitude }}
                        anchor={{ x: 0.5, y: 0.5 }}
                        onPress={() => handleStepPress(index + 1)}
                    >
                        <View style={[
                            styles.waypointDot,
                            activeStep === index + 1 && styles.waypointDotActive,
                        ]} />
                    </Marker>
                ))}

                {/* Start marker */}
                {startLoc && (
                    <Marker
                        coordinate={{ latitude: startLoc.latitude, longitude: startLoc.longitude }}
                        anchor={{ x: 0.5, y: 1 }}
                        onPress={() => handleStepPress(0)}
                    >
                        <View style={styles.startMarker}>
                            <Ionicons name="flag" size={14} color="#FFFFFF" />
                        </View>
                    </Marker>
                )}

                {/* End / current marker */}
                {currentLoc && (
                    <Marker
                        coordinate={{ latitude: currentLoc.latitude, longitude: currentLoc.longitude }}
                        anchor={{ x: 0.5, y: 0.5 }}
                        onPress={() => handleStepPress(routeLocations.length - 1)}
                    >
                        <View style={styles.driverMarkerContainer}>
                            <View style={styles.rippleOuter} />
                            <View style={styles.rippleInner} />
                            <View style={styles.truckBadge}>
                                <FontAwesome6 name="truck-fast" size={12} color="#FFFFFF" iconStyle="solid" />
                            </View>
                        </View>
                    </Marker>
                )}
            </MapView>

            {/* Floating Header */}
            <SafeAreaView style={styles.floatingHeader} pointerEvents="box-none">
                <TouchableOpacity style={styles.floatingBackBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={22} color="#0F172A" />
                </TouchableOpacity>
                <View style={styles.headerPill}>
                    <View>
                        <Text style={styles.headerName}>{applicant?.name || 'Driver Route'}</Text>
                        <Text style={[styles.headerStatus, isCompleted ? styles.statusCompleted : styles.statusActive]}>
                            {isCompleted ? '✓ Trip Completed' : '● Driving now'}
                        </Text>
                    </View>
                    {loading && <ActivityIndicator size="small" color="#2563EB" style={{ marginLeft: 8 }} />}
                </View>
            </SafeAreaView>

            {/* Bottom Sheet */}
            <View style={styles.bottomSheet}>
                <View style={styles.sheetHandle} />

                {/* Stats Row */}
                {tripInfo && (
                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <View style={[styles.statIcon, { backgroundColor: '#EFF6FF' }]}>
                                <Ionicons name="speedometer-outline" size={16} color="#2563EB" />
                            </View>
                            <Text style={styles.statValue}>{Math.round(tripInfo.speed || 0)}</Text>
                            <Text style={styles.statLabel}>km/h</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <View style={[styles.statIcon, { backgroundColor: '#F0FDF4' }]}>
                                <Ionicons name="map-outline" size={16} color="#10B981" />
                            </View>
                            <Text style={styles.statValue}>{tripInfo.distance_travel || '0'}</Text>
                            <Text style={styles.statLabel}>Travelled</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <View style={[styles.statIcon, { backgroundColor: '#FEF3C7' }]}>
                                <Ionicons name="time-outline" size={16} color="#D97706" />
                            </View>
                            <Text style={styles.statValue}>{tripInfo.total_halt_time || '0'}</Text>
                            <Text style={styles.statLabel}>Halt time</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <View style={[styles.statIcon, { backgroundColor: '#F3F4F6' }]}>
                                <Ionicons name="location-outline" size={16} color="#6B7280" />
                            </View>
                            <Text style={styles.statValue}>{routeLocations.length}</Text>
                            <Text style={styles.statLabel}>Stops</Text>
                        </View>
                    </View>
                )}

                {/* Route Steps Toggle */}
                <TouchableOpacity
                    style={styles.stepsToggle}
                    onPress={() => setShowSteps(!showSteps)}
                    activeOpacity={0.7}
                >
                    <View style={styles.stepsToggleLeft}>
                        <Ionicons name="navigate" size={16} color="#2563EB" />
                        <Text style={styles.stepsToggleText}>Route Steps ({routeLocations.length})</Text>
                    </View>
                    <Ionicons
                        name={showSteps ? 'chevron-down' : 'chevron-up'}
                        size={18}
                        color="#64748B"
                    />
                </TouchableOpacity>

                {/* Steps Timeline */}
                {showSteps && (
                    <ScrollView
                        style={styles.stepsScroll}
                        showsVerticalScrollIndicator={false}
                        nestedScrollEnabled
                    >
                        {routeLocations.map((loc: any, index: number) => {
                            const icon = getStepIcon(index, routeLocations.length);
                            const isActive = activeStep === index;
                            const isFirst = index === 0;
                            const isLast = index === routeLocations.length - 1;

                            return (
                                <TouchableOpacity
                                    key={`step-${index}`}
                                    style={[styles.stepRow, isActive && styles.stepRowActive]}
                                    onPress={() => handleStepPress(index)}
                                    activeOpacity={0.7}
                                >
                                    {/* Left timeline */}
                                    <View style={styles.stepLeft}>
                                        <View style={[styles.stepIconBg, { backgroundColor: icon.bg }]}>
                                            <Ionicons name={icon.name as any} size={13} color={icon.color} />
                                        </View>
                                        {!isLast && <View style={styles.stepConnector} />}
                                    </View>

                                    {/* Step content */}
                                    <View style={styles.stepContent}>
                                        <View style={styles.stepHeader}>
                                            <Text style={styles.stepBadge}>
                                                {isFirst ? 'START' : isLast ? 'END' : `Stop ${index}`}
                                            </Text>
                                            <Text style={styles.stepTime}>{loc.time_recorded || ''}</Text>
                                        </View>
                                        <Text
                                            style={[styles.stepPlace, isActive && styles.stepPlaceActive]}
                                            numberOfLines={isActive ? undefined : 2}
                                        >
                                            {loc.place || 'Unknown location'}
                                        </Text>
                                        {isActive && (
                                            <View style={styles.stepCoords}>
                                                <Ionicons name="locate" size={11} color="#94A3B8" />
                                                <Text style={styles.stepCoordsText}>
                                                    {loc.latitude?.toFixed(5)}, {loc.longitude?.toFixed(5)}
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                )}

                {/* View Full Details Button */}
                <TouchableOpacity style={styles.detailsBtn} onPress={handleOpenDetails}>
                    <FontAwesome6 name="arrow-up-right-from-square" size={14} color="#FFFFFF" iconStyle="solid" />
                    <Text style={styles.detailsBtnText}>View Full Trip Details</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    floatingHeader: {
        position: 'absolute',
        top: 16,
        left: 16,
        right: 16,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 10,
    },
    floatingBackBtn: {
        backgroundColor: '#FFFFFF',
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
    },
    headerPill: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginLeft: 10,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 22,
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
    },
    headerName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
    },
    headerStatus: {
        fontSize: 11,
        fontWeight: '600',
        marginTop: 1,
    },
    statusCompleted: {
        color: '#10B981',
    },
    statusActive: {
        color: '#3B82F6',
    },
    // Markers
    waypointDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#2563EB',
    },
    waypointDotActive: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#2563EB',
        borderColor: '#FFFFFF',
    },
    startMarker: {
        backgroundColor: '#10B981',
        padding: 6,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#FFFFFF',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    driverMarkerContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    rippleOuter: {
        position: 'absolute',
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(37,99,235,0.1)',
    },
    rippleInner: {
        position: 'absolute',
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: 'rgba(37,99,235,0.2)',
    },
    truckBadge: {
        backgroundColor: '#0F172A',
        padding: 7,
        borderRadius: 18,
        borderWidth: 2.5,
        borderColor: '#FFFFFF',
        elevation: 5,
    },
    // Bottom Sheet
    bottomSheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 36,
        maxHeight: '55%',
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
    },
    sheetHandle: {
        width: 36,
        height: 4,
        backgroundColor: '#E2E8F0',
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 16,
    },
    // Stats
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 14,
        padding: 12,
        marginBottom: 12,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
        gap: 2,
    },
    statIcon: {
        width: 32,
        height: 32,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 13,
        fontWeight: '800',
        color: '#0F172A',
    },
    statLabel: {
        fontSize: 9,
        fontWeight: '600',
        color: '#94A3B8',
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    statDivider: {
        width: 1,
        height: 36,
        backgroundColor: '#E2E8F0',
    },
    // Steps Toggle
    stepsToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#EFF6FF',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        marginBottom: 8,
    },
    stepsToggleLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    stepsToggleText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#1D4ED8',
    },
    // Steps
    stepsScroll: {
        maxHeight: 200,
        marginBottom: 12,
    },
    stepRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 6,
        paddingHorizontal: 4,
        borderRadius: 10,
        marginBottom: 2,
    },
    stepRowActive: {
        backgroundColor: '#F0F9FF',
    },
    stepLeft: {
        alignItems: 'center',
        width: 30,
        marginRight: 10,
    },
    stepIconBg: {
        width: 26,
        height: 26,
        borderRadius: 13,
        justifyContent: 'center',
        alignItems: 'center',
    },
    stepConnector: {
        width: 1.5,
        flex: 1,
        minHeight: 16,
        backgroundColor: '#CBD5E1',
        marginTop: 3,
    },
    stepContent: {
        flex: 1,
        paddingBottom: 8,
    },
    stepHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 3,
    },
    stepBadge: {
        fontSize: 9,
        fontWeight: '800',
        color: '#64748B',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    stepTime: {
        fontSize: 10,
        fontWeight: '600',
        color: '#94A3B8',
    },
    stepPlace: {
        fontSize: 12,
        fontWeight: '600',
        color: '#334155',
        lineHeight: 17,
    },
    stepPlaceActive: {
        color: '#1D4ED8',
    },
    stepCoords: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 4,
    },
    stepCoordsText: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '500',
    },
    // Details button
    detailsBtn: {
        backgroundColor: '#0F172A',
        height: 50,
        borderRadius: 14,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
    },
    detailsBtnText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
});

const uberMapStyle = [
    { featureType: 'poi', stylers: [{ visibility: 'off' }] },
    { featureType: 'transit', stylers: [{ visibility: 'off' }] },
    { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
    { featureType: 'administrative', elementType: 'geometry', stylers: [{ visibility: 'off' }] },
];

export default ApplicantMapScreen;
