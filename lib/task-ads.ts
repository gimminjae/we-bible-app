import { Storage } from 'expo-sqlite/kv-store';
import { AppState, Keyboard, Platform } from 'react-native';

import { TaskAdPolicy } from './task-ad-policy';

type SDK = typeof import('react-native-google-mobile-ads');
type Ad = ReturnType<SDK['InterstitialAd']['createForAdRequest']>;
const storageKey = 'we-bible:task-ads:v1';
const maxAge = 50 * 60_000;

function unitId(sdk: SDK) {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;
  if (__DEV__) return sdk.TestIds.INTERSTITIAL;
  const id = (Platform.OS === 'ios'
    ? process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_IOS_UNIT_ID
    : process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ANDROID_UNIT_ID)?.trim();
  if (id && /^ca-app-pub-\d{16}\/\d{10}$/.test(id)) return id;
}

let current: { complete: () => void; pause: () => void } | undefined;

// One instance across all routes. No timer, navigation observer or SDK callback
// can open an ad. A transition never waits for a load, impression or dismissal.
export function startTaskAds(sdk: SDK) {
  const id = unitId(sdk);
  if (!id) return;
  const policy = new TaskAdPolicy(Date.now(), Storage.getItemSync(storageKey));
  let ad: Ad | undefined;
  let requestedAt = 0;
  let showing = false;
  let disabled = false;
  let writes = Promise.resolve();

  function persist() {
    const snapshot = policy.serialize();
    writes = writes.then(() => Storage.setItemAsync(storageKey, snapshot))
      .catch(() => { disabled = true; });
  }

  function pause() {
    policy.pause(Date.now());
    persist();
  }

  function discard() {
    ad?.removeAllListeners();
    ad = undefined;
    showing = false;
  }

  const preload = () => {
    const next = sdk.InterstitialAd.createForAdRequest(id, {
      requestNonPersonalizedAdsOnly: true,
    });
    ad = next;
    requestedAt = Date.now();
    next.addAdEventListener(sdk.AdEventType.CLOSED, () => {
      discard();
      pause();
    });
    next.addAdEventListener(sdk.AdEventType.ERROR, discard);
    next.load();
  };

  function complete() {
    try {
      if (disabled || showing || AppState.currentState !== 'active' || Keyboard.isVisible()) return;
      const now = Date.now();
      if (ad && now - requestedAt >= (ad.loaded ? maxAge : 60_000)) discard();
      const decision = policy.complete(now, !!ad?.loaded);
      if (decision === 'preload' && !ad) {
        preload();
      } else if (decision === 'show' && ad) {
        showing = true;
        persist();
        const presented = ad;
        void presented.show().catch(() => {
          if (ad === presented) discard();
        });
      }
    } catch {
      discard();
    }
  }

  const listener = AppState.addEventListener('change', state => {
    if (state === 'active') policy.resume(Date.now());
  });
  const session = { complete, pause };
  current = session;
  return () => {
    if (current === session) current = undefined;
    listener.remove();
    discard();
  };
}

export function finishTask() {
  current?.complete();
}

export function pauseTaskAds() {
  current?.pause();
}
