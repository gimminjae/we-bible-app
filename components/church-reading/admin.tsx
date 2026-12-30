import { auditBook } from "./localize";
import { useCopy } from "@/utils/dom-language";
import {
  permissions,
  isSuper,
} from "@/supabase/functions/_shared/reading/access";
import { AccessButton, dataLabels, scopeLabels } from "./member-access";
import { PersonalLink } from "./personal-rankings";
import { Credit } from "./wardrobe";
import { balance } from "@/supabase/functions/_shared/reading/avatar";
import { useState } from "react";
import {
  Sparkles,
  Settings2,
  CalendarDays,
  Users,
  History,
  PenLine,
  BookOpen,
  Search,
  ChevronRight,
} from "lucide-react";
import {
  chapterRuns,
  rangeLabel,
  currentYear,
  type Dashboard,
  type Audit,
} from "@/supabase/functions/_shared/reading/common";
import {
  useApp,
  Title,
  Photo,
  Avatar,
  Select,
  Toggle,
  Empty,
  Reflection,
} from "./ui";
export function Logs() {
  const tr = useCopy();
  const { data: d, go, view } = useApp();
  const [query, set] = useState("");
  const page = view.logPage || 0;
  const labels: Record<string, string> = {
    ...Object.fromEntries(
      Object.entries(dataLabels).map(([key, label]) => [key, tr(label)]),
    ),
    alias: tr("표시 이름"),
    assigned_editor: tr("임원"),
    assigned_admin: tr("읽기 관리자"),
    enabled: tr("참여"),
    manual_department: tr("부서 별도 설정"),
    year: tr("연도"),
    sheet: tr("읽기표"),
    book: tr("성경"),
    chapters: tr("장"),
    times: tr("차감 횟수"),
    reads: tr("읽은 횟수"),
    chapter: tr("장"),
    date: tr("날짜"),
    before: tr("변경 전"),
    after: tr("변경 후"),
    name: tr("이름"),
    archived: tr("보관"),
    closed: tr("마감"),
    active: tr("활성"),
    admin: tr("관리자"),
    editor: tr("임원"),
    revokedItems: tr("회수한 아이템"),
    randomCost: tr("랜덤 사용 포인트"),
    restoredPoints: tr("복원 포인트"),
    balance: tr("잔액"),
    deletedDates: tr("삭제한 날짜"),
    department: tr("부서"),
    group_id: tr("집계 부서"),
    department_id: tr("소속"),
    ranking_department_id: tr("집계 부서"),
    included: tr("집계 포함"),
    color: tr("색상"),
    login_name: tr("로그인 이름"),
    login: tr("로그인 이름"),
  };
  function describe(row: Audit["detail"]): string {
    return Object.entries(row)
      .filter(([k]) => labels[k])
      .map(([k, v]) => {
        const desc =
          Object.hasOwn(dataLabels, k) && typeof v === "string"
            ? tr(scopeLabels[v as keyof typeof scopeLabels] ?? "없음")
            : typeof v === "boolean"
              ? v
                ? tr("예")
                : tr("아니요")
              : Array.isArray(v)
                ? k === "chapters" && v.every(Number.isInteger)
                  ? chapterRuns(v)
                      .map((r) => rangeLabel(r.start, r.end))
                      .join(", ")
                  : v.join(", ")
                : v && typeof v === "object"
                  ? describe(v as Audit["detail"])
                  : (d.departments.find((t) => t.id === v)?.name ??
                    v ??
                    tr("없음"));
        const value =
          k === "book" && typeof desc === "string"
            ? auditBook(tr, desc)
            : k === "revokedItems" && Array.isArray(v)
              ? v.map((name) => tr.item(String(name))).join(", ")
              : desc;
        return labels[k] + " " + value;
      })
      .join(" · ");
  }
  return (
    <section className="card pad mt-5">
      <h2>
        <History size={19} />
        {tr("변경 이력")}
      </h2>
      <label className="search my-4">
        <Search size={18} />
        <input
          type="search"
          aria-label={tr("변경 이력 검색")}
          placeholder={
            view.path === "/me"
              ? tr("이 페이지에서 날짜, 작업, 묵상 검색")
              : tr("이 페이지에서 이름, 날짜, 작업 검색")
          }
          value={query}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {d.logs
        .filter((l) =>
          [
            l.actor,
            l.target,
            tr.system(l.action),
            l.time,
            l.reason,
            l.reflection,
          ]
            .join(" ")
            .includes(query),
        )
        .map((l) => (
          <div key={l.id} className="log">
            <div className="flex items-center gap-2.5">
              <Avatar
                who={{
                  name: l.actor === "탈퇴한 회원" ? tr("탈퇴한 회원") : l.actor,
                  avatar: l.avatar,
                }}
                size={36}
              />
              <div className="min-w-0">
                <b>
                  {tr.system(l.action)} ·{" "}
                  {l.target === "공동체" ? tr("공동체") : l.target}
                </b>
                <small>
                  {l.time} ·{" "}
                  {l.actor === "탈퇴한 회원" ? tr("탈퇴한 회원") : l.actor}
                </small>
              </div>
            </div>
            <p>{describe(l.detail)}</p>
            {l.reason && <p>{tr("사유　{0}", l.reason)}</p>}
            {l.reflection && (
              <div className="mt-3">
                <Reflection text={l.reflection} />
              </div>
            )}
          </div>
        ))}
      {!d.logs.length && <Empty>{tr("변경 이력이 없습니다.")}</Empty>}
      {(page > 0 || d.logs.length === 100) && (
        <div className="between">
          <button
            className="soft"
            disabled={!page}
            onClick={() => go(view.path, { ...view, logPage: page - 1 })}
          >
            {tr("이전")}
          </button>
          {page + 1}
          <button
            className="soft"
            disabled={d.logs.length < 100}
            onClick={() => go(view.path, { ...view, logPage: page + 1 })}
          >
            {tr("다음")}
          </button>
        </div>
      )}
    </section>
  );
}
export function Profile() {
  const tr = useCopy();
  const { data: d, exit, go, openSection } = useApp();
  const me = d.me;
  return (
    <>
      <Title title={tr("내 정보")} />
      <div className="card pad profileCard">
        <div className="profileIdentity">
          <button
            type="button"
            className="profilePortrait"
            aria-label={tr("내 아바타 편집")}
            onClick={() => go("/avatar")}
          >
            <Avatar who={me} size={112} />
            <span>
              <Sparkles size={17} />
            </span>
          </button>
          <div className="min-w-0">
            <h2>{me.name}</h2>
            <p className="muted mt-1">
              {d.departments.find((t) => t.id === me.department_id)?.name ||
                tr("미배정")}{" "}
              ·{" "}
              {me.super_admin
                ? tr("슈퍼 관리자")
                : me.admin
                  ? tr("관리자")
                  : me.editor
                    ? tr("임원")
                    : tr("일반 회원")}
            </p>
            <small>{tr("위바이블　{0}", me.login_name)}</small>
          </div>
        </div>
        <button
          className="listrow profileWardrobe"
          aria-label={tr("아바타 꾸미기")}
          onClick={() => go("/avatar")}
        >
          <Sparkles size={18} />
          <b className="grow">{tr("아바타 꾸미기")}</b>
          {d.wallet && <Credit n={balance(d.wallet)} />}
          <ChevronRight />
        </button>
        <Photo who={me} />
        {me.admin && (
          <button className="listrow" onClick={() => go("/admin")}>
            <Users size={18} />
            <b className="grow">{tr("성경읽기 관리")}</b>
            <ChevronRight />
          </button>
        )}
        <button className="listrow" onClick={() => openSection("members")}>
          <Users size={18} />
          <b className="grow">{tr("공동체 정보 · 회원")}</b>
          <ChevronRight />
        </button>
        <button className="listrow" onClick={exit}>
          <Settings2 size={18} />
          {tr.en ? "Account settings" : "계정 설정"}
        </button>
      </div>
      <Logs />
    </>
  );
}
type Managed = Dashboard["members"][number];
function DepartmentSelect({
  selected,
  all = false,
}: {
  selected?: string | null;
  all?: boolean;
}) {
  const tr = useCopy();
  const { data: d } = useApp();
  return (
    <Select name="department" defaultValue={selected || ""}>
      <option value="">{tr("미배정")}</option>
      {d.departments
        .filter((t) => all || t.active || t.id === selected)
        .map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
    </Select>
  );
}
export function Admin() {
  const tr = useCopy();
  const { data: d, save, open, go, view, openSection } = useApp();
  const [search, set] = useState("");
  const tab = view.all || "members";
  function member(m: Managed) {
    open({
      title: tr("성경읽기 회원 설정"),
      content: (
        <>
          <p>{tr("{0} · 위바이블 공동체 계정", m.login_name)}</p>
          <label>
            {tr("읽기표 표시 이름")}
            <input
              name="alias"
              placeholder={m.login_name}
              maxLength={60}
              defaultValue={m.name === m.login_name ? "" : m.name}
            />
          </label>
          <label>
            {tr("성경읽기 부서")}
            <Select
              name="department"
              defaultValue={
                m.manual_department ? (m.department_id ?? "") : "team"
              }
            >
              <option value="team">{tr("공동체 팀 자동 연동")}</option>
              <option value="">{tr("미배정")}</option>
              {d.departments
                .filter((t) => t.active)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
            </Select>
          </label>
          {!m.super_admin && (
            <Toggle name="active" checked={m.active}>
              {tr("성경읽기 참여")}
            </Toggle>
          )}
          <Toggle name="editor" checked={m.assigned_editor}>
            {tr("부서 임원 추가 지정")}
          </Toggle>
          {m.team_leader && (
            <small>{tr("연동된 팀의 팀장에게 임원 권한이 있습니다.")}</small>
          )}
          {d.me.super_admin && m.church_role === "member" && (
            <Toggle name="admin" checked={m.assigned_admin}>
              {tr("성경읽기 관리자")}
            </Toggle>
          )}
          <small>
            {tr(
              "가입 승인과 대표·부관리자 지정은 공동체 회원 화면에서 할 수 있습니다. 부서 변경 시 추가 임원 지정이 해제되고 다음 달부터 새 부서에 합산됩니다.",
            )}
          </small>
        </>
      ),
      onSubmit: (f) =>
        save({
          type: "editMember",
          id: m.id,
          alias: f.alias.trim() || null,
          department: f.department === "team" ? null : f.department || null,
          manual: f.department !== "team",
          active: m.super_admin || !!f.active,
          editor: !!f.editor,
          admin: !!f.admin,
        }),
    });
  }
  function participation(m: Managed) {
    open({
      title: d.year + tr("년 집계 · ") + m.name,
      reason: true,
      content: (
        <>
          <label>
            {tr("다음 달부터 적용할 집계 부서")}
            <DepartmentSelect all selected={m.group_id} />
          </label>
          <Toggle name="included" checked={!!m.included}>
            {tr("올해의 부서별 월간 합계에 포함")}
          </Toggle>
        </>
      ),
      onSubmit: (f) =>
        save(
          {
            type: "participation",
            year: d.year,
            id: m.id,
            department: f.department || null,
            included: !!f.included,
          },
          f.reason,
        ),
    });
  }
  return (
    <>
      <Title title={tr("관리")}>
        {d.me.church_role === "super_admin" && (
          <button className="chip" onClick={() => openSection("accounts")}>
            {tr.en ? "Accounts" : "계정 발급"} <ChevronRight size={15} />
          </button>
        )}
        {d.me.church_role !== "member" && (
          <button className="chip" onClick={() => openSection("members")}>
            <Users size={16} /> {tr.en ? "Members" : "회원 관리"} <ChevronRight size={15} />
          </button>
        )}
      </Title>
      <div className="tabs">
        {[
          ["members", tr("회원")],
          ["years", tr("연도")],
          ["1", tr("변경 이력")],
        ].map(([key, label]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            onClick={() => go("/admin", { all: key })}
          >
            {label}
          </button>
        ))}
      </div>
      {isSuper(d.me) && tab === "members" && (
        <div className="mt-4 flex justify-end">
          <PersonalLink />
        </div>
      )}
      {tab === "1" ? (
        <Logs />
      ) : tab === "years" ? (
        <section className="card pad mt-5">
          <div className="between">
            <h2>
              <CalendarDays />
              {tr("연도 관리")}
            </h2>
            <button
              className="soft"
              onClick={() =>
                open({
                  title: tr("연도 개설"),
                  content: (
                    <>
                      <label>
                        {tr("연도")}
                        <input
                          type="number"
                          required
                          name="year"
                          min="2000"
                          max="2100"
                          defaultValue={Math.max(
                            currentYear(),
                            d.years[0].year + 1,
                          )}
                        />
                      </label>
                      <p className="muted">
                        {tr("활동 회원마다 기본 읽기표가 만들어집니다.")}
                      </p>
                    </>
                  ),
                  onSubmit: async (f) => {
                    await save({ type: "year", year: +f.year, closed: false });
                    go("/admin", { all: "years", year: +f.year });
                  },
                })
              }
            >
              {tr("연도 개설")}
            </button>
          </div>
          {d.years.map((y) => (
            <div className="listrow" key={y.year}>
              <b className="grow">
                {tr("{0}년 ·", y.year)} {y.closed ? tr("마감") : tr("진행 중")}
              </b>
              <button
                className="soft"
                onClick={() =>
                  open({
                    title: y.closed ? tr("연도 다시 열기") : tr("연도 마감"),
                    content: (
                      <p>
                        {y.closed
                          ? tr(
                              "{0}년 기록을 다시 수정할 수 있도록 허용합니다.",
                              y.year,
                            )
                          : tr(
                              "{0}년 기록을 마감하면 전체 관리자만 정정할 수 있습니다.",
                              y.year,
                            )}
                      </p>
                    ),
                    reason: true,
                    onSubmit: (f) =>
                      save(
                        { type: "year", year: y.year, closed: !y.closed },
                        f.reason,
                      ),
                  })
                }
              >
                {y.closed ? tr("다시 열기") : tr("마감")}
              </button>
            </div>
          ))}
        </section>
      ) : (
        <section className="card pad mt-5">
          <div className="between flex-wrap gap-3">
            <h2>
              <Users size={19} />
              {tr("회원 {0}명", d.members.length)}
            </h2>
            <label className="search">
              <Search size={18} />
              <input
                type="search"
                aria-label={tr("회원 검색")}
                placeholder={tr("회원 이름 검색")}
                value={search}
                onChange={(e) => set(e.target.value)}
              />
            </label>
          </div>
          {d.members
            .filter((m) =>
              (m.name + " " + m.login_name).includes(search.trim()),
            )
            .map((m) => (
              <div className="listrow managed" key={m.id}>
                <Avatar who={m} />
                <div className="grow">
                  <b>{m.name}</b>
                  <small>
                    {m.login_name !== m.name ? m.login_name + " · " : ""}
                    {d.departments.find((t) => t.id === m.department_id)
                      ?.name || tr("미배정")}
                    {m.super_admin
                      ? tr(" · 슈퍼 관리자")
                      : m.admin
                        ? tr(" · 관리자")
                        : ""}
                    {m.editor ? tr(" · 임원") : ""}
                    {m.active ? "" : tr(" · 비활성")}
                  </small>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {m.included !== null && (
                    <>
                      {permissions(d.me).sheet(m) && (
                        <button
                          className="soft"
                          onClick={() => go("/reading", { member: m.id })}
                        >
                          <BookOpen />
                          {tr("읽기표")}
                        </button>
                      )}
                      <button className="soft" onClick={() => participation(m)}>
                        {tr("연간 집계")}
                      </button>
                    </>
                  )}
                  <AccessButton member={m} />
                  {(d.me.super_admin || !m.admin) && (
                    <button className="soft" onClick={() => member(m)}>
                      <PenLine />
                      {tr("수정")}
                    </button>
                  )}
                </div>
              </div>
            ))}
        </section>
      )}
    </>
  );
}
