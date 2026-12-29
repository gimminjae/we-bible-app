import { AppState, Keyboard, Platform } from 'react-native';

import { canUseGoogleMobileAds, loadGoogleMobileAdsModule } from './google-mobile-ads';
import { requestNativeAd, type PreparedNativeAd } from './native-ad';

const pagesPerAd = 5;
const maxAge = 50 * 60_000;
type Session = {
  route: (path: string) => void;
  readingPage: (churchId: string) => void;
  dismiss: () => void;
  reset: () => void;
};

let current: Session | undefined;

// One counter shared by the native router and the embedded reading screens.
// Requests may finish at any time. Only an actual transition may present a card.
export function startNavigationAds(present: (card: PreparedNativeAd | null) => void) {
  if (Platform.OS === 'web' || !canUseGoogleMobileAds()) return;
  let sdk: PreparedNativeAd['api'] | undefined;
  let card: PreparedNativeAd | undefined;
  let pending: Promise<PreparedNativeAd> | undefined;
  let requestedAt = 0;
  let path: string | undefined;
  let pages = 0;
  let showing = false;
  let stopped = false;

  function discard() {
    pending = undefined;
    const previous = card;
    card = undefined;
    previous?.ad.destroy();
  }

  function preload() {
    if (!sdk || pending || card || stopped) return;
    requestedAt = Date.now();
    const request = requestNativeAd(sdk, true);
    pending = request;
    void request.then(loaded => {
      if (pending !== request) {
        loaded.ad.destroy();
        return;
      }
      pending = undefined;
      card = loaded;
    }).catch(() => {
      if (pending === request) pending = undefined;
    });
  }

  function transition() {
    if (showing || AppState.currentState !== 'active') return;
    pages = (pages + 1) % pagesPerAd;
    if ((pending || card) && Date.now() - requestedAt >= (card ? maxAge : 60_000)) discard();
    if (pages === 0 && card && !Keyboard.isVisible()) {
      showing = true;
      present(card);
    } else {
      preload();
    }
  }

  function route(next: string) {
    if (!next || next === '/modal' || next === '/church-reading' || path === next) return;
    if (next.startsWith('/auth/')) {
      path = undefined;
      pages = 0;
      return;
    }
    const initial = path === undefined;
    path = next;
    if (!initial) transition();
  }

  function dismiss() {
    if (!showing) return;
    showing = false;
    present(null);
    discard();
  }

  const session: Session = {
    route,
    readingPage: churchId => { if (path === `/churches/${churchId}`) transition(); },
    dismiss,
    reset: () => { pages = 0; },
  };
  current = session;

  void loadGoogleMobileAdsModule().then(async mod => {
    if (!mod || stopped) return;
    await mod.default().initialize();
    if (stopped) return;
    sdk = mod;
    if (pages && AppState.currentState === 'active') preload();
  }).catch(() => {
    // No modal or navigation delay if the native SDK is unavailable.
  });

  return () => {
    stopped = true;
    if (current === session) current = undefined;
    discard();
  };
}

export function recordRoute(path: string) {
  current?.route(path);
}

// Expo DOM calls native functions asynchronously. No member data crosses here.
export async function recordReadingPage(churchId: string) {
  current?.readingPage(churchId);
}

export function resetAdCount() {
  current?.reset();
}

export function dismissNavigationAd() {
  current?.dismiss();
}
