import { historyLabel, passageLabel, sheetName } from "./localize";
import { useCopy } from "@/utils/dom-language";
import { permissions } from "@/supabase/functions/_shared/reading/access";
import { PersonalLink } from "./personal-rankings";
import { WardrobeLink } from "./wardrobe";
import { CommentStatsLink } from "./comment-stats";
import {
  BookOpen,
  Sprout,
  Bookmark,
  Goal,
  UserRound,
  UserRoundPlus,
  CalendarDays,
  MessageCircle,
  MessagesSquare,
  HeartHandshake,
  UsersRound,
  ChevronRight,
  Users,
  PenLine,
  Plus,
  ChevronLeft,
  ChartNoAxesColumn,
} from "lucide-react";
import {
  percent,
  type Department,
  type Stats,
  type Team,
  today,
} from "@/supabase/functions/_shared/reading/common";
import { chaptersOf } from "@/supabase/functions/_shared/reading/plan";
import { useMissionDay } from "./use-mission-day";
import {
  useApp,
  Title,
  Bar,
  Empty,
  Avatar,
  Select,
  Photo,
  Toggle,
  type ChurchSectionName,
} from "./ui";
const readable = (n: number) => n.toLocaleString("en-US");
export function Progress({ row }: { row?: Stats }) {
  const tr = useCopy();
  const n = row?.count ?? 0;
  return (
    <div className="progress">
      <div className="baseline">
        <strong>
          {percent(n)}
          <small>%</small>
        </strong>
        <span>
          {readable(n)} <em>{tr("/ 1,189장")}</em>
        </span>
      </div>
      <Bar value={percent(n)} />
      <div className="substats">
        <span>
          {tr("구약")} <b>{row?.ot ?? 0}</b> / 929
        </span>
        <span>
          {tr("신약")} <b>{n - (row?.ot ?? 0)}</b> / 260
        </span>
      </div>
    </div>
  );
}

export function MonthSelect() {
  const tr = useCopy();
  const { go, data: d, view } = useApp();
  return (
    <Select
      aria-label={tr("조회 월")}
      value={d.month}
      onChange={(e) =>
        go(view.path, { ...view, month: Number(e.target.value) })
      }
    >
      {Array.from({ length: 12 }, (_, i) => (
        <option key={i} value={i + 1}>
          {tr("{0}월", i + 1)}
        </option>
      ))}
    </Select>
  );
}
function TeamRow({ t }: { t: Team }) {
  const tr = useCopy();
  const { go, data: d } = useApp();
  const can = permissions(d.me).roster(t.id);
  return (
    <button
      className="listrow team"
      disabled={!can}
      onClick={() => go("/departments", { department: t.id, month: d.month })}
    >
      <b className="place">{t.rank}</b>
      <Avatar who={t} size={36} />
      <div className="grow">
        <div className="between">
          <b>{t.name}</b>
          <strong style={{ color: "var(--green)" }}>
            {tr("{0}장", readable(t.total))}
          </strong>
        </div>
        <Bar value={percent(t.total, d.teams[0]?.total)} color={t.color} />
      </div>
      {can && <ChevronRight size={16} />}
    </button>
  );
}
function Monthly() {
  const tr = useCopy();
  const { data: d } = useApp();
  return (
    <section className="card pad">
      <div className="between">
        <h2>
          <ChartNoAxesColumn size={19} />
          {tr("부서별 읽기량")}
        </h2>
        <MonthSelect />
      </div>
      {d.teams.map((t) => (
        <TeamRow key={t.id} t={t} />
      ))}
      {!d.teams.length && <Empty>{tr("등록된 부서가 없습니다.")}</Empty>}
      <small className="mt-4">
        {tr(
          "{0}년 {1}월에 읽은 장수를 합산합니다. 다시 읽은 장도 포함됩니다.",
          d.year,
          d.month,
        )}
      </small>
    </section>
  );
}
export function ChurchLinks({
  openSection,
  manage = false,
}: {
  openSection: (section: ChurchSectionName) => void;
  manage?: boolean;
}) {
  const tr = useCopy();
  return (
    <div
      className="card churchLinks"
      role="group"
      aria-label={tr("공동체 활동")}
    >
      <button onClick={() => openSection("community")}>
        <MessagesSquare size={19} /> {tr("게시판")}
      </button>
      <button onClick={() => openSection("prayers")}>
        <HeartHandshake size={19} /> {tr("기도")}
      </button>
      <button onClick={() => openSection("members")}>
        <UsersRound size={19} />{" "}
        {manage ? (tr.en ? "Members" : "회원 관리") : tr("회원")}
      </button>
    </div>
  );
}

export function Home() {
  const tr = useCopy();
  const { data: d, go, openSection } = useApp();
  const first = d.firstSheetId;
  const now = useMissionDay(d.updated);
  const readings = d.plan?.days[now] ?? [];
  const hasMission = readings.length > 0;
  const chapters = chaptersOf(readings),
    complete = chapters.filter((c) => d.completed.includes(c.key)).length;
  const target =
    chapters.find((c) => !d.completed.includes(c.key)) ?? chapters[0];
  const blocked = d.years.find((y) => y.year === d.year)?.closed && !d.me.admin;
  const team = d.teams.find((t) => t.id === d.me.department_id);
  return (
    <>
      <div className="between heading">
        <div>
          <p className="eyebrow">
            {new Date(now + "T12:00:00+09:00").toLocaleDateString(tr.locale, {
              month: "long",
              day: "numeric",
              weekday: "long",
              timeZone: "Asia/Seoul",
            })}
          </p>
          <h1>{tr("{0}님, 반가워요!", d.me.name)}</h1>
        </div>
        {team && (
          <button
            className="chip"
            onClick={() =>
              permissions(d.me).roster(team.id)
                ? go("/departments", { department: team.id })
                : go("/rankings")
            }
          >
            <Users size={16} />
            {team.name}
            <ChevronRight size={15} />
          </button>
        )}
      </div>
      <section className={hasMission ? "hero" : "hero progressOnly"}>
        <div className="hero-inner">
          {hasMission && (
            <>
              <h2>
                <CalendarDays size={19} />
                {tr("오늘 읽을 말씀")}
              </h2>
              <button
                className="dailyTitle openPassage"
                onClick={() =>
                  openSection("bible", {
                    book: target.book,
                    chapter: target.chapter,
                  })
                }
              >
                {passageLabel(tr, readings)} <ChevronRight size={18} />
              </button>
              <p className="muted">
                {tr(
                  "{0}장 완료 · {1}장 남음",
                  complete,
                  chapters.length - complete,
                )}
              </p>
            </>
          )}
          <Progress row={d.ownerStats} />
          <div className="missionActions">
            <button
              className="btn"
              onClick={() =>
                first
                  ? go("/reading", { sheet: first })
                  : blocked
                    ? go("/reading")
                    : go("/reading", { draft: "new" })
              }
            >
              <PenLine size={18} />
              {blocked
                ? tr("기록 보기")
                : first && d.year > Number(now.slice(0, 4))
                  ? tr("읽기표 미리보기")
                  : first
                    ? tr("읽기 기록하기")
                    : tr("읽기표 만들기")}
            </button>
            {hasMission && permissions(d.me).comments && (
              <button
                className="soft"
                onClick={() => go("/mission", { day: now })}
              >
                <MessageCircle size={17} />
                {tr("묵상 댓글 {0}", d.commentCounts[now] ?? 0)}
              </button>
            )}
          </div>
        </div>
      </section>
      <div className="card wordTools">
        <button onClick={() => openSection("bible")}>
          <BookOpen />
          {tr.en ? "Bible" : "성경 읽기"}
        </button>
        <button onClick={() => openSection("theme-verse")}>
          <Goal />
          {tr.en ? "Theme verse" : "푯대말씀"}
        </button>
        <button onClick={() => openSection("favorites")}>
          <Bookmark />
          {tr.en ? "Saved verses" : "관심 구절"}
        </button>
        <button onClick={() => openSection("grass")}>
          <Sprout />
          {tr.en ? "Activity" : "잔디"}
        </button>
      </div>
      <ChurchLinks
        openSection={openSection}
        manage={d.me.church_role !== "member"}
      />
      <WardrobeLink />
      <div className="accountTools">
        <button onClick={() => openSection("mypage")}>
          <UserRound size={17} />
          {tr.en ? "My page" : "마이페이지"}
        </button>
        {d.me.church_role === "super_admin" && (
          <button onClick={() => openSection("accounts")}>
            <UserRoundPlus size={17} />
            {tr.en ? "Member accounts" : "단체 계정 관리"}
          </button>
        )}
      </div>
      {d.year < 2027 && d.years.some((y) => y.year === 2027) && (
        <button
          className="card pad interactive mt-4 w-full between text-left gap-3"
          onClick={() =>
            go("/plans", {
              year: 2027,
              department: d.me.admin
                ? (d.me.department_id ?? undefined)
                : undefined,
            })
          }
        >
          <h2>
            <CalendarDays size={19} />
            {tr("2027년 읽기 계획 미리보기")}
          </h2>
          <ChevronRight size={18} />
        </button>
      )}
      <div className="cols">
        {permissions(d.me).teams && <Monthly />}
        <section className="card pad">
          <div className="between">
            <h2>{tr("내 읽기 현황")}</h2>
            <button
              className="link"
              onClick={() =>
                go("/plans", {
                  department: d.me.admin
                    ? (d.me.department_id ?? undefined)
                    : undefined,
                })
              }
            >
              {tr("계획 보기")} <ChevronRight />
            </button>
          </div>
          {[
            [tr("{0}월 읽기량", d.month), tr("{0}장", readable(d.monthly))],
            [tr("연간 읽기량"), tr("{0}장", readable(d.ownerStats.total))],
            [tr("통독 횟수"), tr("{0}독", d.ownerStats.rounds)],
          ].map(([key, val]) => (
            <div className="listrow" key={key}>
              <b className="grow">{key}</b>
              <strong>{val}</strong>
            </div>
          ))}
          <small>
            {tr("통독 진도는 여러 표에서 읽은 같은 장을 한 번만 셉니다.")}
          </small>
        </section>
      </div>
      <div className="mt-5">
        <section className="card pad">
          <div className="between">
            <h2>{tr("최근 읽기 기록")}</h2>
            <button
              className="link"
              onClick={() => go("/reading", { list: true })}
            >
              {tr("전체 보기")} <ChevronRight />
            </button>
          </div>
          {d.entries.slice(0, 4).map((e) => (
            <button
              className="listrow"
              key={e.id}
              onClick={() =>
                go("/reading", {
                  sheet: e.sheet_id,
                  book: e.book_id,
                  chapter: e.reflection ? e.chapter : undefined,
                })
              }
            >
              <span className="square">
                <BookOpen />
              </span>
              <span className="grow">
                <b>{historyLabel(tr, e)}</b>
                <small>
                  {sheetName(tr, e.sheet_name)}
                  {e.reflection && tr(" · 묵상 기록")}
                </small>
              </span>
              <small>
                {e.date === today()
                  ? tr("오늘")
                  : e.date.slice(5).replace("-", ".")}
              </small>
              <ChevronRight size={16} />
            </button>
          ))}
          {!d.entries.length && (
            <Empty>{tr("올해의 첫 읽기를 기록해 보세요.")}</Empty>
          )}
        </section>
      </div>
    </>
  );
}
export function Ranking() {
  const tr = useCopy();
  const { data: d } = useApp();
  return (
    <>
      <Title title={tr("월별 부서 순위")}>
        <PersonalLink />
      </Title>
      <Monthly />
      {permissions(d.me).reading !== "none" && (
        <p className="muted mt-4">
          {tr("담당 부서를 선택하면 부서원의 읽기표를 볼 수 있습니다.")}
        </p>
      )}
    </>
  );
}
export function Departments() {
  const tr = useCopy();
  const { data: d, view, open, save, go } = useApp();
  const dep = d.departments.find((t) => t.id === view.department);
  const team = d.teams.find((t) => t.id === view.department);
  const edit = (t?: Department) =>
    open({
      title: t ? tr("부서 수정") : tr("부서 추가"),
      content: (
        <>
          <label>
            {tr("부서 이름")}
            <input required name="name" maxLength={60} defaultValue={t?.name} />
          </label>
          <label>
            {tr("대표 색상")}
            <input
              type="color"
              name="color"
              defaultValue={t?.color || "#0f766e"}
            />
          </label>
          {d.me.admin && t && (
            <Toggle name="active" checked={t.active}>
              {tr("활동 부서")}
            </Toggle>
          )}
        </>
      ),
      onSubmit: (f) =>
        save({
          type: "department",
          id: t?.id,
          name: f.name,
          color: f.color,
          active: !d.me.admin || !t || !!f.active,
        }),
    });

  const access = permissions(d.me);
  if (!access.departments)
    return access.teams ? (
      <Ranking />
    ) : (
      <Empty>{tr("부서 현황을 열람할 수 없습니다.")}</Empty>
    );
  if (dep && (d.me.admin || access.roster(dep.id)))
    return (
      <>
        <button
          className="link"
          onClick={() => go("/departments", { month: d.month })}
        >
          <ChevronLeft />
          {tr("부서 목록")}
        </button>
        <Title title={dep.name}>
          <MonthSelect />
        </Title>
        <section className="card pad">
          <div className="flex gap-4 flex-wrap items-center">
            {d.me.admin ? (
              <Photo who={dep} dept={dep.id} />
            ) : (
              <Avatar who={dep} size={52} />
            )}
            {access.teams && (
              <div className="grow">
                <h2>
                  {tr("{0}월 · {1}장", d.month, readable(team?.total ?? 0))}
                </h2>
                <small>
                  {team ? tr("{0}위", team.rank) : tr("집계 제외")}{" "}
                  {tr("· {0}년", d.year)}
                </small>
              </div>
            )}
            {(d.me.admin || (d.me.editor && dep.id === d.me.department_id)) && (
              <button
                className="soft"
                onClick={() => go("/plans", { department: dep.id })}
              >
                {tr("계획 관리")}
              </button>
            )}
            <CommentStatsLink department={dep.id} month={d.month} />
            {d.me.admin && (
              <button className="link" onClick={() => edit(dep)}>
                {tr("부서 수정")}
              </button>
            )}
          </div>
        </section>
        {access.roster(dep.id) && (
          <section className="card pad mt-5">
            <h2>{tr("현재 소속 회원")}</h2>
            <small>
              {tr(
                "{0}월 읽기량과 연간 1독 진도입니다. 소속이 바뀌면 다음 달부터 새 부서에 합산합니다.",
                d.month,
              )}
            </small>
            {d.roster.map((m) => (
              <button
                aria-label={m.name}
                className="listrow"
                key={m.id}
                onClick={() => go("/reading", { member: m.id, month: d.month })}
              >
                <Avatar who={m} />
                <div className="grow">
                  <b>{m.name}</b>
                  {m.editor ? tr(" · 임원") : ""}
                  <small>
                    {tr("연간 {0}%", percent(m.count))}
                    {!m.included
                      ? tr(" · 합산 제외")
                      : m.group_id !== dep.id
                        ? tr(" · 이전 소속 기준")
                        : ""}
                  </small>
                </div>
                <b>{tr("{0}장", readable(m.monthly))}</b>
                <ChevronRight size={16} />
              </button>
            ))}
            {!d.roster.length && (
              <Empty>{tr("현재 소속 회원이 없습니다.")}</Empty>
            )}
          </section>
        )}
      </>
    );
  return (
    <>
      <Title title={tr("부서 현황")}>
        {d.me.admin && (
          <button className="btn" onClick={() => edit()}>
            <Plus />
            {tr("부서 추가")}
          </button>
        )}
      </Title>
      {access.statistics !== "none" && (
        <div className="mb-5">
          <CommentStatsLink month={d.month} />
        </div>
      )}
      {(d.me.admin || access.reading !== "none") && (
        <>
          <div className="between mb-4">
            <h2>
              {access.reading === "none"
                ? tr("부서 관리")
                : tr("부서원 읽기표")}
            </h2>
            <MonthSelect />
          </div>
          <div className="cols">
            {d.departments
              .filter((t) => d.me.admin || access.roster(t.id))
              .map((t) => (
                <button
                  className="card pad text-left interactive"
                  key={t.id}
                  onClick={() =>
                    go("/departments", { department: t.id, month: d.month })
                  }
                >
                  <div className="between">
                    <h2>
                      <Avatar who={t} />
                      <span>{t.name}</span>
                      {!t.active ? tr(" (보관)") : ""}
                    </h2>
                    <ChevronRight />
                  </div>
                  {access.teams && (
                    <p className="mt-4">
                      {tr(
                        "{0}월 · {1}장",
                        d.month,
                        readable(
                          d.teams.find((g) => g.id === t.id)?.total ?? 0,
                        ),
                      )}
                    </p>
                  )}
                </button>
              ))}
          </div>
        </>
      )}
    </>
  );
}
