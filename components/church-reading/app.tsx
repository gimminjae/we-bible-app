import { useCopy } from "@/utils/dom-language";
import { newRequestId } from "./request-id";

import {
  isSuper,
  permissions,
} from "@/supabase/functions/_shared/reading/access";
import { PersonalRankings } from "./personal-rankings";
import { useEffect, useState, useRef, useCallback } from "react";
import {
  BookOpen,
  House,
  ChevronLeft,
  ChartNoAxesColumn,
  Users,
  UserRound,
  Settings2,
  CalendarDays,
  LoaderCircle,
  CheckCircle2,
  RotateCw,
} from "lucide-react";
import {
  books,
  currentYear,
  type Dashboard,
} from "@/supabase/functions/_shared/reading/common";
import {
  request,
  type Bridge,
  type OpenSection,
  Select,
  Context,
  Dialog,
  Avatar,
  message,
  Problem,
  type View,
  type ModalData,
  type ChangeResult,
} from "./ui";
import { ScreenCache, screenRequest } from "./screen-cache";
import { Home, Ranking, Departments, ChurchLinks } from "./overview";
import { CommentStats } from "./comment-stats";
import { Mission } from "./mission";
import { Wardrobe } from "./wardrobe";
import { Plans } from "./plans";
import { Reading } from "./reading";
import { Admin, Profile } from "./admin";
const menu = [
  ["/", "홈", House],
  ["/reading", "내 읽기표", BookOpen],
  ["/plans", "계획", CalendarDays],
  ["/rankings", "순위", ChartNoAxesColumn],
  ["/departments", "부서", Users],
  ["/me", "내 정보", UserRound],
  ["/admin", "관리", Settings2],
] as const;

type Props = {
  doc: Document;
  churchName: string;
  passage: string;
  invoke: Bridge;
  pickPhoto: () => Promise<string | null>;
  onSection: OpenSection;
  onExit: () => Promise<void>;
  onPageChange: () => Promise<void>;
  back: number;
  resume: number;
};
export default function ReadingApp({
  doc,
  churchName,
  passage,
  invoke,
  pickPhoto,
  onSection,
  onExit,
  onPageChange,
  back,
  resume,
}: Props) {
  const tr = useCopy();

  const [data, set] = useState<Dashboard | null>(null);
  const [view, setView] = useState<View>({ path: "/" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [modal, open] = useState<ModalData | null>(null);
  const [toast, notify] = useState("");
  const [pending, setPending] = useState<View | null>(null);
  const [cache] = useState(() => new ScreenCache());
  // Report only committed screen changes. Refreshes, filters, book selection,
  // drafts and modal state do not represent a new page.
  const lastPage = useRef<string | null>(null);
  const page = !data
    ? null
    : view.path === "/departments"
      ? [view.path, view.department].join(":")
      : view.path === "/reading"
        ? [view.path, data.owner.id, data.sheet?.id, !!view.chapter].join(":")
        : view.path;
  useEffect(() => {
    const previous = lastPage.current;
    lastPage.current = page;
    if (page && previous && previous !== page)
      void onPageChange().catch(() => {});
  }, [page, onPageChange]);

  const lock = useRef(false);
  const draftRef = useRef<{
    owner: string;
    year: number;
    me: string;
    path: string;
  } | null>(null);
  const sequence = useRef(0);
  const bridge = useRef(invoke);
  useEffect(() => {
    bridge.current = invoke;
  }, [invoke]);
  const display = useCallback(
    (v: View, d: Dashboard) => {
      cache.remember(v, d);
      set(d);
      setView(v);
      setPending(null);
      setError("");
    },
    [cache, setError],
  );
  const handleError = useCallback(
    (e: unknown) => {
      if (e instanceof Problem && [401, 403].includes(e.status)) {
        cache.clear();
        set(null);
        open(null);
      }
      setPending(null);
      setError(message(e, tr));
    },
    [cache, tr, setError],
  );
  const refresh = useCallback(
    async (v: View, fresh = false) => {
      const generation = ++sequence.current;
      const hit = fresh ? undefined : cache.get(v);
      if (hit) {
        set(hit);
        setView(v);
        setError("");
        setPending(null);
        return;
      }
      setPending(v);
      try {
        const result = await request<Dashboard>(
          bridge.current,
          screenRequest(v, cache.current),
        );
        if (generation === sequence.current) display(v, result);
      } catch (e) {
        if (generation === sequence.current) handleError(e);
      }
    },
    [cache, display, handleError, setError],
  );
  const history = useRef<View[]>([]);
  const move = (v: View, replace = false) => {
    if (!replace && v.path !== view.path) history.current.push(view);
    if (history.current.length > 40) history.current.shift();
    open(null);
    doc.defaultView?.scrollTo(0, 0);
    if (
      v.draft &&
      v.path === "/reading" &&
      view.path === v.path &&
      !view.sheet &&
      data &&
      v.year === data.year &&
      (v.member || data.me.id) === data.owner.id
    ) {
      ++sequence.current;
      setPending(null);
      setView(v);
      return;
    }
    void refresh(v);
  };
  function guard(action: () => void, v?: View) {
    if (busy || lock.current) return;
    const draft = draftRef.current;
    if (
      !draft ||
      (v &&
        (v.path === "/reading" || v.path === "/mission") &&
        v.path === draft.path &&
        (v.member || draft.me) === draft.owner &&
        v.year === draft.year)
    )
      return action();
    open({
      title: tr("저장하지 않은 내용이 있어요"),
      label: tr("저장하지 않고 이동"),
      danger: true,
      content: tr("작성 중인 내용과 저장 전 변경 사항을 버리고 이동할까요?"),
      onSubmit: async () => {
        draftRef.current = null;
        action();
      },
    });
  }
  const go = (path: string, opts: Partial<View> = {}) => {
    const v = { year: data?.year, ...opts, path };
    guard(() => move(v), v);
  };
  function exit() {
    guard(() => void onExit());
  }
  function previous() {
    if (modal) {
      if (!busy) open(null);
      return;
    }
    if (!history.current.length || view.path === "/") return exit();
    guard(() => move(history.current.pop()!, true));
  }
  const reload = async () => {
    cache.invalidate();
    await refresh(view, true);
  };
  useEffect(() => {
    let alive = true;
    void Promise.resolve().then(() => {
      if (alive) return refresh({ path: "/" });
    });
    return () => {
      alive = false;
      cache.clear();
    };
  }, [refresh, cache]);
  const lastPassage = useRef("");
  const lastBack = useRef(back),
    lastResume = useRef(resume);
  useEffect(() => {
    if (lastBack.current !== back) {
      lastBack.current = back;
      previous();
    }
    // A deep link may highlight a chapter, never mutate a sheet. Use the
    // draft guard even when returning from another tab or a cold start.
    if (
      data &&
      !pending &&
      !busy &&
      !modal &&
      passage &&
      lastPassage.current !== passage
    ) {
      lastPassage.current = passage;
      const [book, chapter] = passage.split("-").map(Number);
      if (
        Number.isInteger(book) &&
        Number.isInteger(chapter) &&
        books[book - 1] &&
        chapter >= 1 &&
        chapter <= books[book - 1].size
      ) {
        lastResume.current = resume;
        guard(() =>
          move({
            path: "/reading",
            year: currentYear(),
            book,
            focusChapter: chapter,
            passage,
          }),
        );
        return;
      }
    }
    if (lastResume.current !== resume) {
      lastResume.current = resume;
      cache.invalidate();
      // On tab focus the native resume counter can arrive one render after
      // the passage. Do not replace that in-flight request with the old home.
      if (!pending && !lock.current && !draftRef.current && !modal)
        void refresh(view, true);
    }
  });
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(
      () => notify(""),
      toast.includes("회수") || toast.startsWith("Reclaimed ") ? 5500 : 2800,
    );
    return () => clearTimeout(timer);
  }, [toast]);
  async function run(f: () => Promise<unknown>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await f();
    } catch (e) {
      handleError(e);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function save(
    command: object,
    reason?: string,
    requestId: string = newRequestId(),
    afterSave?: View,
  ) {
    const dest = afterSave ?? view;
    const generation = ++sequence.current;
    const submit = () =>
      request<{ result: ChangeResult; state: Dashboard }>(
        bridge.current,
        screenRequest(dest, data, true),
        { command, reason, requestId },
      );
    let response;
    try {
      response = await submit();
    } catch (e) {
      if (e instanceof TypeError) response = await submit();
      else {
        if (e instanceof Problem && [401, 403].includes(e.status))
          handleError(e);
        throw e;
      }
    }
    cache.invalidate();
    if (generation === sequence.current) {
      display(dest, response.state);
      notify(tr("저장했습니다."));
    }
    return response.result;
  }
  if (!data)
    return (
      <div lang={tr.language} className="loading">
        {error ? (
          <>
            <p role="alert">{error}</p>
            <ChurchLinks openSection={onSection} />
            <button
              className="btn"
              onClick={() => void refresh({ path: "/" }, true)}
            >
              {tr("다시 시도")}
            </button>
            <button className="link" onClick={() => void onExit()}>
              {tr.en ? "Settings" : "설정"}
            </button>
          </>
        ) : (
          <>
            <LoaderCircle className="animate-spin" />
            {tr("공동체를 불러오고 있어요.")}
          </>
        )}
      </div>
    );
  const me = data.me;
  const routes = menu.map(
    ([path, label, icon]) => [path, tr(label), icon] as const,
  );
  const nav = routes.filter(
    ([p]) =>
      (p !== "/admin" || me.admin) &&
      (p !== "/rankings" || permissions(me).teams) &&
      (p !== "/departments" || permissions(me).departments),
  );
  return (
    <Context.Provider
      value={{
        data,
        view,
        draftRef,
        go,
        reload,
        open,
        busy,
        notify,
        save,
        run,
        exit,
        openSection: (section, target) =>
          guard(() => void onSection(section, target)),
        doc,
        pickPhoto,
      }}
    >
      <header lang={tr.language}>
        <div className="wrap top">
          <button
            className="brand readerBack"
            aria-label={
              view.path === "/"
                ? tr.en
                  ? "Settings"
                  : "설정"
                : tr("이전 화면")
            }
            onClick={previous}
          >
            {view.path === "/" ? (
              <Settings2 size={19} />
            ) : (
              <ChevronLeft size={19} />
            )}
            <svg aria-hidden="true" viewBox="0 0 48 48" width="36" height="36">
              <rect width="48" height="48" rx="14" fill="#0f766e" />
              <path
                fill="white"
                d="M8 15q8-1 14 4v19q-6-5-14-4zM40 15q-8-1-14 4v19q6-5 14-4zM22.5 5h3v12h-3zM19 9h10v3H19z"
              />
            </svg>
            <span title={churchName}>{churchName}</span>
            <strong>{tr("성경읽기")}</strong>
          </button>
          <nav aria-label={tr("공동체 메뉴")}>
            {nav.map(([path, label, Icon]) => (
              <button
                key={path}
                onClick={() => go(path)}
                aria-current={
                  path === (pending ?? view).path ||
                  (path === "/me" && (pending ?? view).path === "/avatar") ||
                  (path === "/plans" &&
                    (pending ?? view).path === "/mission") ||
                  (path === "/rankings" &&
                    (pending ?? view).path === "/personal-rankings") ||
                  (path === "/departments" &&
                    (pending ?? view).path === "/comment-stats")
                    ? "page"
                    : undefined
                }
              >
                <Icon size={19} />
                {label}
              </button>
            ))}
          </nav>
          <div className="tools">
            {view.path !== "/avatar" && (
              <div className="year">
                <CalendarDays size={17} />
                <Select
                  aria-label={tr("연도")}
                  value={pending?.year ?? data.year}
                  onChange={(e) =>
                    go(view.path === "/mission" ? "/plans" : view.path, {
                      ...(view.path === "/comment-stats" ? view : {}),
                      year: Number(e.target.value),
                    })
                  }
                >
                  {data.years.map((y) => (
                    <option key={y.year} value={y.year}>
                      {tr("{0}년", y.year)}
                      {y.closed ? tr(" · 마감") : ""}
                    </option>
                  ))}
                </Select>
              </div>
            )}
            <button aria-label={tr("내 프로필")} onClick={() => go("/me")}>
              <Avatar who={me} size={37} />
            </button>
          </div>
        </div>
      </header>
      {pending && (
        <div className="wrap page pagePending" role="status">
          <div className="between">
            <strong>
              {pending.path === "/avatar"
                ? tr("아바타 꾸미기")
                : pending.path === "/mission"
                  ? tr("말씀 미션")
                  : pending.path === "/personal-rankings"
                    ? tr("개인별 순위")
                    : pending.path === "/comment-stats"
                      ? tr("묵상 댓글 집계")
                      : (routes.find(([path]) => path === pending.path)?.[1] ??
                        tr("홈"))}
            </strong>
            <span className="muted">{tr("불러오는 중")}</span>
          </div>
          <div aria-hidden="true" className="card pad">
            <i />
            <i />
            <i />
          </div>
          <div aria-hidden="true" className="card pad">
            <i />
            <i />
          </div>
        </div>
      )}
      <main
        hidden={!!pending}
        lang={tr.language}
        className="wrap page"
        key={
          view.path === "/comment-stats" || view.path === "/personal-rankings"
            ? [view.path, data.me.id, view.department].join(":")
            : view.path === "/reading" || view.path === "/mission"
              ? [view.path, data.me.id, data.owner.id, data.year].join(":")
              : [
                  view.path,
                  view.sheet,
                  view.department,
                  view.member,
                  view.chapter,
                  data.year,
                ].join(":")
        }
      >
        {error && (
          <div className="alert between" role="alert">
            {error}
            <button onClick={() => setError("")}>{tr("닫기")}</button>
          </div>
        )}
        {view.path === "/avatar" ? (
          <Wardrobe />
        ) : view.path === "/reading" ? (
          <Reading />
        ) : view.path === "/personal-rankings" && isSuper(me) ? (
          <PersonalRankings />
        ) : view.path === "/comment-stats" &&
          permissions(me).statistics !== "none" ? (
          <CommentStats />
        ) : view.path === "/mission" ? (
          <Mission />
        ) : view.path === "/plans" ? (
          <Plans />
        ) : view.path === "/rankings" ? (
          <Ranking />
        ) : view.path === "/departments" ? (
          <Departments />
        ) : view.path === "/me" ? (
          <Profile />
        ) : view.path === "/admin" && me.admin ? (
          <Admin />
        ) : (
          <Home />
        )}
        <footer>
          <span>{churchName}</span>
          <button onClick={() => void run(reload)}>
            <RotateCw size={14} />
            {tr(
              "{0} 기준",
              new Date(data.updated).toLocaleTimeString(tr.locale, {
                timeZone: "Asia/Seoul",
                hour: "2-digit",
                minute: "2-digit",
              }),
            )}
          </button>
        </footer>
      </main>
      {modal && <Dialog config={modal} />}
      {busy && !modal && (
        <div className="saving" role="status">
          <LoaderCircle size={18} className="animate-spin" />
          {tr("처리 중")}
        </div>
      )}
      {toast && (
        <div role="status" className="toast">
          <CheckCircle2 size={19} />
          {toast}
        </div>
      )}
    </Context.Provider>
  );
}
