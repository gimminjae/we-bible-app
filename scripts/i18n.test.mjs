import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = (path) => readFileSync(resolve(root, path), "utf8");
const cache = new Map();
// Run the pure copy helpers without booting Expo or a database.
function load(path) {
  if (!/\.(ts|json)$/.test(path)) path += ".ts";
  if (cache.has(path)) return cache.get(path);
  if (path.endsWith(".json")) return JSON.parse(source(path));
  const exports = {};
  cache.set(path, exports);
  const compiled = ts.transpileModule(source(path), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const require = (name) =>
    load(
      name.startsWith("@/")
        ? name.slice(2)
        : resolve(root, dirname(path), name),
    );
  new Function("exports", "require", compiled.outputText)(exports, require);
  return exports;
}
const { copyFor } = load("utils/copy");
const ko = copyFor("ko"),
  en = copyFor("en");
const { english, englishItems } = load("utils/copy-en");
const { readingErrors, readingError } = load(
  "supabase/functions/_shared/reading/messages",
);
const {
  readingBooks,
  passageLabel,
  storedPassage,
  historyLabel,
  recoveryMessage,
  warning,
} = load("components/church-reading/localize");
test("all community translations preserve value slots and contain English copy", () => {
  const slots = (text) =>
    [
      ...new Set(
        [...text.matchAll(/\{(\d+)(?::[^}]+)?\}/g)].map((match) => match[1]),
      ),
    ].sort();
  for (const [key, value] of Object.entries({
    ...english,
    ...englishItems,
    ...readingErrors,
  })) {
    assert.ok(value.trim() && !/[가-힣]/.test(value), key);
    assert.deepEqual(slots(key), slots(value), key);
  }
  assert.equal(ko("{0}년 {1}월", 2027, 3), "2027년 3월");
  assert.equal(en("{0}년 {1}월", 2027, 3), "Mar 2027");
  assert.equal(en("{0}일 · {1}장", 1, 4), "1 day · 4 chapters");
  assert.equal(en("{0}님, 반가워요!", "하늘 {0}"), "Welcome, 하늘 {0}!");
  assert.equal(en.shortDate("2027-01-02"), "Jan 2");
  assert.equal(ko.weekday("2027-01-02"), "토");
});
test("all 66 books and saved passage references match without changing stored data", () => {
  const books = readingBooks(ko);
  assert.equal(books.length, 66);
  for (const book of books) {
    const ranges = [{ book: book.id, start: 1, end: book.size }];
    const original = passageLabel(ko, ranges);
    const label = passageLabel(en, ranges);
    assert.doesNotMatch(label, /[가-힣]/);
    assert.equal(storedPassage(en, original), label);
    assert.equal(storedPassage(ko, original), original);
  }
  assert.equal(
    storedPassage(en, "창세기 1–3장, 요한복음 4장"),
    "Genesis 1–3, John 4",
  );
  assert.equal(storedPassage(en, "오늘의 기록"), "오늘의 기록");
  const row = { book_id: 1, chapter: 1, end_chapter: 3, delta: -2 };
  assert.equal(historyLabel(en, row), "Genesis 1–3 · −2");
  assert.equal(historyLabel(ko, row), "창세기 1–3장 · 2회 차감");
});
test("the wardrobe translates every item, refunds, and deduction warnings", () => {
  const avatar = source("supabase/functions/_shared/reading/avatar.ts");
  const names = [...avatar.matchAll(/name: "([^"]+)"/g)].map((m) => m[1]);
  assert.ok(names.length >= 87);
  for (const name of names) {
    assert.equal(ko.item(name), name);
    assert.doesNotMatch(en.item(name), /[가-힣]/);
  }
  const items = [
    { name: names[0], cost: 4 },
    { name: names[1], cost: 5 },
  ];
  assert.equal(
    recoveryMessage(en, items),
    "Reclaimed Bee hoodie and 1 more · Refunded 9P",
  );
  assert.doesNotMatch(warning(en), /[가-힣]/);
  assert.match(warning(ko), /포인트/);
});
test("support old server messages, reading errors, and board validation errors", () => {
  const folder = "supabase/functions/church-reading";
  for (const file of [
    ...readdirSync(resolve(root, folder))
      .filter((f) => f.endsWith(".ts"))
      .map((f) => folder + "/" + f),
    "domain/community/validation.ts",
    "lib/church-community.ts",
    "lib/community-bible.ts",
    "supabase/functions/community-attachments/index.ts",
  ]) {
    for (const [, msg] of source(file).matchAll(/"([가-힣][^"\n]*[.)])"/g)) {
      assert.doesNotMatch(en.system(msg), /[가-힣]/, file + " " + msg);
      if (file.startsWith(folder))
        assert.equal(readingError(msg, "en"), en.system(msg));
      assert.equal(ko.system(msg), msg);
    }
  }
  const { rangeLabel } = load("domain/community/validation");
  const range = { book_code: "john", chapter_start: 1, chapter_end: 3 };
  assert.equal(rangeLabel(range, "en"), "John 1–3");
  assert.equal(rangeLabel(range, "ko"), "요한복음 1–3장");
});
