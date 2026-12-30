import { books } from "../../supabase/functions/_shared/reading/common.ts";
import type {
  Passage,
  PlanDays,
} from "../../supabase/functions/_shared/reading/plan.ts";

type ScheduleOptions = {
  year: number;
  start: string;
  end: string;
  order: number[];
  daily: number | "even";
};

const dayMs = 86_400_000;

// Calendar dates have no time of day. Use UTC throughout, including on DST boundaries.
function calendarDay(year: number, date: string) {
  const time = Date.parse(date + "T00:00:00Z");
  return date.startsWith(year + "-") &&
    Number.isFinite(time) &&
    new Date(time).toISOString().slice(0, 10) === date
    ? time
    : NaN;
}

export function moveBook(order: number[], from: number, to: number) {
  if (
    from === to ||
    from < 0 ||
    from >= order.length ||
    to < 0 ||
    to >= order.length
  )
    return order;
  const next = [...order];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export function buildSchedule({
  year,
  start,
  end,
  order,
  daily,
}: ScheduleOptions) {
  const first = calendarDay(year, start);
  const available = (calendarDay(year, end) - first) / dayMs + 1;
  if (!(available > 0)) return { error: "dates" } as const;
  if (
    !order.length ||
    new Set(order).size !== order.length ||
    order.some((id) => !Number.isInteger(id) || !books[id - 1])
  )
    return { error: "books" } as const;
  const total = order.reduce((sum, id) => sum + books[id - 1].size, 0);
  if (daily !== "even" && (!Number.isSafeInteger(daily) || daily < 1))
    return { error: "daily" } as const;
  const length =
    daily === "even" ? Math.min(total, available) : Math.ceil(total / daily);
  if (length > available)
    return {
      error: "short",
      required: length,
      available,
      minimum: Math.ceil(total / available),
    } as const;

  const days: PlanDays = {};
  let index = 0,
    chapter = 1,
    assigned = 0;
  for (let i = 0; i < length; i++) {
    const date = new Date(first + i * dayMs).toISOString().slice(0, 10);
    // Cumulative targets spread the extra chapters over the entire period.
    const target =
      daily === "even"
        ? Math.floor(((i + 1) * total) / length)
        : i === length - 1
          ? total
          : assigned + daily;
    const ranges: Passage[] = [];
    while (assigned < target) {
      const book = order[index];
      const size = books[book - 1].size;
      const count = Math.min(size - chapter + 1, target - assigned);
      ranges.push({ book, start: chapter, end: chapter + count - 1 });
      assigned += count;
      chapter += count;
      if (chapter > size) {
        index++;
        chapter = 1;
      }
    }
    days[date] = ranges;
  }
  return { error: null, days, available, length, total } as const;
}

// Only generated dates are eligible for replacement. Never delete an existing date.
export function mergeSchedule(existing: PlanDays, generated: PlanDays) {
  const changed = new Set<string>();
  let added = 0;
  for (const [date, ranges] of Object.entries(generated)) {
    const old = existing[date];
    if (!old) added++;
    else if (
      old.length !== ranges.length ||
      ranges.some(
        ({ book, start, end }, i) =>
          book !== old[i].book || start !== old[i].start || end !== old[i].end,
      )
    )
      changed.add(date);
  }
  return { days: { ...existing, ...generated }, changed, added };
}
