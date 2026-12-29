import { ranks, type CommentStatsRow, type PersonalRow } from "./common.ts";

export const unassigned = "unassigned";
export function countFor(
  row: Pick<CommentStatsRow, "total" | "months">,
  period: string,
) {
  if (period === "all") return row.total;
  if (period === "year")
    return Object.values(row.months).reduce((sum, n) => sum + n, 0);
  return row.months[period] ?? 0;
}
export function standings(
  rows: PersonalRow[],
  metric: "chapters" | "comments",
  period: string,
  department: string,
) {
  const people = rows
    .filter(
      (m) =>
        department === "all" || (m.department_id ?? unassigned) === department,
    )
    .map((m) => ({
      ...m,
      score: countFor(metric === "chapters" ? m.chapters : m, period),
    }))
    .filter((m) => m.score > 0);
  return ranks(
    people,
    (m) => m.score,
    (m) => m.name,
  );
}
