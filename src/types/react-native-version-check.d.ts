declare module 'react-native-version-check' {
    interface VersionCheckOptions {
        provider?: 'playStore' | 'appStore' | 'googlePlay';
        packageName?: string;
    }

    interface IsNeededOptions {
        currentVersion: string;
        latestVersion: string;
    }

    interface StoreUrlOptions {
        appID?: string;
        packageName?: string;
    }

    const VersionCheck: {
        getLatestVersion(options?: VersionCheckOptions): Promise<string>;
        getCurrentVersion(): Promise<string>;
        isNeeded(options: IsNeededOptions): boolean;
        getStoreUrl(options?: StoreUrlOptions): Promise<string>;
    };

    export default VersionCheck;
}
