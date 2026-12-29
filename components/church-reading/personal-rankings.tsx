import { useCopy } from "@/utils/dom-language";
import { useMemo, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import { isSuper } from "@/supabase/functions/_shared/reading/access";
import {
  standings,
  unassigned,
} from "@/supabase/functions/_shared/reading/activity";
import { PeriodOptions } from "./comment-stats";
import { Avatar, Empty, Select, useApp } from "./ui";

export function PersonalLink() {
  const tr = useCopy();
  const { go, data: d } = useApp();
  if (!isSuper(d.me)) return null;
  return (
    <button
      className="soft"
      onClick={() => go("/personal-rankings", { month: d.month })}
    >
      <Trophy size={18} />
      {tr("개인별 순위")}
      <ChevronRight size={16} />
    </button>
  );
}

export function PersonalRankings() {
  const tr = useCopy();
  const { data: d, go, busy, run, reload } = useApp();
  const [metric, setMetric] = useState<"chapters" | "comments">("chapters");
  const [period, setPeriod] = useState(String(d.month));
  const [dept, setDept] = useState("all");
  const [search, setSearch] = useState("");
  const teams = new Map(d.departments.map((t) => [t.id, t]));
  const group = dept === unassigned || teams.has(dept) ? dept : "all";
  const rows = useMemo(
    () => standings(d.personalRankings, metric, period, group),
    [d.personalRankings, metric, period, group],
  );
  const filtered = rows.filter((m) => m.name.includes(search.trim()));
  const chapters = metric === "chapters";
  const format = (n: number) =>
    tr(chapters ? "{0}장" : "{0}개", n.toLocaleString(tr.locale));
  const total = rows.reduce((n, m) => n + m.score, 0);
  return (
    <div className="personalBoard">
      <div className="between">
        <button
          className="link"
          onClick={() => go("/rankings", { month: Number(period) || d.month })}
        >
          <ChevronLeft /> {tr("부서 순위")}
        </button>
        <small className="flex items-center gap-1">
          <ShieldCheck size={16} />
          {tr("슈퍼 관리자 전용")}
        </small>
      </div>
      <div className="between heading">
        <h1>{tr("개인별 순위")}</h1>
        <button
          className="icon"
          aria-label={tr("개인별 순위 새로고침")}
          disabled={busy}
          onClick={() => void run(reload)}
        >
          <RefreshCw size={18} />
        </button>
      </div>
      <div className="tabs" role="group" aria-label={tr("순위 기준")}>
        <button aria-pressed={chapters} onClick={() => setMetric("chapters")}>
          <BookOpen size={18} />
          {tr("읽은 장수")}
        </button>
        <button aria-pressed={!chapters} onClick={() => setMetric("comments")}>
          <MessageCircle size={18} />
          {tr("묵상 댓글")}
        </button>
      </div>
      <div className="filters">
        <Select
          aria-label={tr("순위 기간")}
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <PeriodOptions year={d.year} />
        </Select>
        <Select
          aria-label={tr("순위 부서")}
          value={group}
          onChange={(e) => setDept(e.target.value)}
        >
          <option value="all">{tr("전체 인원")}</option>
          {d.departments.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
          {d.personalRankings.some((m) => !m.department_id) && (
            <option value={unassigned}>{tr("미소속")}</option>
          )}
        </Select>
      </div>
      <section className="card pad">
        <div className="between flex-wrap" aria-live="polite">
          <h2>{chapters ? tr("읽은 장수 순위") : tr("묵상 댓글 순위")}</h2>
          <b className="boardTotal">
            {tr("{0}명 · 총 {1}", rows.length, format(total))}
          </b>
        </div>
        <small>
          {chapters
            ? tr("읽은 날짜 기준으로 재독을 포함하고 차감한 장은 뺍니다.")
            : tr("미션 날짜 기준으로 삭제된 댓글은 제외합니다.")}
        </small>
        <small>
          {tr(
            "현재 소속 기준이며 같은 수는 공동 순위입니다. 기록이 있는 회원만 표시합니다.",
          )}
        </small>
        <label className="search mt-4 mb-2">
          <Search size={17} />
          <input
            type="search"
            aria-label={tr("순위에서 회원 검색")}
            placeholder={tr("회원 이름으로 순위 찾기")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <ul className="commentPeople">
          {filtered.map((m) => {
            const team = teams.get(m.department_id ?? "");
            return (
              <li key={m.id}>
                <b className="rankBadge" data-rank={m.rank}>
                  {tr("{0}위", m.rank)}
                </b>
                <Avatar
                  who={{ name: m.name, avatar: m.avatar, color: team?.color }}
                  size={42}
                />
                <div className="grow min-w-0">
                  <div className="between">
                    <b>
                      {m.name}
                      {!m.active && tr(" (비활성)")}
                    </b>
                    <strong>{format(m.score)}</strong>
                  </div>
                  <small>{team?.name ?? tr("미소속")}</small>
                  <div className="bar" aria-hidden="true">
                    <div
                      style={{
                        width: (100 * m.score) / rows[0].score + "%",
                        background: team?.color,
                      }}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        {!filtered.length && (
          <Empty>
            {!rows.length
              ? tr("이 기간에 집계할 기록이 없습니다.")
              : tr("검색 결과가 없습니다.")}
          </Empty>
        )}
      </section>
    </div>
  );
}
