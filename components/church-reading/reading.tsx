import { historyLabel, readingBooks, sheetName, warning } from "./localize";
import { useCopy } from "@/utils/dom-language";
import { balance } from "@/supabase/functions/_shared/reading/avatar";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReadingDraft, type ReadingEditor } from "./reading-draft";
import { Logs } from "./admin";
import {
  BookOpen,
  Plus,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  CalendarDays,
  PenLine,
  History,
  Archive,
  Minus,
  Settings2,
  ListChecks,
  Check,
  ChevronUp,
} from "lucide-react";
import {
  percent,
  today,
  chapterRuns,
  chapterGroups,
  rangeLabel,
  type Sheet,
  type Dashboard,
} from "@/supabase/functions/_shared/reading/common";
import {
  Avatar,
  Problem,
  useApp,
  Title,
  Bar,
  Empty,
  Select,
  Toggle,
  Reflection,
} from "./ui";
import { Progress } from "./overview";
const closed = (d: Dashboard) =>
  !!d.years.find((y) => y.year === d.year)?.closed;
const canWrite = (d: Dashboard) =>
  d.me.admin || (d.me.id === d.owner.id && !closed(d));
const needReason = (d: Dashboard) => closed(d) || d.me.id !== d.owner.id;
function useNewSheet(editor: ReadingEditor) {
  const tr = useCopy();
  const { data: d, open } = useApp();
  return () =>
    open({
      title: tr("읽기표 추가"),
      content: (
        <>
          <p className="muted">{tr("{0} · {1}년", d.owner.name, d.year)}</p>
          <p className="muted">
            {tr(
              "새 읽기표에 읽은 장을 추가한 뒤 하단의 한 번에 저장을 눌러 주세요.",
            )}
          </p>
          <label>
            {tr("읽기표 이름")}
            <input
              name="name"
              placeholder={tr("예) 아침 읽기")}
              required
              maxLength={60}
            />
          </label>
        </>
      ),
      label: tr("읽기표 추가하기"),
      onSubmit: async (f) => {
        if (!f.name.trim())
          throw new Problem(400, tr("읽기표 이름을 입력해 주세요."));
        editor.create(f.name.trim());
      },
    });
}
function Entries({ editor }: { editor: ReadingEditor }) {
  const tr = useCopy();
  const { view, go } = useApp();
  const { d } = editor;
  const page = view.page || 0;
  const target = (n: number) => go("/reading", { ...view, page: n });
  return (
    <section className="card pad mt-5">
      <div className="between">
        <h2>
          <History size={20} />
          {view.chapter && view.book
            ? readingBooks(tr)[view.book - 1].name +
              " " +
              tr("{0}장 기록", view.chapter)
            : tr("읽기 기록")}
        </h2>
        {!!view.chapter && (
          <button
            className="link"
            onClick={() =>
              go("/reading", { ...view, chapter: undefined, page: 0 })
            }
          >
            {tr("전체 기록")}
          </button>
        )}
      </div>
      {d.entries.slice(0, 50).map((entry) => {
        const sheet = d.sheets.find((s) => s.id === entry.sheet_id);
        return (
          <article key={entry.id} className="listrow flex-wrap">
            <Avatar
              who={{
                name: entry.by === "탈퇴한 회원" ? tr("탈퇴한 회원") : entry.by,
                avatar: entry.avatar,
              }}
              size={36}
            />
            <div className="flex-1 min-w-0">
              <b className={entry.delta < 0 ? "red" : undefined}>
                {historyLabel(tr, entry)}
              </b>
              <small>
                {entry.date} · {sheetName(tr, sheet?.name ?? entry.sheet_name)}{" "}
                · {entry.by === "탈퇴한 회원" ? tr("탈퇴한 회원") : entry.by}
              </small>
            </div>
            <Reflection text={entry.reflection} />
          </article>
        );
      })}
      {!d.entries.length && <Empty>{tr("표시할 기록이 없습니다.")}</Empty>}
      {(page > 0 || d.entries.length > 50) && (
        <div className="between mt-3">
          <button
            className="soft"
            disabled={!page}
            onClick={() => target(page - 1)}
          >
            {tr("이전")}
          </button>
          {page + 1}
          <button
            className="soft"
            disabled={d.entries.length <= 50}
            onClick={() => target(page + 1)}
          >
            {tr("다음")}
          </button>
        </div>
      )}
    </section>
  );
}
function chapterRanges(tr: ReturnType<typeof useCopy>, chapters: number[]) {
  return (
    chapterRuns(chapters)
      .map((r) => rangeLabel(r.start, r.end))
      .join(", ") + (tr.en ? "" : "장")
  );
}
function ChapterGrid({
  sheet,
  editor,
}: {
  sheet: Sheet;
  editor: ReadingEditor;
}) {
  const tr = useCopy();
  const { open, view, go, busy, doc } = useApp();
  const {
    d,
    active: { date },
    editBook: update,
    jump,
    setJump,
  } = editor;
  const initial =
    readingBooks(tr).find((b) => b.id === view.book)?.id ||
    d.entries[0]?.book_id ||
    1;
  const [expanded, set] = useState(initial),
    [nt, testament] = useState(initial > 39);
  function day(value: string) {
    editor.chooseDate(value);
  }
  const { setReview } = editor;
  const jumpTo = useCallback(
    (book: number) => {
      testament(book > 39);
      set(book);
      setReview(false);
      requestAnimationFrame(() =>
        doc.getElementById("book-" + book)?.scrollIntoView({ block: "start" }),
      );
    },
    [setReview, doc],
  );
  useEffect(() => {
    if (jump?.sheet !== sheet.id) return;
    const frame = requestAnimationFrame(() => {
      setJump(null);
      jumpTo(jump.book);
    });
    return () => cancelAnimationFrame(frame);
  }, [jump, sheet.id, setJump, jumpTo]);
  useEffect(() => {
    if (!view.passage || !view.focusChapter || !view.book) return;
    const frame = requestAnimationFrame(() =>
      doc.getElementById("from-reader")?.scrollIntoView({ block: "center" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [doc, view.passage, view.focusChapter, view.book]);
  const locked =
    sheet.archived || !canWrite(d) || date.slice(0, 4) !== String(d.year);
  const times = (id: number, n: number) => {
    const key = id + "-" + n;
    const pending = editor.active.decrements[key];
    const saved =
      editor.drafts[sheet.id]?.settings?.before === null
        ? 0
        : (d.counts[key] ?? 0);
    return pending ? pending.expected - pending.count : saved;
  };
  function range(book: number) {
    const b = readingBooks(tr)[book - 1];
    open({
      title: b.name + tr(" 범위 선택"),
      label: tr("선택에 추가"),
      content: (
        <>
          <div className="grid grid-cols-2 gap-3">
            {[tr("시작 장"), tr("마지막 장")].map((s, i) => (
              <label key={s}>
                {s}
                <input
                  type="number"
                  name={i ? "to" : "from"}
                  min={1}
                  max={b.size}
                  required
                  defaultValue={1}
                />
              </label>
            ))}
          </div>
          <p className="muted">{tr("이미 선택한 장은 중복되지 않아요.")}</p>
        </>
      ),
      onSubmit: async (f) => {
        const from = Math.min(+f.from, +f.to),
          to = Math.max(+f.from, +f.to);
        const range = Array.from({ length: to - from + 1 }, (_, i) => i + from);
        update(book, (b) => {
          const counts = { ...b.counts };
          for (const n of range) counts[n] ??= 1;
          return { counts };
        });
      },
    });
  }
  const history = (book: number, n: number) => {
    go("/reading", { sheet: sheet.id, member: d.owner.id, book, chapter: n });
  };
  return (
    <section className="card pad mt-5">
      <div className="between flex-wrap gap-3">
        <h2>
          <BookOpen size={20} />
          {tr("장별 읽기표")}
        </h2>
        {!locked && (
          <label className="inlineDate">
            <CalendarDays size={17} />
            {tr("읽은 날짜")}
            <input
              type="date"
              value={date}
              disabled={busy}
              min={d.year + "-01-01"}
              max={[today(), d.year + "-12-31"].sort()[0]}
              onChange={(e) => {
                if (e.target.value && e.target.validity.valid)
                  day(e.target.value);
              }}
            />
          </label>
        )}
      </div>
      <div className="tabs my-5">
        {[tr("구약"), tr("신약")].map((s, i) => (
          <button
            key={s}
            aria-pressed={!!i === nt}
            onClick={() => {
              testament(!!i);
              set(i ? 40 : 1);
            }}
          >
            {tr(
              "{0} · {1} / {2}장",
              s,
              i ? sheet.count - sheet.ot : sheet.ot,
              i ? 260 : 929,
            )}
          </button>
        ))}
      </div>
      <div className="between flex-wrap mb-4">
        <Select
          aria-label={tr("성경 바로 선택")}
          value={expanded || ""}
          onChange={(e) => jumpTo(Number(e.target.value))}
        >
          <option disabled value="">
            {tr("책 선택")}
          </option>
          {readingBooks(tr).map((b) => (
            <option value={b.id} key={b.id}>
              {b.name}
            </option>
          ))}
        </Select>
        <button
          className="soft"
          disabled={!expanded}
          onClick={() =>
            doc
              .getElementById("book-" + expanded)
              ?.scrollIntoView({ block: "start" })
          }
        >
          {tr("선택한 책 보기")}
        </button>
      </div>
      <p className="muted mb-4">
        {locked ? (
          tr("읽기 전용입니다.")
        ) : (
          <>
            {tr("장 번호를 누를 때마다 1회씩 늘고")} <b>−</b>
            {tr("를 누르면 1회씩 줄어듭니다.")} <b>{tr("한 번에 저장")}</b>
            {tr("을 누르면 반영됩니다.")}
          </>
        )}
      </p>
      {readingBooks(tr)
        .filter((b) => b.id > 39 === nt)
        .map((b) => {
          const chapters = Array.from({ length: b.size }, (_, i) => i + 1);
          const saved = chapters.filter(
            (n) => times(b.id, n) || editor.pendingReads[b.id + "-" + n],
          ).length;
          const added = chapters.reduce(
            (sum, n) => sum + (editor.pendingReads[b.id + "-" + n] ?? 0),
            0,
          );
          const reduced = Object.values(editor.active.decrements)
            .filter((x) => x.book === b.id)
            .reduce((n, x) => n + x.count, 0);
          const rangeButton = (
            <button
              className="link"
              disabled={busy}
              onClick={() => range(b.id)}
            >
              <ListChecks />
              {tr("범위 선택")}
            </button>
          );
          return (
            <div className="book" id={"book-" + b.id} key={b.id}>
              <button
                className="between w-full"
                aria-expanded={b.id === expanded}
                onClick={() => set(expanded === b.id ? 0 : b.id)}
              >
                <b className="grow text-left">{b.name}</b>
                {!!reduced && (
                  <span className="pendingCount reduction">
                    {tr("{0}회 차감", reduced)}
                  </span>
                )}
                {added > 0 && (
                  <span className="pendingCount">
                    {tr("{0}회 추가", added)}
                  </span>
                )}
                <small>{tr("{0} / {1}장", saved, b.size)}</small>
                <Bar value={percent(saved, b.size)} />
                <ChevronDown size={18} />
              </button>
              {expanded === b.id && (
                <div className="chapterPanel">
                  {!locked && (
                    <div className="mb-3 flex justify-end">{rangeButton}</div>
                  )}
                  <div className="chapters">
                    {chapters.map((n) => {
                      const t = times(b.id, n);
                      const extra = editor.pendingReads[b.id + "-" + n] ?? 0;
                      const pending = editor.active.decrements[b.id + "-" + n];
                      const shown = t + extra;
                      return (
                        <div
                          className={pending ? "chapter reducing" : "chapter"}
                          key={n}
                        >
                          <button
                            disabled={busy || locked}
                            id={
                              view.book === b.id && view.focusChapter === n
                                ? "from-reader"
                                : undefined
                            }
                            className={t ? "read" : ""}
                            data-pending={extra > 0}
                            aria-label={
                              b.name + " " + tr("{0}장 {1}회", n, shown)
                            }
                            onClick={() => editor.adjust(b.id, n, 1)}
                          >
                            {n}
                            {extra > 0 && (
                              <Check
                                className="chapterCheck"
                                size={16}
                                aria-hidden
                              />
                            )}
                            {(shown > 0 || pending) && <sup>{shown}</sup>}
                          </button>
                          {locked
                            ? t > 0 && (
                                <button
                                  onClick={() => history(b.id, n)}
                                  aria-label={
                                    b.name + " " + tr("{0}장 기록 확인", n)
                                  }
                                >
                                  <History size={15} />
                                </button>
                              )
                            : (shown > 0 || pending) && (
                                <button
                                  type="button"
                                  disabled={busy || shown === 0}
                                  onClick={() => editor.adjust(b.id, n, -1)}
                                  aria-label={
                                    b.name + " " + tr("{0}장 1회 차감", n)
                                  }
                                >
                                  <Minus size={16} />
                                </button>
                              )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
    </section>
  );
}
export function Reading() {
  const tr = useCopy();
  const { go, open, view, busy } = useApp();
  const editor = useReadingDraft();
  const { d, drafts } = editor;
  const add = useNewSheet(editor);
  const prompted = useRef(false);
  useEffect(() => {
    if (canWrite(d) && view.draft === "new" && !prompted.current) {
      prompted.current = true;
      add();
    }
  }, [view.draft, add, d]);
  const can = canWrite(d);
  const edit = (s: Sheet) =>
    open({
      title: tr("읽기표 설정"),
      content: (
        <>
          <label>
            {tr("읽기표 이름")}
            <input
              required
              maxLength={60}
              name="name"
              defaultValue={sheetName(tr, s.name)}
            />
          </label>
          <Toggle name="archived" checked={s.archived}>
            {tr("보관하기")}
          </Toggle>
          <p className="muted">
            {tr(
              "보관한 읽기표는 연간 집계에 포함되며 복원할 때까지 읽기 전용입니다.",
            )}
          </p>
        </>
      ),
      label: tr("변경 목록에 추가"),
      onSubmit: async (f) => {
        if (!f.name.trim())
          throw new Problem(400, tr("읽기표 이름을 입력해 주세요."));
        editor.configure(
          s,
          f.name.trim() === sheetName(tr, s.name) ? s.name : f.name.trim(),
          !!f.archived,
        );
      },
    });
  const showList = () =>
    go("/reading", { member: d.owner.id, month: view.month, list: true });
  const sheet = d.sheet;
  return (
    <>
      {sheet && (
        <button className="link" onClick={showList}>
          <ChevronLeft />
          {tr("읽기표 목록")}
        </button>
      )}
      <Title
        title={
          sheetName(tr, sheet?.name) ||
          (d.owner.id === d.me.id
            ? tr("내 읽기표")
            : d.owner.name + tr("님의 읽기표"))
        }
      >
        {can &&
          (sheet ? (
            <button
              className="soft"
              disabled={busy}
              onClick={() => edit(sheet)}
            >
              <Settings2 />
              {tr("설정")}
            </button>
          ) : (
            <button className="btn" disabled={busy} onClick={add}>
              <Plus />
              {tr("읽기표 추가")}
            </button>
          ))}
      </Title>
      {sheet && drafts[sheet.id]?.settings && (
        <p className="highlight mb-4">
          {drafts[sheet.id].settings?.before === null
            ? tr("새 읽기표")
            : tr("설정 변경 예정")}
          {tr("· 한 번에 저장할 때 반영됩니다.")}
        </p>
      )}
      {d.owner.id !== d.me.id && (
        <div className="highlight mb-4 flex items-center gap-3">
          <Avatar who={d.owner} size={46} />
          <div>
            <b>
              {tr(
                "{0}님의 읽기표 · {1}월 {2}장",
                d.owner.name,
                d.month,
                d.monthly,
              )}
            </b>
            <small>
              {d.me.admin
                ? tr("변경 사유가 함께 기록됩니다.")
                : tr("읽기 전용입니다.")}
            </small>
          </div>
        </div>
      )}
      {d.owner.id !== d.me.id && d.me.admin && !sheet && (
        <details className="mb-5">
          <summary className="link">
            {tr("{0}님의 변경 이력 보기", d.owner.name)}
          </summary>
          <Logs />
        </details>
      )}
      {sheet && view.chapter ? (
        <>
          <button
            className="soft"
            onClick={() =>
              go("/reading", { ...view, chapter: undefined, page: 0 })
            }
          >
            {tr("장별 읽기표 보기")}
          </button>
          <Entries editor={editor} />
        </>
      ) : (
        <>
          <section className="card pad summary">
            <div>
              <h2>
                {sheet
                  ? d.year +
                    tr("년 · ") +
                    (sheet.archived ? tr("보관됨") : tr("선택한 읽기표"))
                  : tr("연간 통합 진행률")}
              </h2>
              <p className="muted mt-2">
                {tr(
                  "총 {0}장 · {1}독",
                  (sheet || d.ownerStats).total,
                  (sheet || d.ownerStats).rounds,
                )}
                {!d.ownerIncluded ? tr(" · 순위 집계 제외") : ""}
              </p>
            </div>
            <Progress row={sheet || d.ownerStats} />
          </section>
          {sheet ? (
            <ChapterGrid
              key={sheet.id + (view.passage ?? "")}
              sheet={sheet}
              editor={editor}
            />
          ) : (
            <div className="cols">
              {d.sheets.map((s) => (
                <article className="card pad" key={s.id}>
                  <div className="between">
                    <h2>
                      {s.archived ? (
                        <Archive size={19} />
                      ) : (
                        <BookOpen size={19} />
                      )}
                      {sheetName(tr, s.name)}
                      {drafts[s.id]?.settings && (
                        <span className="pendingCount">
                          {drafts[s.id].settings?.before === null
                            ? tr("새 읽기표")
                            : tr("설정 변경")}
                        </span>
                      )}
                    </h2>
                    {can && (
                      <button
                        className="icon"
                        aria-label={sheetName(tr, s.name) + tr(" 설정")}
                        disabled={busy}
                        onClick={() => edit(s)}
                      >
                        <Settings2 />
                      </button>
                    )}
                  </div>
                  <button
                    className="w-full text-left"
                    onClick={() => editor.openSheet(s.id)}
                  >
                    <div className="between my-4">
                      <span>
                        {s.archived ? tr("보관 · ") : ""}
                        {tr("{0} / 1,189장", s.count)}
                      </span>
                      <b>{percent(s.count)}%</b>
                    </div>
                    <Bar value={percent(s.count)} />
                    <div className="link mt-5">
                      <PenLine />
                      {tr("읽기표 열기")}
                      <ChevronRight />
                    </div>
                  </button>
                </article>
              ))}
              {!d.sheets.length && (
                <Empty>{tr("이 연도에 읽기표가 없습니다.")}</Empty>
              )}
            </div>
          )}
          <Entries editor={editor} />
        </>
      )}
      {editor.dirty && <ReadingBar editor={editor} />}
    </>
  );
}
export function ReadingBar({ editor }: { editor: ReadingEditor }) {
  const tr = useCopy();
  const { busy, run, open } = useApp();
  const {
    d,
    drafts,
    review,
    setReview,
    count,
    other,
    removed,
    command,
    commit,
    discard,
    openSheet,
  } = editor;
  const disabled = busy || !command.sheets.length || (closed(d) && !d.me.admin);
  const details = Object.entries(drafts).flatMap(([id, part]) => {
    const name = sheetName(tr, d.sheets.find((s) => s.id === id)?.name);
    const items: {
      title: string;
      label: string;
      book?: number;
      chapter?: number;
      date?: string;
    }[] = [];
    for (const [date, booksOnDate] of Object.entries(part.byDate))
      for (const [key, b] of Object.entries(booksOnDate)) {
        const groups = chapterGroups(b.counts);
        if (!groups.length) continue;
        const book = Number(key);
        items.push({
          title: tr.shortDate(date) + " " + readingBooks(tr)[book - 1].name,
          date,
          label: groups
            .map(
              ({ chapters, times }) =>
                chapterRanges(tr, chapters) +
                (times > 1 ? " × " + (tr.en ? times : tr("{0}회", times)) : ""),
            )
            .join(" · "),
          book,
        });
      }
    for (const e of Object.values(part.decrements)) {
      items.push({
        title: e.count + tr("회 차감"),
        label:
          readingBooks(tr)[e.book - 1].name +
          " " +
          tr(
            "{0}장 · {1} → {2}회",
            e.chapter,
            e.expected,
            e.expected - e.count,
          ),
        book: e.book,
      });
    }
    if (part.settings) {
      const s = part.settings;
      const action =
        s.before === null
          ? tr("생성")
          : s.archived !== s.before.archived
            ? s.archived
              ? tr("보관")
              : tr("복원")
            : tr("이름 변경");
      items.push({ title: action, label: sheetName(tr, s.name) ?? s.name });
    }
    if (!items.length) return [];
    return (
      <div key={id}>
        <small>{name}</small>
        {items.map((i, n) => (
          <button
            key={n}
            onClick={() => openSheet(id, i.book, i.chapter, i.date)}
          >
            <b>{i.title}</b>
            <span>{i.label}</span>

            <ChevronRight size={16} />
          </button>
        ))}
      </div>
    );
  });
  const primary = count
    ? count + tr("회 추가")
    : removed
      ? removed + tr("회 차감")
      : other
        ? tr("{0}건 변경", other)
        : tr("장 선택 필요");
  const dates = new Set(
    command.sheets.flatMap((s) => s.additions.map((a) => a.date)),
  );
  const secondary =
    count && removed
      ? removed + tr("회 차감")
      : (count || removed) && other
        ? tr("외 {0}건 변경", other)
        : command.sheets.length > 1
          ? tr("읽기표 {0}개", command.sheets.length)
          : dates.size > 1
            ? tr("{0}일 분량", dates.size)
            : count
              ? [...dates][0].slice(5).replace("-", ".")
              : tr("변경 목록");
  function submit() {
    if (disabled) return;
    const risk =
      removed > count &&
      (d.owner.id !== d.me.id || balance(d.wallet) + count - removed < 0);
    if (needReason(d) || risk)
      open({
        title: tr("읽기표 일괄 저장"),
        reason: needReason(d),
        content: (
          <>
            <p>
              {tr(
                "{0} · {1}년 · 읽기표 {2}개",
                d.owner.name,
                d.year,
                command.sheets.length,
              )}
            </p>
            <p className="muted">
              {tr(
                "추가 {0}회 · 차감 {1}회 · 설정 변경 {2}건",
                count,
                removed,
                other,
              )}
            </p>
            {risk && (
              <p className="error">
                {d.owner.id === d.me.id
                  ? warning(tr, d.wallet, removed - count)
                  : warning(tr)}
              </p>
            )}
            {needReason(d) && (
              <p className="muted">
                {tr("이번에 저장하는 모든 변경에 같은 사유가 기록됩니다.")}
              </p>
            )}
          </>
        ),
        label: tr("저장"),
        onSubmit: async (f) => commit(f.reason),
      });
    else void run(() => commit());
  }
  return (
    <div className="selectionBar">
      {review && (
        <div
          className="selectionList"
          role="group"
          aria-label={tr("저장 전 확인")}
        >
          {details}
        </div>
      )}
      <div className="selectionActions">
        <button
          className="reviewSelection"
          title={tr("저장 전 변경 목록 확인")}
          aria-expanded={review}
          onClick={() => setReview(!review)}
        >
          <span aria-live="polite">
            <b>{primary}</b>
            <small>{secondary}</small>
          </span>
          <ChevronUp size={17} />
        </button>
        <button className="link" disabled={busy} onClick={discard}>
          {tr("초기화")}
        </button>
        <button className="btn" disabled={disabled} onClick={submit}>
          <Check aria-hidden /> {tr("한 번에 저장")}
        </button>
      </div>
    </div>
  );
}
