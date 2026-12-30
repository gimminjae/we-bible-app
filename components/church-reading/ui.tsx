import { useCopy } from "@/utils/dom-language";
import type {
  Look,
  RecoveredItem,
} from "@/supabase/functions/_shared/reading/avatar";
import { AvatarArt } from "./avatar-art";
import {
  type ReactNode,
  createContext,
  memo,
  useContext,
  useRef,
  useEffect,
  useState,
} from "react";
import {
  ChevronDown,
  ChevronRight,
  X,
  Camera,
  Check,
  PenLine,
  LoaderCircle,
} from "lucide-react";
import type { Dashboard } from "@/supabase/functions/_shared/reading/common";
export type View = {
  path: string;
  focusChapter?: number;
  passage?: string;
  year?: number;
  month?: number;
  day?: string;
  member?: string;
  sheet?: string;
  draft?: string;
  list?: boolean;
  department?: string;
  page?: number;
  chapter?: number;
  book?: number;
  all?: string;
  logPage?: number;
};
export type Fields = Record<string, string>;
export type ModalData = {
  title: string;
  // Multi-step forms supply their own navigation and final submit button.
  content: ReactNode | ((submitting: boolean) => ReactNode);
  label?: string;
  danger?: boolean;
  onSubmit?: (fields: Fields) => Promise<unknown>;
  reason?: boolean;
};
export type ChangeResult = {
  id?: string;
  recovered?: RecoveredItem[];
  preview?: Look;
};
export type ChurchSectionName =
  | "community"
  | "prayers"
  | "members"
  | "accounts"
  | "bible"
  | "theme-verse"
  | "favorites"
  | "grass"
  | "mypage";
export type BibleTarget = { book: number; chapter: number };
export type OpenSection = (
  section: ChurchSectionName,
  target?: BibleTarget,
) => Promise<void>;
export type AppContext = {
  openSection: (section: ChurchSectionName, target?: BibleTarget) => void;
  data: Dashboard;
  view: View;
  draftRef: React.RefObject<{
    owner: string;
    year: number;
    me: string;
    path: string;
  } | null>;
  go: (path: string, opts?: Partial<View>) => void;
  reload: () => Promise<void>;
  open: (v: ModalData | null) => void;
  busy: boolean;
  notify: (msg: string) => void;
  save: (
    command: object,
    reason?: string,
    requestId?: string,
    afterSave?: View,
  ) => Promise<ChangeResult>;
  run: (f: () => Promise<unknown>) => Promise<void>;
  exit: () => void;
  doc: Document;
  pickPhoto: () => Promise<string | null>;
};
export const Context = createContext<AppContext | null>(null);
export const useApp = () => useContext(Context)!;
export class Problem extends Error {
  constructor(
    public status: number,
    msg: string,
  ) {
    super(msg);
  }
}
export type Bridge = (endpoint: string, body?: string) => Promise<string>;
export async function request<T>(
  invoke: Bridge,
  endpoint: string,
  body?: object,
) {
  const res = JSON.parse(
    await invoke(endpoint, body ? JSON.stringify(body) : ""),
  );
  if (res.status !== 200) throw new Problem(res.status, res.error);
  return res.data as T;
}
export const message = (e: unknown, tr: ReturnType<typeof useCopy>) =>
  e instanceof Problem
    ? tr.system(e.message)
    : tr("연결에 실패했습니다. 다시 시도해 주세요.");
export function Select({
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="select">
      <select {...props}>{children}</select>
      <ChevronDown size={16} />
    </span>
  );
}
export function Reflection({ text }: { text: string | null }) {
  const tr = useCopy();
  return text ? (
    <div className="reflection">
      <b>
        <PenLine size={15} />
        {tr("비공개 묵상")}
      </b>
      <span>{text}</span>
    </div>
  ) : null;
}
export function Dialog({ config }: { config: ModalData }) {
  const tr = useCopy();
  const { open, busy } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState(""),
    [sending, setSending] = useState(false);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy && !sending) open(null);
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy && !sending) open(null);
      }}
    >
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          if (sending || busy) return;
          const fields = Object.fromEntries(
            new FormData(e.currentTarget),
          ) as Fields;
          setError("");
          setSending(true);
          try {
            await config.onSubmit?.(fields);
            open(null);
          } catch (err) {
            setError(message(err, tr));
          } finally {
            setSending(false);
          }
        }}
      >
        <div className="between">
          <h2 id="modal-title">{config.title}</h2>
          <button
            className="icon"
            type="button"
            disabled={busy || sending}
            aria-label={tr("닫기")}
            onClick={() => open(null)}
          >
            <X />
          </button>
        </div>
        {typeof config.content === "function"
          ? config.content(sending || busy)
          : config.content}
        {config.reason && (
          <label>
            {tr("수정 사유")}
            <input
              name="reason"
              required
              maxLength={300}
              placeholder={tr("변경하는 이유를 남겨 주세요")}
            />
          </label>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {typeof config.content !== "function" && (
          <button
            className={config.danger ? "btn danger" : "btn"}
            disabled={busy || sending}
          >
            {sending ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              config.label || tr("저장")
            )}
          </button>
        )}
      </form>
    </dialog>
  );
}
// Keep long member lists and comment threads stable while typing or filtering.
const ProfileArt = memo(AvatarArt);
export function Avatar({
  who,
  size = 40,
}: {
  who: {
    name: string;
    photo?: string | null;
    preferPhoto?: boolean;
    color?: string;
    avatar?: Look | null;
  };
  size?: number;
}) {
  const color =
    who.color ||
    ["#357c70", "#966541", "#4c6bac", "#976387"][who.name.charCodeAt(0) % 4];
  return (
    <span
      aria-hidden="true"
      className="avatar"
      style={{
        width: size,
        height: size,
        color,
        background: color + "16",
        fontSize: size * 0.38,
      }}
    >
      {who.avatar && !who.preferPhoto ? (
        <ProfileArt look={who.avatar} compact={size <= 52} />
      ) : who.photo ? (
        <img alt="" src={who.photo} />
      ) : (
        who.name[0]
      )}
    </span>
  );
}
export function Photo({
  who,
  dept = null,
}: {
  who: {
    name: string;
    photo: string | null;
    avatar?: Look | null;
    preferPhoto?: boolean;
  };
  dept?: string | null;
}) {
  const tr = useCopy();
  const { save, run, busy, notify, pickPhoto } = useApp();
  return (
    <button
      type="button"
      disabled={busy}
      aria-label={tr("사진 변경")}
      onClick={() =>
        void run(async () => {
          let photo;
          try {
            photo = await pickPhoto();
          } catch {
            throw new Problem(
              400,
              tr(
                "사진을 불러올 수 없습니다. 사진 접근 권한과 파일을 확인해 주세요.",
              ),
            );
          }
          if (!photo) return;
          await save({ type: "photo", department: dept, photo });
          notify(tr("사진이 변경되었습니다."));
        })
      }
      className={dept ? "photo" : "photo listrow profileUpload"}
    >
      {dept ? (
        <>
          <Avatar who={who} size={76} />
          <span className="photoBadge">
            <Camera size={16} />
          </span>
        </>
      ) : (
        <>
          <Camera size={18} />
          <span className="grow">
            <b>{who.photo ? tr("프로필 사진 변경") : tr("프로필 사진 등록")}</b>
            {who.photo && !who.preferPhoto && who.avatar && (
              <small>
                {tr(
                  "사진을 표시하려면 아바타 꾸미기에서 ‘프로필에 사용’을 꺼 주세요.",
                )}
              </small>
            )}
          </span>
          {who.photo && (
            <Avatar who={{ name: who.name, photo: who.photo }} size={36} />
          )}
          <ChevronRight size={18} />
        </>
      )}
    </button>
  );
}
export function Bar({ value, color }: { value: number; color?: string }) {
  const tr = useCopy();
  return (
    <div
      className="bar"
      role="progressbar"
      aria-label={tr("진행률")}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div style={{ width: value + "%", background: color }} />
    </div>
  );
}
export function Title({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="between heading">
      <h1>{title}</h1>
      {children}
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}
export function Toggle({
  name,
  checked,
  children,
}: {
  name: string;
  checked?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="toggle">
      <input type="checkbox" name={name} defaultChecked={checked} />
      <span>
        <Check size={16} />
      </span>
      {children}
    </label>
  );
}
