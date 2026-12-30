import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  LoaderCircle,
  X,
} from "lucide-react";
import {
  buildSchedule,
  mergeSchedule,
  moveBook,
} from "@/domain/church/reading-schedule";
import { useCopy } from "@/utils/dom-language";
import {
  chaptersOf,
  type ReadingPlan,
} from "@/supabase/functions/_shared/reading/plan";
import { readingBooks, passageLabel, planTitle } from "./localize";
import { Select } from "./ui";

type BuilderProps = {
  year: number;
  scope: string;
  plan: ReadingPlan | null;
  initialDate: string;
  submitting: boolean;
};

function BookPicker({
  order,
  setOrder,
}: {
  order: number[];
  setOrder: (ids: number[]) => void;
}) {
  const tr = useCopy();
  const books = readingBooks(tr);
  const groups = [
    { label: tr("구약"), books: books.slice(0, 39) },
    { label: tr("신약"), books: books.slice(39) },
  ];
  return (
    <>
      <div className="between">
        <b>{tr("읽을 성경을 선택하세요")}</b>
        <button
          className="link"
          type="button"
          disabled={!order.length}
          onClick={() => setOrder([])}
        >
          {tr("선택 해제")}
        </button>
      </div>
      <div className="builderPresets">
        {[{ label: tr("전체"), books }, ...groups].map((group) => (
          <button
            type="button"
            key={group.label}
            className="soft"
            onClick={() => setOrder(group.books.map((b) => b.id))}
          >
            {group.label} · {tr("{0}권", group.books.length)}
          </button>
        ))}
      </div>
      <small>
        {tr(
          "전체·구약·신약을 누르면 선택 목록이 바뀝니다. 한 권씩 누르면 맨 뒤에 추가됩니다.",
        )}
      </small>
      <div className="builderScroll" tabIndex={0}>
        {groups.map((group) => (
          <section key={group.label}>
            <h3>{group.label}</h3>
            <div className="builderBooks">
              {group.books.map((b) => {
                const position = order.indexOf(b.id);
                return (
                  <button
                    type="button"
                    key={b.id}
                    aria-pressed={position >= 0}
                    aria-label={b.name}
                    onClick={() =>
                      setOrder(
                        position >= 0
                          ? order.filter((id) => id !== b.id)
                          : [...order, b.id],
                      )
                    }
                  >
                    {position >= 0 && <span>{position + 1}</span>}
                    {b.name}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

function BookOrder({
  order,
  setOrder,
}: {
  order: number[];
  setOrder: (ids: number[]) => void;
}) {
  const tr = useCopy();
  const books = readingBooks(tr);
  const positions = order.map((_, i) => (
    <option key={i} value={i}>
      {i + 1}
    </option>
  ));
  return (
    <div>
      <b>{tr("읽기 순서")}</b>
      {order.length > 1 && (
        <small>
          {tr("번호를 눌러 원하는 위치로 옮기거나 화살표로 순서를 바꾸세요.")}
        </small>
      )}
      <ol className="builderScroll builderOrder">
        {order.map((id, i) => {
          const book = books[id - 1];
          return (
            <li key={id}>
              <Select
                aria-label={tr("{0} 순서", book.name)}
                value={i}
                disabled={order.length === 1}
                onChange={(e) =>
                  setOrder(moveBook(order, i, Number(e.target.value)))
                }
              >
                {positions}
              </Select>
              <div className="grow">
                <b>{book.name}</b>
                <small>{tr("{0}장", book.size)}</small>
              </div>
              <button
                type="button"
                className="icon"
                aria-label={tr("{0} 위로", book.name)}
                disabled={i === 0}
                onClick={() => setOrder(moveBook(order, i, i - 1))}
              >
                <ArrowUp />
              </button>
              <button
                type="button"
                className="icon"
                aria-label={tr("{0} 아래로", book.name)}
                disabled={i === order.length - 1}
                onClick={() => setOrder(moveBook(order, i, i + 1))}
              >
                <ArrowDown />
              </button>
              <button
                type="button"
                className="icon"
                aria-label={tr("{0} 제외", book.name)}
                disabled={order.length === 1}
                onClick={() => setOrder(order.filter((b) => b !== id))}
              >
                <X />
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function PlanBuilder({
  year,
  scope,
  plan,
  initialDate,
  submitting,
}: BuilderProps) {
  const tr = useCopy();
  const steps = [tr("성경 고르기"), tr("순서와 분량"), tr("일정 확인")];
  const panel = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [order, setOrder] = useState<number[]>([]);
  const [start, setStart] = useState(initialDate);
  const [end, setEnd] = useState(year + "-12-31");
  const [daily, setDaily] = useState("4");
  const [even, setEven] = useState(false);
  const [title, setTitle] = useState(
    planTitle(tr, plan?.title) ?? tr("{0}년 성경읽기", year),
  );
  const [confirmed, setConfirmed] = useState(false);
  const books = readingBooks(tr);
  const total = order.reduce((sum, id) => sum + books[id - 1].size, 0);
  const result = buildSchedule({
    year,
    start,
    end,
    order,
    daily: even ? "even" : Number(daily),
  });
  const entries = result.error ? [] : Object.entries(result.days);
  const finish = entries.at(-1)?.[0];
  const existing = plan?.days ?? {};
  const preview =
    step === 2 && !result.error ? mergeSchedule(existing, result.days) : null;
  function changeStep(next: number) {
    panel.current?.closest("dialog")?.scrollTo(0, 0);
    setConfirmed(false);
    setStep(next);
  }
  return (
    <div className="planBuilder" ref={panel}>
      <ol className="builderSteps">
        {steps.map((name, i) => (
          <li
            key={name}
            aria-current={i === step ? "step" : undefined}
            className={i <= step ? "reached" : ""}
          >
            <span>{i < step ? <Check size={13} /> : i + 1}</span>
            {name}
          </li>
        ))}
      </ol>
      <div className="builderScope">
        <b>{scope}</b>
        <span aria-live="polite">
          {tr("{0}권, 총 {1}장", order.length, total.toLocaleString(tr.locale))}
        </span>
      </div>

      {step === 0 && <BookPicker order={order} setOrder={setOrder} />}
      {step === 1 && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <label>
              {tr("시작일")}
              <input
                type="date"
                min={year + "-01-01"}
                max={year + "-12-31"}
                required
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </label>
            <label>
              {tr("종료일")}
              <input
                type="date"
                min={start || year + "-01-01"}
                max={year + "-12-31"}
                required
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </label>
          </div>
          <div className="builderMode">
            <button
              type="button"
              aria-pressed={!even}
              onClick={() => setEven(false)}
            >
              {tr("장수 직접 입력")}
            </button>
            <button
              type="button"
              aria-pressed={even}
              onClick={() => setEven(true)}
            >
              {tr("기간에 맞춰 나누기")}
            </button>
          </div>
          {!even && (
            <label className="builderDaily">
              {tr("하루에 읽을 장수")}
              <input
                type="number"
                inputMode="numeric"
                min={1}
                required
                step={1}
                value={daily}
                onChange={(e) => setDaily(e.target.value)}
              />
            </label>
          )}
          <div aria-live="polite">
            {result.error === "dates" && (
              <p className="error">
                {tr(
                  "{0}년 안에서 시작일과 종료일을 순서대로 선택하세요.",
                  year,
                )}
              </p>
            )}
            {result.error === "daily" && (
              <p className="error">
                {tr("하루 장수는 1 이상의 정수로 입력하세요.")}
              </p>
            )}
            {result.error === "short" && (
              <div className="builderWarning">
                <p>
                  {tr(
                    "선택한 기간은 {0}일이고 {1}일이 필요합니다.",
                    result.available,
                    result.required,
                  )}
                </p>
                <button
                  className="link"
                  type="button"
                  onClick={() => setDaily(String(result.minimum))}
                >
                  {tr("하루 {0}장으로 변경", result.minimum)}
                  <ChevronRight />
                </button>
              </div>
            )}
            {!result.error && finish && (
              <div className="builderEstimate">
                <b>
                  {tr(
                    "{0} 완독 예정 · {1}일",
                    tr.shortDate(finish),
                    result.length,
                  )}
                </b>
                <small>
                  {even && total % result.length !== 0
                    ? tr(
                        "하루 {0}~{1}장씩 고르게 나눕니다.",
                        Math.floor(total / result.length),
                        Math.ceil(total / result.length),
                      )
                    : tr(
                        "매일 {0}장 · 마지막 날 {1}장",
                        chaptersOf(entries[0][1]).length,
                        chaptersOf(entries[entries.length - 1][1]).length,
                      )}
                </small>
                {finish !== end && (
                  <small>
                    {tr(
                      "완독 후 남은 {0}일은 변경하지 않습니다.",
                      result.available - result.length,
                    )}
                  </small>
                )}
              </div>
            )}
          </div>
          <BookOrder order={order} setOrder={setOrder} />
        </>
      )}

      {preview && finish && (
        <>
          <label>
            {tr("계획 이름")}
            <input
              name="title"
              value={title}
              required
              maxLength={60}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <input
            type="hidden"
            name="days"
            value={JSON.stringify(preview.days)}
          />
          <input type="hidden" name="start" value={start} />
          <div>
            <b>
              {tr(
                "{0}부터 {1}까지 · {2}일",
                tr.shortDate(start),
                tr.shortDate(finish),
                entries.length,
              )}
            </b>
            <small>
              {tr(
                "새 일정 {0}일 · 본문 변경 {1}일",
                preview.added,
                preview.changed.size,
              )}
            </small>
          </div>
          <ol
            className="builderScroll builderPreview"
            tabIndex={0}
            aria-label={tr("날짜별 읽기 범위")}
          >
            {entries.map(([date, ranges]) => (
              <li key={date}>
                <b>
                  {tr.shortDate(date)}
                  <small>{tr.weekday(date)}</small>
                </b>
                <div>
                  {preview.changed.has(date) && (
                    <del>{passageLabel(tr, existing[date])}</del>
                  )}
                  <strong>{passageLabel(tr, ranges)}</strong>
                  <small>{tr("{0}장", chaptersOf(ranges).length)}</small>
                </div>
              </li>
            ))}
          </ol>
          <small>
            {tr(
              "목록에 없는 날짜와 기존 읽기 기록, 묵상 댓글은 그대로 유지됩니다.",
            )}
          </small>
          {preview.changed.size > 0 && (
            <label className="builderConfirm">
              <input
                type="checkbox"
                required
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
              />
              {tr(
                "겹치는 날짜 {0}개의 본문을 변경합니다.",
                preview.changed.size,
              )}
            </label>
          )}
        </>
      )}

      <div className="builderActions">
        {step > 0 && (
          <button
            type="button"
            className="soft"
            disabled={submitting}
            onClick={() => changeStep(step - 1)}
          >
            {tr("이전")}
          </button>
        )}
        {/* Keep Enter in the date and pace fields from submitting an unfinished plan. */}
        {step < 2 && <button type="submit" hidden disabled />}
        {step < 2 ? (
          <button
            key="continue"
            type="button"
            className="btn grow"
            disabled={step === 0 ? !order.length : !!result.error}
            onClick={() => changeStep(step + 1)}
          >
            {step === 0 ? tr("다음") : tr("일정 미리보기")}
            <ChevronRight />
          </button>
        ) : (
          <button
            key="save"
            type="submit"
            className="btn grow"
            disabled={
              submitting ||
              !title.trim() ||
              !preview ||
              (!!preview.changed.size && !confirmed)
            }
          >
            {submitting ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              tr("계획 저장")
            )}
          </button>
        )}
      </div>
    </div>
  );
}
