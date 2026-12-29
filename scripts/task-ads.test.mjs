import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

async function compile(file) {
  const source = await readFile(new URL('../lib/' + file + '.ts', import.meta.url), 'utf8');
  return ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
}

const policy = {};
runInNewContext(await compile('task-ad-policy'), { exports: policy });
const { TaskAdPolicy, hasNewReading } = policy;
const source = await compile('task-ads');
const minute = 60_000;
const start = Date.UTC(2026, 11, 28, 23, 30);

test('only increases in chapter counts mark reading progress', () => {
  assert.equal(hasNewReading([[1, 3]], [[1, 3]]), false);
  assert.equal(hasNewReading([[1, 3]], [[0, 2]]), false);
  assert.equal(hasNewReading([[1, 3]], [[2, 3]]), true);
  assert.equal(hasNewReading([], [[], [1]]), true);
});

test('first completion and rapid double taps never show an ad', () => {
  const ads = new TaskAdPolicy(start, null);
  assert.equal(ads.complete(start + 3 * minute, true), 'skip');
  assert.equal(ads.complete(start + 3 * minute + 200, true), 'skip');
  assert.equal(ads.complete(start + 4 * minute, true), 'show');
  assert.equal(ads.complete(start + 5 * minute, true), 'skip');
});

test('cooldown and rolling 24h limit survive midnight and restart', () => {
  const ads = new TaskAdPolicy(start, null);
  assert.equal(ads.complete(start, false), 'preload');
  assert.equal(ads.complete(start + minute, true), 'skip');
  assert.equal(ads.complete(start + 2 * minute, true), 'show');
  const next = new TaskAdPolicy(start + 5 * minute, ads.serialize());
  assert.equal(next.complete(start + 31 * minute, false), 'skip');
  assert.equal(next.complete(start + 32 * minute, false), 'preload');
  assert.equal(next.complete(start + 33 * minute, true), 'show');
  const again = new TaskAdPolicy(start + 70 * minute, next.serialize());
  assert.equal(again.complete(start + 24 * 60 * minute, false), 'skip');
  assert.equal(again.complete(start + (24 * 60 + 2) * minute, false), 'preload');
  assert.equal(again.complete(start + (24 * 60 + 3) * minute, true), 'show');
});

function harness({ os = 'ios', dev = true, env = {}, failedShow = false } = {}) {
  const calls = [];
  let now = start;
  let change;
  let snapshot;
  const native = {
    Platform: { OS: os },
    Keyboard: { isVisible: () => false },
    AppState: {
      currentState: 'active',
      addEventListener: (_, handler) => {
        change = handler;
        return { remove: () => { change = null; } };
      },
    },
  };
  const sdk = {
    TestIds: { INTERSTITIAL: 'test-id' },
    AdEventType: { LOADED: 'loaded', ERROR: 'error', CLOSED: 'closed' },
    InterstitialAd: {
      createForAdRequest(id, options) {
        const events = {};
        const ad = {
          id, options, shows: 0, loaded: false,
          addAdEventListener: (type, callback) => { events[type] = callback; },
          removeAllListeners: () => { for (const key of Object.keys(events)) delete events[key]; },
          load: () => calls.push(ad),
          send: type => {
            ad.loaded = type === 'loaded';
            events[type]?.();
          },
          show: async () => {
            ad.shows++;
            if (failedShow) throw new Error('No presentation context');
          },
        };
        return ad;
      },
    },
  };

  const api = {};
  const modules = {
    'react-native': native,
    './task-ad-policy': policy,
    'expo-sqlite/kv-store': { Storage: {
      getItemSync: () => snapshot,
      setItemAsync: async (_, value) => { snapshot = value; },
    } },
  };
  runInNewContext(source, {
    exports: api, __DEV__: dev, process: { env },
    Date: { now: () => now }, require: name => modules[name],
  });
  const stop = api.startTaskAds(sdk);
  return {
    calls, native, stop, pause: api.pauseTaskAds,
    task: minutes => { now = start + minutes * minute; api.finishTask(); },
    state: status => { native.AppState.currentState = status; change?.(status); },
    saved: () => snapshot,
  };
}

test('no ad on launch, while entering text, in background, at load or immediately on resume', () => {
  const app = harness();
  assert.equal(app.calls.length, 0);
  app.native.Keyboard.isVisible = () => true;
  app.task(3);
  app.native.Keyboard.isVisible = () => false;
  app.state('background');
  app.task(4);
  assert.equal(app.calls.length, 0);
  app.state('active');
  app.task(4.1);
  app.task(4.4);
  assert.equal(app.calls.length, 1);
  const [ad] = app.calls;
  assert.equal(ad.id, 'test-id');
  assert.equal(ad.options.requestNonPersonalizedAdsOnly, true);
  ad.send('loaded');
  app.task(5);
  assert.equal(ad.shows, 0);
  app.task(6.1);
  app.task(7);
  assert.equal(ad.shows, 1);
  ad.send('closed');
  app.task(36);
  assert.equal(app.calls.length, 1);
  app.stop();
  app.task(99);
  assert.equal(app.calls.length, 1);
});

test('reward ads reset the count and suppress interstitials for 30 minutes', () => {
  const app = harness();
  app.task(3);
  const [ad] = app.calls;
  ad.send('loaded');
  app.pause();
  app.task(32);
  app.task(33);
  assert.equal(ad.shows, 0);
  app.task(34);
  assert.equal(ad.shows, 1);
});

test('load errors, expired inventory and presentation failure never delay or retry a transition', async () => {
  const app = harness({ failedShow: true });
  app.task(1);
  app.calls[0].send('error');
  app.task(3);
  app.calls[1].send('loaded');
  app.task(54);
  assert.equal(app.calls[1].shows, 0);
  app.calls[2].send('loaded');
  app.task(56);
  await new Promise(resolve => setImmediate(resolve));
  app.task(57);
  assert.equal(app.calls[2].shows, 1);
  assert.equal(app.calls.length, 3);
  assert.equal(JSON.parse(app.saved()).attempts.length, 1);
});

test('only matching interstitial unit IDs are enabled for release builds', () => {
  const env = {
    EXPO_PUBLIC_ADMOB_INTERSTITIAL_IOS_UNIT_ID: 'ca-app-pub-1234567890123456/1122334455',
    EXPO_PUBLIC_ADMOB_INTERSTITIAL_ANDROID_UNIT_ID: 'ca-app-pub-1234567890123456/5544332211',
  };
  for (const os of ['android', 'ios']) {
    const app = harness({ os, dev: false, env });
    app.task(3);
    assert.equal(app.calls[0].id, env['EXPO_PUBLIC_ADMOB_INTERSTITIAL_' + os.toUpperCase() + '_UNIT_ID']);
  }
  for (const config of [{ os: 'web' }, { dev: false }, { dev: false, env: { EXPO_PUBLIC_ADMOB_INTERSTITIAL_IOS_UNIT_ID: 'bad' } }]) {
    const app = harness(config);
    app.task(4);
    assert.equal(app.calls.length, 0);
  }
});

test('saved progress counts once on exit and never carries over to another visit', async () => {
  const hooks = {};
  let active = true;
  let back = 0;
  let completions = 0;
  let blur;
  const modules = {
    react: { useCallback: fn => fn, useRef: value => ({ current: value }) },
    'expo-router': {
      useNavigation: () => ({ isFocused: () => active }),
      useRouter: () => ({ canGoBack: () => true, back: () => back++ }),
      useFocusEffect: fn => { blur = fn(); },
    },
    '@/lib/task-ads': { finishTask: () => completions++ },
  };
  runInNewContext(await compile('../hooks/use-task-ad'), {
    exports: hooks,
    require: name => modules[name],
  });
  const visit = hooks.useReadingExit('plan');
  visit.leave();
  assert.equal(completions, 0);
  visit.recorded();
  visit.recorded();
  assert.equal(completions, 0);
  visit.leave();
  visit.leave();
  assert.equal(completions, 1);
  visit.recorded();
  blur();
  active = false;
  visit.recorded();
  active = true;
  visit.leave();
  assert.equal(completions, 1);
  assert.equal(back, 4);
});
