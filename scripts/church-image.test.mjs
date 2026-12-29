import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

function load(file, imports) {
  const exports = {};
  const source = readFileSync(new URL('../'+file, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  new Function('exports','require',compiled.outputText)(exports, key => imports[key]);
  return exports;
}

test('the public app manifest excludes storage credentials', () => {
  const values = { EXPO_PUBLIC_AWS_SECRET_ACCESS_KEY: 'test-secret', NEXT_PUBLIC_AWS_ACCESS_KEY_ID: 'test-id' };
  const saved = { ...process.env };
  Object.assign(process.env, values);
  try {
    const config = load('app.config.ts', { './app.json': JSON.parse(readFileSync(new URL('../app.json', import.meta.url),'utf8')) }).default();
    assert.ok(config.extra.eas.projectId);
    assert.doesNotMatch(JSON.stringify(config), /test-secret|test-id|secretAccessKey|accessKeyId/i);
  } finally {
    for (const key in values) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  }
});

test('church covers preserve proportions, retry oversized photos and release every image', async () => {
  const sizes = [];
  let releases = 0;
  const {churchCover} = load('lib/church-image.ts', {
    'expo-image-manipulator': {
      SaveFormat: { JPEG: 'jpeg' },
      ImageManipulator: { manipulate: () => ({
        resize: size => sizes.push(size),
        release: () => releases++,
        renderAsync: async () => ({
          saveAsync: async () => ({ base64: sizes.length === 2 ? 'eA==' : 'a'.repeat(100000) }),
          release: () => releases++,
        })
      }) },
    },
  });
  assert.equal(await churchCover({uri:'photo',width:900,height:1200}),'data:image/jpeg;base64,eA==');
  assert.deepEqual(sizes, [{height:768},{height:512}]);
  assert.equal(releases,4);
  await assert.rejects(churchCover({uri:'photo',width:1200,height:900}),/CHURCH_IMAGE_ENCODING_FAILED/);
  assert.equal(releases,10);
  assert.deepEqual(sizes.at(-1),{width:320});
});
