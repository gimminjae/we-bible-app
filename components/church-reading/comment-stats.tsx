import { useCopy } from "@/utils/dom-language";
import { permissions } from "@/supabase/functions/_shared/reading/access";
import {
  countFor,
  unassigned,
} from "@/supabase/functions/_shared/reading/activity";
import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  MessageSquareText,
  RefreshCw,
  Search,
  Users,
  UserRoundCheck,
  UserRoundMinus,
} from "lucide-react";
import type {
  CommentStatsRow,
  Department,
} from "@/supabase/functions/_shared/reading/common";
import { Avatar, Empty, Select, useApp } from "./ui";

export function CommentStatsLink({
  month,
  department,
}: {
  month: number;
  department?: string;
}) {
  const tr = useCopy();
  const {
    go,
    data: { me },
  } = useApp();
  const access = permissions(me);
  if (
    access.statistics === "none" ||
    (department && !access.report(department))
  )
    return null;
  return (
    <button
      className="soft"
      onClick={() => go("/comment-stats", { month, department })}
    >
      <MessageSquareText />
      {tr("묵상 댓글 집계")}
      <ChevronRight />
    </button>
  );
}

export function PeriodOptions({ year }: { year: number }) {
  const tr = useCopy();
  return (
    <>
      <option value="all">{tr("전체 기간")}</option>
      <option value="year">{tr("{0}년 전체", year)}</option>
      {Array.from({ length: 12 }, (_, i) => (
        <option key={i} value={i + 1}>
          {tr("{0}년 {1}월", year, i + 1)}
        </option>
      ))}
    </>
  );
}
function summarize(
  rows: CommentStatsRow[],
  departments: Department[],
  period: string,
  ownOnly: boolean,
  tr: ReturnType<typeof useCopy>,
) {
  const members = rows
    .map((m) => ({
      ...m,
      count: countFor(m, period),
    }))
    .filter((m) => m.active || m.count > 0)
    .sort(
      (a, b) =>
        a.name.localeCompare(b.name, tr.locale) || a.id.localeCompare(b.id),
    );
  function group(
    id: string,
    name: string,
    color: string,
    people: typeof members,
  ) {
    return {
      id,
      name,
      color,
      people,
      total: people.reduce((sum, m) => sum + m.count, 0),
      writers: people.filter((m) => m.count > 0).length,
    };
  }
  const groups = ownOnly
    ? []
    : [group("all", tr("전체 인원"), "var(--green)", members)];
  for (const d of departments) {
    const people = members.filter((m) => m.department_id === d.id);
    if (d.active || people.length)
      groups.push(group(d.id, d.name, d.color, people));
  }
  const others = members.filter((m) => !m.department_id);
  if (others.length)
    groups.push(group(unassigned, tr("미소속"), "#768781", others));
  return groups;
}

export function CommentStats() {
  const tr = useCopy();
  const format = (value: number) => value.toLocaleString(tr.locale);
  const { data: d, view, go, busy, run, reload } = useApp();
  const [period, setPeriod] = useState(String(d.month));
  const [department, setDepartment] = useState(view.department ?? "all");
  const [search, setSearch] = useState("");
  const ownOnly = permissions(d.me).statistics === "department";
  const groups = useMemo(
    () => summarize(d.commentStats, d.departments, period, ownOnly, tr),
    [d.commentStats, d.departments, period, ownOnly, tr],
  );
  const current = groups.find((g) => g.id === department) ?? groups[0];
  if (!current) return <Empty>{tr("조회할 부서가 없습니다.")}</Empty>;
  const people = current.people.filter((m) => m.name.includes(search.trim()));
  const byId = new Map(groups.map((group) => [group.id, group]));
  const month = Number(period) || d.month;
  const periodName =
    period === "all"
      ? tr("전체 기간")
      : period === "year"
        ? tr("{0}년 전체", d.year)
        : tr("{0}년 {1}월", d.year, period);
  return (
    <>
      <button className="link" onClick={() => go("/departments", { month })}>
        <ChevronLeft />
        {tr("부서 현황")}
      </button>
      <div className="between heading flex-wrap">
        <h1>{tr("묵상 댓글 집계")}</h1>
        <div className="flex gap-2 items-center">
          <Select
            aria-label={tr("집계 기간")}
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <PeriodOptions year={d.year} />
          </Select>
          <button
            className="icon"
            aria-label={tr("집계 새로고침")}
            disabled={busy}
            onClick={() => void run(reload)}
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </div>
      <section className="card pad commentSummary" aria-live="polite">
        <h2>
          {current.name} · {periodName}
        </h2>
        <small>
          {tr("미션 날짜와 현재 소속 기준입니다. 삭제된 댓글은 제외합니다.")}
        </small>
        <dl>
          <div>
            <dt>
              <MessageCircle />
              {tr("댓글 수")}
            </dt>
            <dd>
              {format(current.total)}
              {!tr.en && <span>개</span>}
            </dd>
          </div>
          <div>
            <dt>
              <UserRoundCheck />
              {tr("작성 인원")}
            </dt>
            <dd>
              {format(current.writers)}
              {!tr.en && <span>명</span>}
            </dd>
          </div>
          <div>
            <dt>
              <UserRoundMinus />
              {tr("미작성 인원")}
            </dt>
            <dd>
              {format(current.people.length - current.writers)}
              {!tr.en && <span>명</span>}
            </dd>
          </div>
        </dl>
      </section>
      <div className="commentColumns">
        <section className="card pad">
          <h2>
            <Users size={20} />
            {tr("부서별 집계")}
          </h2>
          <div
            className="commentGroups"
            role="group"
            aria-label={tr("집계 대상")}
          >
            {groups.map((group) => (
              <button
                key={group.id}
                aria-pressed={current.id === group.id}
                onClick={() => {
                  setDepartment(group.id);
                  setSearch("");
                }}
              >
                <span
                  className="groupMarker"
                  style={{ backgroundColor: group.color }}
                />
                <span className="grow min-w-0">
                  <b>{group.name}</b>
                  <small>
                    {tr(
                      "{0}명 중 {1}명 작성",
                      group.people.length,
                      group.writers,
                    )}
                  </small>
                </span>
                <b>{tr("{0}개", format(group.total))}</b>
                <ChevronRight size={16} />
              </button>
            ))}
          </div>
        </section>
        <section className="card pad">
          <div className="between flex-wrap">
            <h2>{tr("회원별 댓글 수")}</h2>
            <small>
              {tr("{0} · {1}명 · 이름순", current.name, current.people.length)}
            </small>
          </div>
          <label className="search my-4">
            <Search size={17} />
            <input
              type="search"
              aria-label={tr("회원 이름 검색")}
              placeholder={tr("회원 이름 검색")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <ul className="commentPeople">
            {people.map((m) => {
              const team = byId.get(m.department_id ?? unassigned);
              return (
                <li key={m.id}>
                  <Avatar
                    who={{
                      name: m.name,
                      color: team?.color,
                      avatar: m.avatar,
                    }}
                    size={42}
                  />
                  <div className="grow min-w-0">
                    <b>{m.name}</b>
                    {!m.active && tr(" (비활성)")}
                    <small>{team?.name}</small>
                  </div>
                  <strong className={m.count ? "" : "muted"}>
                    {tr("{0}개", format(m.count))}
                  </strong>
                </li>
              );
            })}
          </ul>
          {!people.length && (
            <Empty>
              {current.people.length
                ? tr("검색 결과가 없습니다.")
                : tr("소속 회원이 없습니다.")}
            </Empty>
          )}
        </section>
      </div>
    </>
  );
}
