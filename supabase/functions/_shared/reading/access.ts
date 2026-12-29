import type { Member, Person } from "./common.ts";

export const scopes = ["role", "none", "department", "all"] as const;
export const switches = ["role", "none", "all"] as const;
export type DataAccess = {
  reading: (typeof scopes)[number];
  statistics: (typeof scopes)[number];
  teams: (typeof switches)[number];
  comments: (typeof switches)[number];
};
export const defaults: DataAccess = {
  reading: "role",
  statistics: "role",
  teams: "role",
  comments: "role",
};

// Personal leaderboards and permission changes are deliberately not delegable.
export const isSuper = (m: Member) => m.admin && m.super_admin;

export function permissions(m: Member) {
  const access = isSuper(m) ? defaults : (m.access ?? defaults);
  const resolve = (
    key: "reading" | "statistics",
    base: "all" | "department" | "none",
  ) => {
    const value = access[key] === "role" ? base : access[key];
    return value === "department" && !m.department_id ? "none" : value;
  };
  const reading = resolve(
    "reading",
    m.admin ? "all" : m.editor ? "department" : "none",
  );
  const statistics = resolve(
    "statistics",
    m.admin || m.editor ? "all" : "none",
  );
  const inScope = (value: typeof reading, id: string | null) =>
    value === "all" ||
    (value === "department" && !!id && id === m.department_id);
  const roster = (id: string | null) => inScope(reading, id);
  return {
    reading,
    statistics,
    comments: access.comments !== "none",
    teams: access.teams !== "none",
    departments: m.admin || reading !== "none" || statistics !== "none",
    roster,
    report: (id: string | null) => inScope(statistics, id),
    sheet: (owner: Pick<Person, "id" | "department_id" | "active">) =>
      m.id === owner.id ||
      ((m.admin || owner.active) && roster(owner.department_id)),
  };
}
