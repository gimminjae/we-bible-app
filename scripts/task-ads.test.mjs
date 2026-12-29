import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

async function compile(file) {
  const source = await readFile(new URL('../' + file, import.meta.url), 'utf8');
  return ts.transpileModule(source, {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
}

const loader = await compile('lib/native-ad.ts');
const controller = await compile('lib/navigation-ads.ts');
const modal = await compile('components/ads/native-ad-modal.tsx');
const flush = () => new Promise(resolve => setImmediate(resolve));

async function app({ os = 'ios', dev = true, env = {}, enabled = true } = {}) {
  const calls = [], shown = [];
  const native = {
    Platform: { OS: os },
    AppState: { currentState: 'active' },
    Keyboard: { isVisible: () => false },
  };
  const sdk = {
    default: () => ({ initialize: async () => {} }),
    TestIds: { NATIVE: 'native-test-id' },
    NativeAdChoicesPlacement: { TOP_RIGHT: 1 },
    NativeMediaAspectRatio: { LANDSCAPE: 2 },
    NativeAd: {
      createForAdRequest(id, options) {
        return new Promise((resolve, reject) => {
          const ad = { id, options, destroyed: 0, destroy() { this.destroyed++; } };
          calls.push({ ad, resolve: () => resolve(ad), reject: () => reject(new Error('no fill')) });
        });
      },
    },
  };
  const services = {
    'react-native': native,
    './native-ad': {},
    './google-mobile-ads': {
      canUseGoogleMobileAds: () => enabled,
      loadGoogleMobileAdsModule: async () => sdk,
    },
  };
  const api = {};
  let time = 0;
  const scope = { require: name => services[name], __DEV__: dev, process: { env }, Date: { now: () => time } };
  runInNewContext(loader, { ...scope, exports: services['./native-ad'] });
  runInNewContext(controller, { ...scope, exports: api });
  const stop = api.startNavigationAds(card => shown.push(card?.ad ?? null));
  const route = api.recordRoute;
  route('/');
  await flush();
  return {
    route, calls, shown, stop, native, close: api.dismissNavigationAd, reward: api.resetAdCount,
    reader: api.recordReadingPage, advance: ms => { time += ms; },
    ready: async () => { calls.at(-1).resolve(); await flush(); },
  };
}

test('only transitions 5, 10 and 15 present a card, including tab and back', async () => {
  const a = await app();
  assert.equal(a.calls.length, 0);
  for (let n = 1; n <= 15; n++) {
    const path = n % 2 ? '/mypage' : '/';
    a.route(path);
    a.route(path);
    a.route('/modal');
    a.route(path);
    if (n % 5 === 1) await a.ready();
    assert.equal(a.shown.filter(Boolean).length, Math.floor(n / 5));
    if (n % 5 === 0) {
      const card = a.calls.at(-1).ad;
      assert.equal(a.shown.at(-1), card);
      assert.equal(card.id, 'native-test-id');
      assert.equal(card.options.requestNonPersonalizedAdsOnly, true);
      a.close();
      a.close();
      assert.equal(a.shown.at(-1), null);
      assert.equal(card.destroyed, 1);
    }
  }
  assert.equal(a.calls.length, 3);
});

test('church reading pages share the native count and stale bridge events are ignored', async () => {
  const a = await app();
  await a.reader('15');
  a.route('/churches');
  await a.ready();
  a.route('/church-reading'); // legacy redirect, not another transition
  a.route('/churches/15');
  await a.reader('28'); // late callback from a different community
  await a.reader('15');
  await a.reader('15');
  assert.equal(a.shown.length, 0);
  await a.reader('15');
  assert.equal(a.shown.length, 1);
  a.close();
  await a.reader('15');
  await a.ready();
  await a.reader('15');
  await a.reader('15');
  a.route('/churches');
  await a.reader('15');
  assert.equal(a.shown.length, 2);
  a.route('/mypage');
  assert.equal(a.shown.length, 3);
});

test('a card loaded after transition 5 waits until transition 10', async () => {
  const a = await app();
  a.route('/mypage');
  a.route('/settings');
  a.route('/mypage');
  a.route('/');
  a.route('/churches');
  assert.equal(a.calls.length, 1);
  await a.ready();
  a.route('/mypage');
  a.route('/settings');
  a.route('/mypage');
  a.route('/');
  assert.equal(a.shown.length, 0);
  a.route('/churches');
  assert.equal(a.shown.length, 1);
});

test('new reward, auth redirects, background and keyboard prevent interruptions', async () => {
  const a = await app();
  a.route('/mypage');
  await a.ready();
  a.route('/settings');
  a.route('/mypage');
  a.route('/churches');
  a.reward();
  a.route('/');
  a.route('/auth/callback');
  a.route('/mypage');
  a.native.AppState.currentState = 'background';
  a.route('/settings');
  a.native.AppState.currentState = 'active';
  a.route('/mypage');
  a.route('/churches');
  a.route('/');
  a.route('/mypage');
  assert.equal(a.shown.length, 0);
  a.native.Keyboard.isVisible = () => true;
  a.route('/settings');
  a.native.Keyboard.isVisible = () => false;
  a.route('/mypage');
  a.route('/settings');
  a.route('/mypage');
  a.route('/');
  assert.equal(a.shown.length, 0);
  a.route('/churches');
  assert.equal(a.shown.length, 1);
});

test('no fill, timed out requests, expired cards and unmount release inventory safely', async () => {
  const a = await app();
  a.route('/a');
  a.calls[0].reject();
  await flush();
  a.route('/b');
  a.advance(61_000);
  a.route('/c');
  a.calls[1].resolve();
  await a.ready();
  assert.equal(a.calls[1].ad.destroyed, 1);
  a.advance(50 * 60_000);
  a.route('/d');
  assert.equal(a.calls[2].ad.destroyed, 1);
  a.stop();
  await a.ready();
  assert.equal(a.calls[3].ad.destroyed, 1);
  assert.equal(a.shown.length, 0);
});

test('release reuses existing native IDs and defaults with no extra setting', async () => {
  const env = { EXPO_PUBLIC_ADMOB_NATIVE_IOS_UNIT_ID: 'ios-native', EXPO_PUBLIC_ADMOB_NATIVE_ANDROID_UNIT_ID: 'android-native' };
  for (const os of ['ios', 'android']) {
    const a = await app({ os, dev: false, env });
    a.route('/settings');
    assert.equal(a.calls[0].ad.id, os + '-native');
    const fallback = await app({ os, dev: false });
    fallback.route('/settings');
    assert.match(fallback.calls[0].ad.id, /^ca-app-pub-\d+\/\d+$/);
    const shared = await app({ os, dev: false, env: { EXPO_PUBLIC_ADMOB_NATIVE_UNIT_ID: 'shared' } });
    shared.route('/settings');
    assert.equal(shared.calls[0].ad.id, 'shared');
  }
  for (const options of [{ os: 'web' }, { enabled: false }]) {
    const a = await app(options);
    a.route('/a');
    a.route('/b');
    a.route('/c');
    a.route('/d');
    a.route('/e');
    assert.equal(a.calls.length, 0);
    assert.equal(a.shown.length, 0);
  }
});

// Render the shared modal with virtual timers and minimal native primitives.
function renderModal(prepared) {
  const timers = new Map();
  const closed = { current: false };
  let cleanup, seconds, closes = 0;
  const api = {};
  const element = (type, props) => ({ type, props });
  const modules = {
    'react/jsx-runtime': { jsx: element, jsxs: element },
    react: {
      useState(initial) { seconds ??= initial; return [seconds, n => { seconds = n; }]; },
      useEffect(effect) { cleanup ??= effect(); },
      useRef: () => closed,
    },
    'react-native': { Modal: 'modal', Pressable: 'button', ScrollView: 'scroll', Text: 'text', View: 'view' },
    '@/components/ads/ad-native-card': { AdNativeCard: 'card' },
    '@/hooks/use-responsive': { useResponsive: () => ({ scale: n => n, moderateScale: n => n }) },
    '@/utils/i18n': { useI18n: () => ({ t: key => key.endsWith('Locked') ? '{seconds}' : '닫기' }) },
  };
  runInNewContext(modal, {
    exports: api, require: name => modules[name],
    setTimeout(fn, at) { timers.set(at, fn); return at; },
    clearTimeout(id) { timers.delete(id); },
  });
  function find(node, type) {
    if (!node?.props) return;
    if (node.type === type) return node.props;
    for (const child of [node.props.children].flat()) {
      const match = find(child, type);
      if (match) return match;
    }
  }
  return {
    frame(at) {
      for (const [ms, fn] of timers) if (ms <= at) { fn(); timers.delete(ms); }
      const sheet = api.NativeAdModal({ title: '광고', prepared, onClose: () => { closes++; } });
      assert.equal(find(sheet, 'card').prepared, prepared);
      return { button: find(sheet, 'button'), back: sheet.props.onRequestClose };
    },
    count: () => closes,
    unmount() { cleanup(); assert.equal(timers.size, 0); },
  };
}

test('both reward and navigation modals lock the button and system back for exactly 3 seconds', () => {
  for (const ad of [undefined, { ad: {} }]) {
    const ui = renderModal(ad);
    for (const at of [0, 999, 1000, 2000, 2999]) {
      const { button, back } = ui.frame(at);
      assert.equal(button.disabled, true);
      assert.equal(button.children.props.children, String(3 - Math.floor(at / 1000)));
      button.onPress();
      back();
      assert.equal(ui.count(), 0);
    }
    const { button, back } = ui.frame(3000);
    assert.equal(button.disabled, false);
    assert.equal(button.children.props.children, '닫기');
    back();
    button.onPress();
    assert.equal(ui.count(), 1);
    ui.unmount();
  }
  const abandoned = renderModal();
  abandoned.frame(0);
  abandoned.unmount();
});
