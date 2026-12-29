import { Platform } from 'react-native';

type SDK = typeof import('react-native-google-mobile-ads');
export type PreparedNativeAd = {
  api: SDK;
  ad: import('react-native-google-mobile-ads').NativeAd;
};

const NATIVE_UNIT_IDS = {
  ios: 'ca-app-pub-4493633870090510/7025944165',
  android: 'ca-app-pub-4493633870090510/2846046065',
} as const;

// All native cards use the existing per-platform unit and shared fallback.
// The caller owns the returned ad and must destroy it once when finished.
export async function requestNativeAd(api: SDK, nonPersonalized = false): Promise<PreparedNativeAd> {
  const productionId = Platform.OS === 'ios'
    ? process.env.EXPO_PUBLIC_ADMOB_NATIVE_IOS_UNIT_ID || process.env.EXPO_PUBLIC_ADMOB_NATIVE_UNIT_ID || NATIVE_UNIT_IDS.ios
    : process.env.EXPO_PUBLIC_ADMOB_NATIVE_ANDROID_UNIT_ID || process.env.EXPO_PUBLIC_ADMOB_NATIVE_UNIT_ID || NATIVE_UNIT_IDS.android;
  const ad = await api.NativeAd.createForAdRequest(__DEV__ ? api.TestIds.NATIVE : productionId, {
    adChoicesPlacement: api.NativeAdChoicesPlacement.TOP_RIGHT,
    aspectRatio: api.NativeMediaAspectRatio.LANDSCAPE,
    startVideoMuted: true,
    ...(nonPersonalized ? { requestNonPersonalizedAdsOnly: true } : {}),
  });
  return { api, ad };
}
