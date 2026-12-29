import { useCopy } from "@/utils/dom-language";
import { useState } from "react";
import { RotateCcw, ShieldCheck } from "lucide-react";
import {
  defaults,
  isSuper,
  permissions,
  scopes,
  switches,
  type DataAccess,
} from "@/supabase/functions/_shared/reading/access";
import type { Member } from "@/supabase/functions/_shared/reading/common";
import { Select, useApp } from "./ui";

export const dataLabels = {
  reading: "다른 회원의 읽기표",
  statistics: "묵상 댓글 집계",
  teams: "부서별 읽기량과 순위",
  comments: "미션 댓글 열람·작성·삭제",
} as const;
const keys = Object.keys(dataLabels) as (keyof DataAccess)[];
export const scopeLabels = {
  role: "역할 기본값",
  none: "차단",
  department: "내 부서만",
  all: "전체",
} as const;
function AccessForm({ member }: { member: Member }) {
  const tr = useCopy();
  const [values, setValues] = useState<DataAccess>(member.access ?? defaults);
  const base = permissions({ ...member, access: null });
  return (
    <>
      <div>
        <p>{tr("이 회원이 볼 수 있는 데이터를 선택하세요.")}</p>
        <small>
          {tr(
            "‘내 부서만’은 {0}님의 현재 소속을 따릅니다. 소속이 없으면 열람할 수 없습니다.",
            member.name,
          )}
        </small>
      </div>
      {keys.map((key) => {
        const scoped = key === "reading" || key === "statistics";
        const initial = scoped ? tr(scopeLabels[base[key]]) : tr("허용");
        return (
          <label key={key}>
            {tr(dataLabels[key])}
            <Select
              aria-label={tr(dataLabels[key])}
              name={key}
              value={values[key]}
              onChange={(e) => setValues({ ...values, [key]: e.target.value })}
            >
              {(scoped ? scopes : switches).map((v) => (
                <option value={v} key={v}>
                  {v === "role"
                    ? tr("역할 기본값 · ") + initial
                    : v === "all" && !scoped
                      ? tr("허용")
                      : tr(scopeLabels[v])}
                </option>
              ))}
            </Select>
          </label>
        );
      })}
      <div>
        <button
          className="link"
          type="button"
          onClick={() => setValues(defaults)}
        >
          <RotateCcw size={16} />
          {tr("모두 역할 기본값으로")}
        </button>
        <small>
          {tr(
            "본인 읽기표는 계속 사용할 수 있습니다. 개인별 순위와 권한 설정은 슈퍼 관리자 전용입니다.",
          )}
        </small>
      </div>
    </>
  );
}

export function AccessButton({ member }: { member: Member }) {
  const tr = useCopy();
  const { data: d, open, save, notify } = useApp();
  if (!isSuper(d.me) || member.super_admin) return null;
  const custom =
    member.access && keys.some((key) => member.access![key] !== "role");
  return (
    <button
      className={custom ? "soft customAccess" : "soft"}
      onClick={() =>
        open({
          title: member.name + tr(" · 데이터 권한"),
          label: tr("권한 저장"),
          content: <AccessForm member={member} />,
          onSubmit: async (fields) => {
            await save({
              type: "setMemberAccess",
              id: member.id,
              version: member.access?.version ?? null,
              settings: fields,
            });
            notify(member.name + tr("님의 데이터 권한을 저장했습니다."));
          },
        })
      }
    >
      <ShieldCheck size={16} />
      {tr("데이터 권한")}
      {custom ? tr(" · 개별 설정") : ""}
    </button>
  );
}
