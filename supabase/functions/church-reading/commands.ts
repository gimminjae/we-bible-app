import {
  isSuper,
  scopes,
  switches,
  defaults,
  type DataAccess,
} from "../_shared/reading/access.ts";
import {
  randomAvatar,
  rollAvatar,
  saveAvatar,
  updateAvatar,
  reconcileWallet,
} from "./avatar.ts";
import { addComment, removeComment, changeComment } from "./comments.ts";
import { z } from "npm:zod@4.6.7";
import { Db, check, digest, normalize } from "./db.ts";
import { planCommand, resetPlan, deletePlanDays, updatePlan } from "./plans.ts";
import { accessField } from "./auth.ts";
import { applyReadingBatch } from "./reading-batch.ts";
import { books, type Member, today } from "../_shared/reading/common.ts";
const id = z.uuid(),
  name = z.string().trim().min(1).max(60).transform(normalize),
  year = z.int().min(2000).max(2100);
const date = z.iso.date().refine((d) => d <= today());
const reflection = z.never().optional(); // Reject retired memo fields, including on older clients.
const bookSelection = z.object({
  book: z.int().min(1).max(books.length),
  chapters: z.array(z.int().positive()).min(1).max(150),
  reflection,
});
const readingBatch = z
  .object({
    type: z.literal("readingBatch"),
    member: id,
    year,
    sheets: z
      .array(
        z
          .object({
            id,
            settings: z
              .object({
                name,
                archived: z.boolean(),
                // null denotes a new sheet with a client-generated UUID.
                before: z
                  .object({ name: z.string(), archived: z.boolean() })
                  .nullable(),
              })
              .optional(),
            additions: z
              .array(
                bookSelection
                  .extend({
                    date,
                    // Old clients send unique chapter numbers. Counted additions
                    // use a map so an older API rejects them instead of dropping repeats.
                    chapters: z.union([
                      bookSelection.shape.chapters,
                      z
                        .record(
                          z.string().regex(/^[1-9][0-9]{0,2}$/),
                          z.int().min(1).max(1000000),
                        )
                        .refine(
                          (c) =>
                            Object.keys(c).length > 0 &&
                            Object.keys(c).length <= 150,
                        ),
                    ]),
                  })
                  .strict(),
              )
              .max(5000),
            decrements: z
              .array(
                z
                  .object({
                    book: z.int().min(1).max(books.length),
                    chapter: z.int().positive(),
                    count: z.int().positive().max(1000000),
                    expected: z.int().positive(),
                  })
                  .strict(),
              )
              .max(1189)
              .default([]),
            // Only empty legacy change lists are compatible. History is read-only.
            changes: z.tuple([]).optional(),
          })
          .strict()
          .refine(
            (s) => !!s.settings || s.additions.length + s.decrements.length > 0,
          ),
      )
      .min(1)
      .max(100),
  })
  .strict();
export type ReadingBatch = z.infer<typeof readingBatch>;
const details = { name, color: z.string().regex(/^#[0-9A-Fa-f]{6}$/) };
const command = z.discriminatedUnion("type", [
  readingBatch,
  saveAvatar,
  randomAvatar,
  addComment,
  z
    .object({
      type: z.literal("setMemberAccess"),
      id,
      version: id.nullable(),
      settings: z
        .object({
          reading: z.enum(scopes),
          statistics: z.enum(scopes),
          teams: z.enum(switches),
          comments: z.enum(switches),
        })
        .strict(),
    })
    .strict(),
  removeComment,
  planCommand,
  resetPlan,
  deletePlanDays,
  z
    .object({
      type: z.literal("photo"),
      department: id.nullable(),
      photo: z
        .string()
        .max(20000)
        .regex(/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/),
    })
    .strict(),
  z.object({
    type: z.literal("department"),
    id: id.optional(),
    ...details,
    active: z.boolean(),
  }),
  z
    .object({
      type: z.literal("editMember"),
      id,
      alias: name.nullable(),
      department: id.nullable(),
      manual: z.boolean(),
      active: z.boolean(),
      editor: z.boolean(),
      admin: z.boolean(),
    })
    .strict(),
  z.object({ type: z.literal("year"), year, closed: z.boolean() }),
  z.object({
    type: z.literal("participation"),
    id,
    year,
    department: id.nullable(),
    included: z.boolean(),
  }),
]);
export const input = z.object({
  requestId: id,
  reason: z.string().trim().max(300).optional(),
  command,
});
type Body = z.infer<typeof input>;
export async function audit(
  db: Db,
  me: Member,
  action: string,
  detail: object,
  reason?: string,
  target?: string | null,
  dept?: string | null,
) {
  await db.all(
    "insert into audit_logs(actor,target,department_id,action,reason,detail) values($1,$2,$3,$4,$5,$6)",
    [me.id, target, dept, action, reason, detail],
  );
}
async function enroll(db: Db, member: string | null, y: number | null) {
  await db.all(
    `with enrolled as (
 insert into member_reading_years(member_id,year,ranking_department_id)
 select m.id,y.year,m.department_id from members m cross join reading_years y
 where m.active and not y.closed and ($1::uuid is null or m.id=$1) and ($2::int is null or y.year=$2)
 on conflict do nothing returning member_id,year)
 insert into reading_sheets(member_id,year,name) select member_id,year,'성경 일독' from enrolled`,
    [member, y],
  );
}
const reasonRequired = (reason?: string) =>
  check(reason, "변경 사유를 입력해 주세요.", 400);
async function handle(
  db: Db,
  me: Member,
  { command: c, reason }: Body,
  mid: string,
) {
  if (c.type === "randomAvatar") return rollAvatar(db, me.id, c);
  if (c.type === "saveAvatar") return updateAvatar(db, me.id, c);
  if (c.type === "addComment") return changeComment(db, me, c);
  if (c.type === "removeComment") {
    const result = await changeComment(db, me, c);
    return { ...result, ...(await reconcileWallet(db, me.id, me.id, mid)) };
  }
  if (c.type === "readingBatch") {
    const result = await applyReadingBatch(db, me, c, mid, reason);
    if (result.decremented <= result.added) return result;
    return { ...result, ...(await reconcileWallet(db, c.member, me.id, mid)) };
  }
  const log = (
    action: string,
    detail: object,
    target?: string | null,
    dept?: string | null,
  ) => audit(db, me, action, detail, reason, target, dept);
  if (
    c.type === "plan" ||
    c.type === "inheritPlan" ||
    c.type === "deletePlanDays"
  ) {
    const details = await updatePlan(db, me, c);
    await log(
      c.type === "deletePlanDays"
        ? "계획 날짜 삭제"
        : c.type === "plan"
          ? "계획 저장"
          : "공통 계획 적용",
      details,
      null,
      c.department,
    );
    return {};
  }
  if (c.type === "setMemberAccess") {
    check(isSuper(me), "슈퍼 관리자만 데이터 권한을 변경할 수 있습니다.");
    const target = await db.one<{
      protected: boolean;
      access: (DataAccess & { version: string }) | null;
    }>(
      `select exists(select 1 from members s where s.id=m.id and s.church_role='super_admin') as protected,
        ${accessField}
       from members m where m.id=$1 for update`,
      [c.id],
    );
    check(
      !target.protected && c.id !== me.id,
      "슈퍼 관리자 권한은 변경할 수 없습니다.",
    );
    check(
      (target.access?.version ?? null) === c.version,
      "권한이 이미 변경됐습니다. 새로고침 후 다시 시도해 주세요.",
      409,
    );
    const a = c.settings;
    await db.all(
      `insert into member_access(member_id,reading,statistics,teams,comments)
       values($1,$2,$3,$4,$5)
       on conflict(church_id,member_id) do update set reading=excluded.reading,statistics=excluded.statistics,
       teams=excluded.teams,comments=excluded.comments,version=gen_random_uuid()`,
      [c.id, a.reading, a.statistics, a.teams, a.comments],
    );
    const before = target.access ?? defaults;
    await log(
      "데이터 권한 변경",
      {
        before: {
          reading: before.reading,
          statistics: before.statistics,
          teams: before.teams,
          comments: before.comments,
        },
        after: a,
      },
      c.id,
    );
    return {};
  }
  if (c.type === "photo") {
    if (c.department) {
      check(me.admin);
      await db.one("update departments set photo=$1 where id=$2 returning id", [
        c.photo,
        c.department,
      ]);
    } else
      await db.one("update members set photo=$1 where id=$2 returning id", [
        c.photo,
        me.id,
      ]);
    await log("사진 변경", {}, c.department ? null : me.id, c.department);
    return {};
  }
  if (c.type === "department") {
    check(me.admin);
    const before = c.id
      ? await db.one<{ name: string; color: string; active: boolean }>(
          "select name,color,active from departments where id=$1",
          [c.id],
        )
      : null;
    if (c.id && !c.active) {
      check(
        !(await db.first(
          "select 1 from members where department_id=$1 and active",
          [c.id],
        )),
        "현재 소속 회원을 다른 부서로 옮긴 후 보관하세요.",
        409,
      );
    }
    const dep = await db.one<{ id: string }>(
      c.id
        ? "update departments set custom_name=true,name=$1,color=$2,active=$3 where id=$4 returning id"
        : "insert into departments(name,color,active) values($1,$2,$3) returning id",
      c.id ? [c.name, c.color, c.active, c.id] : [c.name, c.color, c.active],
    );
    await log(
      before ? "부서 수정" : "부서 생성",
      { before, after: c },
      null,
      dep.id,
    );
    return dep;
  }
  if (
    c.type === "editMember" ||
    c.type === "year" ||
    c.type === "participation"
  ) {
    check(me.admin);
    if (c.type === "year") {
      const before = await db.first(
        "select closed from reading_years where year=$1",
        [c.year],
      );
      check(before || !c.closed, "먼저 연도를 개설해 주세요.", 400);
      if (before && before.closed !== c.closed) reasonRequired(reason);
      await db.all(
        "insert into reading_years(year,closed) values($1,$2) on conflict(church_id,year) do update set closed=$2,changed_at=now()",
        [c.year, c.closed],
      );
      if (!c.closed) await enroll(db, null, c.year);
      await log(c.closed ? "연도 마감" : "연도 개설", {
        year: c.year,
        before,
        closed: c.closed,
      });
      return { year: c.year };
    }
    if (c.type === "participation") {
      reasonRequired(reason);
      const before = await db.one(
        "select included,ranking_department_id from member_reading_years where member_id=$1 and year=$2",
        [c.id, c.year],
      );
      await db.all(
        "update member_reading_years set included=$1,ranking_department_id=$2,exclusion_reason=$3 where member_id=$4 and year=$5",
        [c.included, c.department, c.included ? null : reason, c.id, c.year],
      );
      await log("연간 집계 변경", { before, after: c }, c.id, c.department);
      return {};
    }
    const before = await db.one<{
      church_role: string;
      assigned_admin: boolean;
      department_id: string | null;
      assigned_editor: boolean;
      manual_department: boolean;
      enabled: boolean;
      alias: string | null;
    }>(
      "select church_role,assigned_admin,department_id,assigned_editor,manual_department,enabled,alias from members where id=$1 for update",
      [c.id],
    );
    check(
      isSuper(me) ||
        (before.church_role === "member" && !before.assigned_admin && !c.admin),
      "관리자 변경은 공동체 대표만 가능합니다.",
    );
    check(
      before.church_role !== "super_admin" || c.active,
      "대표는 비활성화할 수 없습니다.",
      409,
    );
    if (c.manual && c.department)
      await db.one("select id from departments where id=$1 and active", [
        c.department,
      ]);
    const dept = c.manual ? c.department : before.department_id;
    const editor = !!(
      dept &&
      c.editor &&
      dept === before.department_id &&
      c.manual === before.manual_department &&
      c.active
    );
    await db.all(
      `update members set alias=$2,manual_department=$3,department_id=$4,
        team_leader=case when $3 then false else team_leader end,assigned_editor=$5,
        assigned_admin=$6,enabled=$7 where id=$1`,
      [c.id, c.alias, c.manual, dept, editor, c.admin, c.active],
    );
    if (c.active) await enroll(db, c.id, null);
    await log("회원 수정", { before, after: { ...c, editor } }, c.id);
    return {};
  }
  throw new Error("invalid command");
}
export async function mutate(db: Db, me: Member, body: Body) {
  const hash = digest(JSON.stringify(body));
  const params = [me.id, body.requestId, hash];
  const inserted = await db.first<{ id: string }>(
    "insert into mutation_requests(actor,request_id,payload_hash) values($1,$2,$3) on conflict do nothing returning id",
    params,
  );
  if (!inserted) {
    const prev = await db.one(
      "select payload_hash,result from mutation_requests where actor=$1 and request_id=$2",
      params.slice(0, 2),
    );
    check(prev.payload_hash === hash, "동일 요청의 내용이 달라졌습니다.", 409);
    return prev.result;
  }
  const result = await handle(db, me, body, inserted.id);
  await db.all("update mutation_requests set result=$1 where id=$2", [
    result,
    inserted.id,
  ]);
  return result;
}
