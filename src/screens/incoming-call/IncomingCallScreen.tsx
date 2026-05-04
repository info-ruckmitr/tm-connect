import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    NativeModules, PermissionsAndroid, Platform, StatusBar,
    StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { IRtcEngineEventHandler, RenderModeType, RtcSurfaceView, VideoSourceType } from 'react-native-agora';
import { useAppSelector } from '../../store';
import { agoraService } from '../../services/agora';
import { Colors } from '../../theme/colors';

const requestCallPermissions = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;
    try {
        const result = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.CAMERA,
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ]);
        return (
            result[PermissionsAndroid.PERMISSIONS.CAMERA] === PermissionsAndroid.RESULTS.GRANTED &&
            result[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] === PermissionsAndroid.RESULTS.GRANTED
        );
    } catch (error) { return false; }
};

const AGORA_APP_ID = '26042c5d461040d49808fb50908fad7e';

const IncomingCallScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const insets = useSafeAreaInsets();
    const { IncomingCallModule } = NativeModules;
    const { user } = useAppSelector((state) => state.auth);

    const { callerName, callId, channelName, agoraToken } = (route.params as any) || {};
    const resolvedChannelName = String(channelName || 'testing').trim();
    const resolvedToken = String(agoraToken || '').trim();

    const localUid = useMemo(() => {
        const rawId = String(user?.unique_id || user?.id || '');
        return agoraService.getNumericUidFromString(rawId);
    }, [user?.unique_id, user?.id]);

    const [isMuted, setIsMuted] = useState(false);
    const [isVideoMuted, setIsVideoMuted] = useState(false);
    const [seconds, setSeconds] = useState(0);
    const [remoteUids, setRemoteUids] = useState<number[]>([]);
    const [joined, setJoined] = useState(false);
    const [isPreviewReady, setIsPreviewReady] = useState(false);
    const [statusText, setStatusText] = useState('Connecting...');
    const [mutedVideoUids, setMutedVideoUids] = useState<number[]>([]);
    const [mutedAudioUids, setMutedAudioUids] = useState<number[]>([]);
    const eventHandlerRef = useRef<IRtcEngineEventHandler | null>(null);

    // Timer
    useEffect(() => {
        if (!joined) return;
        const interval = setInterval(() => setSeconds(prev => prev + 1), 1000);
        return () => clearInterval(interval);
    }, [joined]);

    // Setup call
    useEffect(() => {
        let active = true;

        const setupCall = async () => {
            const hasPermissions = await requestCallPermissions();
            if (!active || !hasPermissions) {
                setStatusText('Camera/Microphone permission denied');
                return;
            }

            if (!agoraService.isInitialized()) {
                const initOk = agoraService.initialize({
                    appId: AGORA_APP_ID,
                    userId: String(user?.unique_id || user?.id || ''),
                    userName: String(user?.name || 'Agent'),
                });
                if (!initOk) { setStatusText('Agora initialization failed'); return; }
            }

            const handler: IRtcEngineEventHandler = {
                onJoinChannelSuccess: () => { setJoined(true); setStatusText('Connected'); },
                onUserJoined: (_conn, uid) => {
                    setRemoteUids(prev => prev.includes(uid) ? prev : [...prev, uid]);
                    setStatusText('Connected');
                },
                onUserOffline: (_conn, uid) => {
                    setRemoteUids(prev => prev.filter(i => i !== uid));
                    setStatusText('Participant left');
                },
                onUserMuteVideo: (_conn, uid, muted) => {
                    setMutedVideoUids(prev => muted
                        ? (prev.includes(uid) ? prev : [...prev, uid])
                        : prev.filter(id => id !== uid));
                },
                onUserMuteAudio: (_conn, uid, muted) => {
                    setMutedAudioUids(prev => muted
                        ? (prev.includes(uid) ? prev : [...prev, uid])
                        : prev.filter(id => id !== uid));
                },
                onError: (err) => setStatusText(`Agora error: ${err}`),
            };

            eventHandlerRef.current = handler;
            agoraService.registerEventHandler(handler);

            // Start preview and wait a tiny bit to ensure hardware is ready
            agoraService.startPreview(VideoSourceType.VideoSourceCameraPrimary);

            // Small timeout to allow camera hardware to initialize before rendering SurfaceView
            setTimeout(() => {
                if (active) setIsPreviewReady(true);
            }, 500);

            const joinCode = agoraService.joinVideoCall({
                channelName: resolvedChannelName,
                token: resolvedToken,
                uid: localUid,
            });
            setStatusText(joinCode === 0 ? 'Joining...' : `Join failed: ${joinCode}`);
        };

        setupCall();

        return () => {
            active = false;
            setIsPreviewReady(false);
            if (eventHandlerRef.current) agoraService.unregisterEventHandler(eventHandlerRef.current);
            agoraService.stopPreview(VideoSourceType.VideoSourceCameraPrimary);
            agoraService.leaveVideoCall();
        };
    }, [resolvedChannelName, resolvedToken, localUid]);

    const handleEndCall = () => {
        if (eventHandlerRef.current) agoraService.unregisterEventHandler(eventHandlerRef.current);
        agoraService.stopPreview(VideoSourceType.VideoSourceCameraPrimary);
        agoraService.leaveVideoCall();
        if (callId) IncomingCallModule.endCall(String(callId));
        IncomingCallModule.dismissIncomingCallActivity();
        IncomingCallModule.clearCallData();
        navigation.goBack();
    };

    const formatTime = (s: number) => {
        const m = Math.floor(s / 60);
        return `${m.toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
    };

    return (
        <View style={{ flex: 1, backgroundColor: '#000' }}>
            <StatusBar barStyle="light-content" backgroundColor="#000" />

            {/* Remote videos */}
            {remoteUids.length > 0 ? (
                <View style={StyleSheet.absoluteFillObject}>
                    {remoteUids.map(uid => (
                        <View key={uid} style={{ flex: 1 }}>
                            {mutedVideoUids.includes(uid) ? (
                                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#111' }}>
                                    <Ionicons name="videocam-off" size={40} color="#666" />
                                </View>
                            ) : (
                                <RtcSurfaceView
                                    style={{ width: '100%', height: '100%' }}
                                    canvas={{ uid, renderMode: RenderModeType.RenderModeHidden }}
                                />
                            )}
                        </View>
                    ))}
                </View>
            ) : (
                <View style={{ ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="person" size={80} color="#fff" />
                    <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700', marginTop: 12 }}>
                        {callerName || 'Unknown Caller'}
                    </Text>
                    <Text style={{ color: '#9ca3af', marginTop: 6 }}>Waiting for remote user...</Text>
                </View>
            )}

            {/* Local video preview (PIP) */}
            {(joined || isPreviewReady) && !isVideoMuted && (
                <RtcSurfaceView
                    style={{
                        position: 'absolute',
                        right: 16,
                        top: insets.top + 16,
                        width: 120,
                        height: 180,
                        borderRadius: 12,
                        overflow: 'hidden',
                        backgroundColor: '#222'
                    }}
                    zOrderMediaOverlay={Platform.OS === 'ios'}
                    zOrderOnTop={Platform.OS === 'android'}
                    canvas={{
                        uid: 0,
                        sourceType: VideoSourceType.VideoSourceCameraPrimary,
                        renderMode: RenderModeType.RenderModeHidden
                    }}
                />
            )}

            {/* Controls */}
            <View style={{ ...StyleSheet.absoluteFillObject, justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }}>
                <View style={{ alignItems: 'center' }}>
                    <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700' }}>{callerName || 'Video Call'}</Text>
                    <Text style={{ color: '#d1d5db', marginTop: 6 }}>
                        {statusText} {joined ? `• ${formatTime(seconds)}` : ''}
                    </Text>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                    <TouchableOpacity onPress={() => { const next = !isMuted; if (agoraService.muteLocalAudio(next) === 0) setIsMuted(next); }}
                        style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: isMuted ? 'rgba(75,85,99,0.9)' : 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={24} color="#fff" />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={handleEndCall}
                        style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#ef4444', alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name="close-circle" size={28} color="#fff" />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => { const next = !isVideoMuted; if (agoraService.muteLocalVideo(next) === 0) setIsVideoMuted(next); }}
                        style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: isVideoMuted ? 'rgba(75,85,99,0.9)' : 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name={isVideoMuted ? 'videocam-off' : 'videocam'} size={24} color="#fff" />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => agoraService.switchCamera()}
                        style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
                        <Ionicons name="camera-reverse" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

export default IncomingCallScreen;
