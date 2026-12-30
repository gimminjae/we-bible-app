import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildSchedule,
  mergeSchedule,
  moveBook,
} from "../domain/church/reading-schedule.ts";
import { books } from "../supabase/functions/_shared/reading/common.ts";
import {
  chaptersOf,
  validDay,
} from "../supabase/functions/_shared/reading/plan.ts";

const bible = books.map((book) => book.id);
const annual = {
  year: 2027,
  start: "2027-01-02",
  end: "2027-11-27",
  order: bible,
  daily: "even",
};

test("330 days cover all 1,189 chapters in the requested order, without gaps or repeats", () => {
  for (const order of [bible, [...bible].reverse()]) {
    const result = buildSchedule({ ...annual, order });
    assert.equal(result.error, null);
    const days = Object.values(result.days);
    assert.equal(days.length, 330);
    assert.equal(Object.keys(result.days).at(-1), annual.end);
    assert.ok(
      days.every(
        (ranges) =>
          validDay(ranges) && [3, 4].includes(chaptersOf(ranges).length),
      ),
    );
    assert.deepEqual(
      days.flatMap(chaptersOf).map((chapter) => chapter.key),
      order.flatMap((id) =>
        Array.from(
          { length: books[id - 1].size },
          (_, i) => id + "-" + (i + 1),
        ),
      ),
    );
  }
});

test("manual pace crosses books, includes leap day, and leaves surplus dates untouched", () => {
  const order = [8, 32];
  const result = buildSchedule({
    year: 2028,
    start: "2028-02-28",
    end: "2028-03-10",
    order: moveBook(order, 1, 0),
    daily: 3,
  });
  assert.deepEqual(order, [8, 32]);
  assert.deepEqual(moveBook([1, 2, 3, 4], 0, 3), [2, 3, 4, 1]);
  assert.deepEqual(result.days, {
    "2028-02-28": [{ book: 32, start: 1, end: 3 }],
    "2028-02-29": [
      { book: 32, start: 4, end: 4 },
      { book: 8, start: 1, end: 2 },
    ],
    "2028-03-01": [{ book: 8, start: 3, end: 4 }],
  });
});

test("rejects short periods instead of silently truncating selected books", () => {
  assert.deepEqual(buildSchedule({ ...annual, daily: 3 }), {
    error: "short",
    required: 397,
    available: 330,
    minimum: 4,
  });
  const schedule = buildSchedule({ ...annual, daily: 4 });
  assert.equal(schedule.length, 298);
  assert.deepEqual(Object.values(schedule.days).at(-1), [
    { book: 66, start: 22, end: 22 },
  ]);
});

test("does not create blank days or drop chapters when the daily count exceeds the selection", () => {
  for (const daily of ["even", 10]) {
    const result = buildSchedule({ ...annual, order: [57], daily });
    assert.deepEqual(result.days, {
      "2027-01-02": [{ book: 57, start: 1, end: 1 }],
    });
  }
  const oneDay = buildSchedule({ ...annual, end: annual.start });
  assert.equal(oneDay.days[annual.start].length, 66);
  assert.ok(validDay(oneDay.days[annual.start]));
});

test("guards against invalid dates, different years, duplicate books and invalid pace", () => {
  for (const start of [
    "",
    "2027-02-29",
    "2027-12-01",
    "2026-12-01",
    "2027-1-1",
  ]) {
    assert.equal(buildSchedule({ ...annual, start }).error, "dates");
  }
  assert.equal(buildSchedule({ ...annual, end: "2028-01-01" }).error, "dates");
  for (const order of [[], [1, 1], [0], [1.5], [67]]) {
    assert.equal(buildSchedule({ ...annual, order }).error, "books");
  }
  for (const daily of [NaN, Infinity, 0, -1, 1.5]) {
    assert.equal(buildSchedule({ ...annual, daily }).error, "daily");
  }
});

test("merges only the generated dates and highlights changed readings, including order", () => {
  const before = {
    "2027-01-01": [{ book: 1, start: 1, end: 1 }],
    "2027-01-02": [{ book: 8, start: 1, end: 4 }],
    "2027-01-03": [
      { book: 32, start: 1, end: 1 },
      { book: 8, start: 1, end: 1 },
    ],
    "2027-01-08": [{ book: 19, start: 1, end: 5 }],
  };
  const snapshot = structuredClone(before);
  const generated = {
    "2027-01-02": [{ end: 4, book: 8, start: 1 }],
    "2027-01-03": [...before["2027-01-03"]].reverse(),
    "2027-01-04": [{ book: 32, start: 2, end: 4 }],
  };
  const merged = mergeSchedule(before, generated);
  assert.deepEqual([...merged.changed], ["2027-01-03"]);
  assert.equal(merged.added, 1);
  assert.deepEqual(merged.days, { ...snapshot, ...generated });
  assert.deepEqual(before, snapshot);
});
