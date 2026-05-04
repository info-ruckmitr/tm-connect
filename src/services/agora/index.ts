import {
    ChannelMediaOptions,
    ChannelProfileType,
    ClientRoleType,
    createAgoraRtcEngine,
    IRtcEngineEventHandler,
    IRtcEngine,
    VideoSourceType,
} from 'react-native-agora';

type InitializeAgoraParams = {
    appId: string;
    userId?: string;
    userName?: string;
};

class AgoraService {
    private engine: IRtcEngine | null = null;
    private initialized = false;
    private initializedForUserId: string | null = null;

    initialize(params: InitializeAgoraParams): boolean {
        const appId = params.appId?.trim();
        if (!appId) return false;
        if (this.initialized) return true;

        try {
            const rtcEngine = createAgoraRtcEngine();
            const initializeCode = rtcEngine.initialize({ appId });
            if (initializeCode !== 0) {
                rtcEngine.release();
                return false;
            }

            rtcEngine.enableVideo();
            rtcEngine.setChannelProfile(ChannelProfileType.ChannelProfileCommunication);
            rtcEngine.setClientRole(ClientRoleType.ClientRoleBroadcaster);

            this.engine = rtcEngine;
            this.initialized = true;
            this.initializedForUserId = params.userId ?? null;
            return true;
        } catch (error) {
            this.engine = null;
            this.initialized = false;
            this.initializedForUserId = null;
            return false;
        }
    }

    getEngine(): IRtcEngine | null { return this.engine; }
    isInitialized(): boolean { return this.initialized; }

    registerEventHandler(handler: IRtcEngineEventHandler): boolean {
        if (!this.engine) return false;
        return this.engine.registerEventHandler(handler);
    }

    unregisterEventHandler(handler: IRtcEngineEventHandler): boolean {
        if (!this.engine) return false;
        return this.engine.unregisterEventHandler(handler);
    }

    // Converts string user IDs to numeric UIDs for Agora
    getNumericUidFromString(rawUid?: string): number {
        const clean = String(rawUid ?? '').trim();
        if (!clean) return 0;
        const directNum = Number(clean);
        if (Number.isInteger(directNum) && directNum > 0 && directNum <= 2147483647) return directNum;
        // Deterministic hash for alphanumeric IDs
        let hash = 0;
        for (let i = 0; i < clean.length; i += 1) {
            hash = ((hash << 5) - hash + clean.charCodeAt(i)) | 0;
        }
        return Math.abs(hash) || 1;
    }

    startPreview(sourceType = VideoSourceType.VideoSourceCameraPrimary): number {
        if (!this.engine) return -7;
        return this.engine.startPreview(sourceType);
    }

    stopPreview(sourceType = VideoSourceType.VideoSourceCameraPrimary): number {
        if (!this.engine) return -7;
        return this.engine.stopPreview(sourceType);
    }

    joinVideoCall(params: { channelName: string; token?: string; uid?: number }): number {
        if (!this.engine) return -7;
        const channelName = params.channelName?.trim();
        if (!channelName) return -2;

        const options: ChannelMediaOptions = {
            clientRoleType: ClientRoleType.ClientRoleBroadcaster,
            channelProfile: ChannelProfileType.ChannelProfileCommunication,
            publishCameraTrack: true,
            publishMicrophoneTrack: true,
            autoSubscribeAudio: true,
            autoSubscribeVideo: true,
        };

        return this.engine.joinChannel(params.token?.trim() || '', channelName, params.uid ?? 0, options);
    }

    leaveVideoCall(): number {
        if (!this.engine) return -7;
        return this.engine.leaveChannel();
    }

    muteLocalAudio(muted: boolean): number {
        if (!this.engine) return -7;
        return this.engine.muteLocalAudioStream(muted);
    }

    muteLocalVideo(muted: boolean): number {
        if (!this.engine) return -7;
        return this.engine.muteLocalVideoStream(muted);
    }

    switchCamera(): number {
        if (!this.engine) return -7;
        return this.engine.switchCamera();
    }

    destroy(): void {
        if (!this.engine) {
            this.initialized = false;
            this.initializedForUserId = null;
            return;
        }
        try { this.engine.release(); } catch (error) { }
        this.engine = null;
        this.initialized = false;
        this.initializedForUserId = null;
    }
}

export const agoraService = new AgoraService();
