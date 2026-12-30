import { readingBooks, planTitle, passageLabel } from "./localize";
import { useCopy } from "@/utils/dom-language";
import { newRequestId } from "./request-id";
import template from "./2027.json";
import { permissions } from "@/supabase/functions/_shared/reading/access";
import { CommentStatsLink } from "./comment-stats";
import { PlanBuilder } from "./plan-builder";
import { useState } from "react";
import {
  CalendarDays,
  CalendarPlus,
  Trash2,
  Square,
  SquareCheck,
  CheckCircle2,
  MessageCircle,
  ChevronRight,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import { today } from "@/supabase/functions/_shared/reading/common";
import {
  chaptersOf,
  monthOf,
  nearestDay,
  validDay,
  type Passage,
  type PlanDays,
} from "@/supabase/functions/_shared/reading/plan";
import { useApp, Problem, Title, Empty, Select } from "./ui";

const firstRange = { book: 1, start: 1, end: 1 };
function PlanEditor({ date: initial, scope }: { date: string; scope: string }) {
  const tr = useCopy();
  const {
    data: { year, plan },
  } = useApp();
  const [days, setDays] = useState<PlanDays>(plan?.days ?? {});
  const [date, setDate] = useState(initial);
  const ranges = days[date] ?? [];
  function update(next: Passage[]) {
    const copy = { ...days };
    if (next.length) copy[date] = next;
    else delete copy[date];
    setDays(copy);
  }
  function edit(i: number, patch: Partial<Passage>) {
    update(ranges.map((r, j) => (i === j ? { ...r, ...patch } : r)));
  }
  const bad = Object.keys(days).find((d) => !validDay(days[d]));
  return (
    <>
      <p className="muted">
        {tr(
          "{0}에 적용합니다. 여러 날짜를 바꾼 뒤 한 번에 저장하세요. 기존 읽기 기록은 유지됩니다.",
          scope,
        )}
      </p>
      <label>
        {tr("계획 이름")}
        <input
          name="title"
          defaultValue={
            planTitle(tr, plan?.title) ?? tr("{0}년 성경읽기", year)
          }
          required
          maxLength={60}
        />
      </label>
      <label>
        {tr("계획 날짜")}
        <input
          type="date"
          value={date}
          required
          min={year + "-01-01"}
          max={year + "-12-31"}
          onChange={(e) => setDate(e.target.value)}
        />
      </label>
      <input type="hidden" name="days" value={JSON.stringify(days)} />
      <div className="grid gap-3 min-w-0">
        {ranges.map((r, i) => (
          <div className="rangeFields" key={i}>
            <div className="between">
              <label className="grow">
                {tr("성경 {0}", i + 1)}
                <Select
                  value={r.book}
                  onChange={(e) =>
                    edit(i, { book: +e.target.value, start: 1, end: 1 })
                  }
                >
                  {readingBooks(tr).map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </Select>
              </label>
              <button
                type="button"
                className="icon mt-6"
                aria-label={tr("범위 {0} 삭제", i + 1)}
                disabled={!!plan?.days[date] && ranges.length === 1}
                onClick={() => update(ranges.filter((_, j) => j !== i))}
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              {(["start", "end"] as const).map((key) => (
                <label key={key}>
                  {key === "start" ? tr("시작 장") : tr("마지막 장")}
                  <input
                    type="number"
                    min={1}
                    max={readingBooks(tr)[r.book - 1].size}
                    required
                    value={r[key] || ""}
                    onChange={(e) => edit(i, { [key]: Number(e.target.value) })}
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
        {!ranges.length && (
          <small>{tr("이 날짜에는 지정한 본문이 없습니다.")}</small>
        )}
        <button
          type="button"
          className="soft"
          disabled={!date || ranges.length >= 66}
          onClick={() => update([...ranges, firstRange])}
        >
          <Plus size={16} />
          {tr("범위 추가")}
        </button>
        {bad && (
          <p className="error">
            {tr("{0}의 장 범위와 중복을 확인해 주세요.", tr.shortDate(bad))}
          </p>
        )}
        <small>
          {tr(
            "현재 {0}일 · 기존 날짜를 삭제하려면 슈퍼 관리자가 계획 목록에서 날짜를 선택해야 합니다.",
            Object.keys(days).length,
          )}
        </small>
      </div>
    </>
  );
}
export function Plans() {
  const tr = useCopy();
  const { data: d, go, view, open, save, notify, busy } = useApp();
  const { year, plan, me } = d;
  const department = me.admin ? (view.department ?? null) : me.department_id;
  const dept = d.departments.find((t) => t.id === department);
  const can =
    (me.admin || (me.editor && !!dept)) &&
    !d.years.find((y) => y.year === year)?.closed;
  const scope = dept ? dept.name + tr(" 전용 계획") : tr("공동체 공통 계획");
  const days = plan?.days ?? {};
  const dates = Object.keys(days).sort();
  const now = today();
  const focus = nearestDay(days, now);
  const [month, setMonth] = useState(
    view.month ?? (focus ? monthOf(focus) : d.month),
  );
  const list = dates.filter((t) => monthOf(t) === month);
  const archived = Object.keys(d.commentCounts)
    .filter((t) => monthOf(t) === month && !days[t])
    .sort();
  const complete = new Set(d.completed);
  const total = dates.reduce((n, date) => n + chaptersOf(days[date]).length, 0);
  const base = { department, year, version: plan?.version ?? null };
  const removable =
    can && me.admin && me.super_admin && !!plan && !!dates.length;
  const [selection, setSelection] = useState<{
    version: string;
    dates: string[];
  } | null>(null);
  const selecting = removable && selection?.version === plan?.version;
  const picked = new Set(selecting ? selection?.dates : []);
  const all = list.length > 0 && list.every((date) => picked.has(date));
  function toggle(items: string[], remove: boolean) {
    if (!plan || !removable) return;
    const next = new Set(picked);
    for (const date of items)
      if (remove) next.delete(date);
      else next.add(date);
    setSelection({ version: plan.version, dates: [...next] });
  }
  function confirmDeletion() {
    if (!selecting || !picked.size || !plan) return;
    const chosen = [...picked].sort();
    const requestId = newRequestId();
    open({
      title: tr("선택한 날짜를 삭제할까요?"),
      danger: true,
      label: tr("{0}일 삭제 확정", chosen.length),
      content: (
        <>
          <div>
            <b>{tr("{0}년 · {1}", year, scope)}</b>
            <small>
              {dept
                ? plan.department_id
                  ? tr("이 부서의 일정만 변경됩니다.")
                  : tr(
                      "공통 계획을 복사한 뒤 이 부서에서만 선택한 날짜를 뺍니다.",
                    )
                : tr("공통 계획을 따르는 모든 부서에 적용됩니다.")}
            </small>
          </div>
          <ul className="planDeletePreview">
            {chosen.map((date) => (
              <li key={date}>
                <b>{tr.shortDate(date)}</b>
                <span>{passageLabel(tr, days[date])}</span>
              </li>
            ))}
          </ul>
          {chosen.length === dates.length && (
            <p className="error">
              {tr(
                "모든 날짜를 선택했습니다. 삭제하면 이 계획의 일정이 비게 됩니다.",
              )}
            </p>
          )}
          <p className="muted">
            {tr(
              "선택한 날짜의 계획만 삭제합니다. 읽기 이력, 묵상 댓글과 포인트는 유지됩니다.",
            )}
          </p>
        </>
      ),
      onSubmit: async () => {
        await save(
          { type: "deletePlanDays", ...base, dates: chosen },
          undefined,
          requestId,
        );
        setSelection(null);
        notify(tr("선택한 {0}일의 계획을 삭제했습니다.", chosen.length));
      },
    });
  }
  const openEditor = (date: string, automatic = false) =>
    open({
      title: automatic ? tr("계획 자동 생성") : tr("계획 편집"),
      label: tr("계획 저장"),
      content: automatic ? (
        (submitting) => (
          <PlanBuilder
            scope={scope}
            year={year}
            plan={plan}
            initialDate={date}
            submitting={submitting}
          />
        )
      ) : (
        <PlanEditor date={date} scope={scope} />
      ),
      onSubmit: async (f) => {
        if (!f.days) throw new Problem(400, tr("저장 전에 일정을 확인하세요."));
        const edited: PlanDays = JSON.parse(f.days);
        if (
          !f.title.trim() ||
          !Object.keys(edited).length ||
          !Object.values(edited).every(validDay)
        )
          throw new Problem(
            400,
            tr("이름과 하루 이상의 올바른 범위를 입력해 주세요."),
          );
        await save({
          type: "plan",
          ...base,
          title:
            plan && f.title === planTitle(tr, plan.title)
              ? plan.title
              : f.title,
          days: edited,
        });
        if (automatic) setMonth(monthOf(f.start));
      },
    });
  const initial =
    list.find((t) => t >= now) ??
    list[0] ??
    year + "-" + String(month).padStart(2, "0") + "-01";
  const own = d.ownPlan;
  return (
    <>
      <Title title={tr("읽기 계획")}>
        {can && !selecting && (
          <button className="btn" onClick={() => openEditor(initial)}>
            <Pencil size={17} />
            {tr("계획 편집")}
          </button>
        )}
      </Title>
      <section className="card pad">
        <div className="between flex-wrap gap-3">
          <div>
            <p className="eyebrow">
              {plan?.department_id
                ? dept?.name + tr(" 전용")
                : tr("공동체 공통")}{" "}
              {tr(
                "· {0}일 · {1}장",
                dates.length,
                total.toLocaleString(tr.locale),
              )}
            </p>
            <h2 className="mt-2">
              {planTitle(tr, plan?.title) ?? tr("등록된 계획이 없습니다")}
            </h2>
          </div>
          {me.admin && (
            <Select
              aria-label={tr("계획 관리 대상")}
              value={department ?? ""}
              onChange={(e) =>
                go("/plans", { department: e.target.value || undefined })
              }
            >
              <option value="">{tr("공동체 공통")}</option>
              {d.departments
                .filter((t) => t.active)
                .map((t) => (
                  <option value={t.id} key={t.id}>
                    {t.name}
                  </option>
                ))}
            </Select>
          )}
        </div>
        {can && !selecting && (
          <button
            className="builderLaunch"
            aria-label={tr("계획 자동 생성")}
            onClick={() =>
              openEditor(
                now.startsWith(year + "-") ? now : year + "-01-01",
                true,
              )
            }
          >
            <CalendarPlus size={23} />
            <span className="grow">
              <b>{tr("계획 자동 생성")}</b>
              <small>{tr("읽을 성경과 순서, 기간을 정해 보세요.")}</small>
            </span>
            <ChevronRight size={18} />
          </button>
        )}
        {can && year === 2027 && !dates.length && (
          <button
            className="soft mt-4"
            onClick={() =>
              open({
                title: tr("2027년 성경 1독"),
                content: (
                  <p>
                    {tr(
                      "1월 2일부터 11월 27일까지 330일간 1,189장을 읽는 일정을 {0}에 등록합니다.",
                      scope,
                    )}
                  </p>
                ),
                label: tr("일정 적용"),
                onSubmit: () =>
                  save({
                    type: "plan",
                    ...base,
                    title: "2027년 성경 1독",
                    days: template,
                  }),
              })
            }
          >
            {tr("2027년 1독 일정 불러오기")}
          </button>
        )}
        {can && department && (
          <div className="mt-4">
            <p className="muted">
              {plan?.department_id
                ? tr("이 부서만 별도의 계획을 사용하고 있습니다.")
                : tr("편집하면 현재 일정을 복사해 이 부서에만 적용합니다.")}
            </p>
            {plan?.department_id && me.super_admin && !selecting && (
              <button
                className="link mt-2"
                onClick={() =>
                  open({
                    title: tr("공통 계획으로 돌아가기"),
                    content: (
                      <p>
                        {tr(
                          "{0}의 별도 일정을 삭제하고 공통 계획을 따릅니다. 읽기 기록은 유지됩니다.",
                          dept?.name,
                        )}
                      </p>
                    ),
                    danger: true,
                    label: tr("공통 계획 적용"),
                    onSubmit: () => save({ type: "inheritPlan", ...base }),
                  })
                }
              >
                {tr("공통 계획으로 돌아가기")}
              </button>
            )}
          </div>
        )}
      </section>
      <section className="card pad mt-5">
        <div className="between mb-3">
          <h2>
            <CalendarDays size={19} />
            {tr("{0}년 {1}월", year, month)}
          </h2>
          <Select
            aria-label={tr("계획 월")}
            value={month}
            onChange={(e) => setMonth(+e.target.value)}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option value={i + 1} key={i}>
                {tr("{0}월", i + 1)}
              </option>
            ))}
          </Select>
        </div>
        {selecting ? (
          <>
            <div className="deletePlanTools">
              <button
                className="link"
                disabled={!list.length || busy}
                onClick={() => toggle(list, all)}
              >
                {all ? <SquareCheck size={19} /> : <Square size={19} />}
                {all ? tr("이달 선택 해제") : tr("이달 전체 선택")}
              </button>
              <button
                className="soft"
                onClick={() => setSelection(null)}
                disabled={busy}
              >
                {tr("취소")}
              </button>
              <button
                className="btn danger"
                disabled={busy || !picked.size}
                onClick={confirmDeletion}
              >
                <Trash2 size={16} />
                {tr("{0}일 삭제", picked.size)}
              </button>
            </div>
            <small className="planSelectionInfo" aria-live="polite">
              {tr("{0} · 총 {1}일 선택", scope, picked.size)}
            </small>
            <small>{tr("월을 바꿔도 선택한 날짜가 유지됩니다.")}</small>
          </>
        ) : (
          (permissions(me).statistics !== "none" || removable) && (
            <div className="mb-3 flex flex-wrap gap-2 items-center justify-between">
              <CommentStatsLink month={month} />
              {removable && (
                <button className="soft red" onClick={() => toggle([], false)}>
                  <Trash2 size={16} />
                  {tr("날짜 선택 삭제")}
                </button>
              )}
            </div>
          )
        )}
        {!selecting && list.length > 0 && (
          <small>
            {tr(
              "{0}일 · {1}장",
              list.length,
              list.reduce((n, date) => n + chaptersOf(days[date]).length, 0),
            )}
            {own
              ? permissions(me).comments
                ? tr(" · 날짜를 누르면 미션과 묵상 댓글이 열립니다.")
                : tr(" · 날짜를 누르면 미션이 열립니다.")
              : ""}
          </small>
        )}
        {list.map((date) => {
          const tasks = chaptersOf(days[date]),
            done = tasks.filter((t) => complete.has(t.key)).length;
          return (
            <div className="listrow" key={date}>
              <button
                className={"planRow grow" + (selecting ? " planChoice" : "")}
                disabled={selecting ? busy : !own}
                aria-pressed={selecting ? picked.has(date) : undefined}
                aria-label={
                  selecting
                    ? tr.shortDate(date) +
                      tr(" 선택 · ") +
                      passageLabel(tr, days[date])
                    : undefined
                }
                onClick={() =>
                  selecting
                    ? toggle([date], picked.has(date))
                    : go("/mission", {
                        day: date,
                        month,
                      })
                }
              >
                <b className={date === now ? "dayIcon currentDay" : "dayIcon"}>
                  {Number(date.slice(-2))}
                  <small>{tr.weekday(date)}</small>
                </b>
                <span className="grow">
                  <b>{passageLabel(tr, days[date])}</b>
                  <small>
                    {date === now ? tr("오늘 · ") : ""}
                    {tr("{0}장", (own ? done + " / " : "") + tasks.length)}
                    {permissions(me).comments &&
                      tr(" · 묵상 댓글 ") + (d.commentCounts[date] ?? 0)}
                  </small>
                </span>
                {selecting ? (
                  picked.has(date) ? (
                    <SquareCheck size={23} />
                  ) : (
                    <Square size={23} />
                  )
                ) : (
                  own &&
                  (done === tasks.length ? (
                    <CheckCircle2 size={19} color="var(--green)" />
                  ) : (
                    <ChevronRight size={17} />
                  ))
                )}
              </button>
              {can && !selecting && (
                <button
                  className="icon"
                  aria-label={tr.shortDate(date) + tr(" 편집")}
                  onClick={() => openEditor(date)}
                >
                  <Pencil size={17} />
                </button>
              )}
            </div>
          );
        })}
        {!selecting &&
          archived.map((day) => (
            <button
              className="listrow w-full text-left"
              key={day}
              onClick={() => go("/mission", { day, month })}
            >
              <MessageCircle size={16} />
              {tr("{0} 묵상 댓글 {1}", tr.shortDate(day), d.commentCounts[day])}
              <ChevronRight size={16} />
            </button>
          ))}
        {!list.length && (selecting || !archived.length) && (
          <Empty>{tr("이 달에 지정한 본문이 없습니다.")}</Empty>
        )}
      </section>
    </>
  );
}
