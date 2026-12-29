// Isolated integration test. It creates a disposable database on a loopback PostgreSQL server.
import assert from "node:assert/strict";
import { Client } from "npm:pg@8.23.1";
import { handle, runReading } from "../functions/church-reading/handler.ts";
import { closePool } from "../functions/church-reading/db.ts";
import { today } from "../functions/_shared/reading/common.ts";
import { initialLook } from "../functions/_shared/reading/avatar.ts";
import { standings } from "../functions/_shared/reading/activity.ts";

const local = new URL(Deno.env.get("WB_READING_TEST_URL")!);
assert.equal(local.hostname, "127.0.0.1");
const root = new Client({ connectionString: local.href });
await root.connect();
const database = "reading_test_" + crypto.randomUUID().replaceAll("-", "");
await root.query("create database " + database);
local.pathname = "/" + database;
Deno.env.set("SUPABASE_DB_URL", local.href);
const pg = new Client({ connectionString: local.href });
const admin = crypto.randomUUID(),
  plain = crypto.randomUUID(),
  editor = crypto.randomUUID(),
  other = crypto.randomUUID(),
  deputy = crypto.randomUUID();
const day = today(),
  year = Number(day.slice(0, 4));
const call = async (
  actor: string,
  endpoint: string,
  church = "1",
  body?: object,
) => {
  const result = await runReading(actor, { church, endpoint, body });
  return "state" in result ? result.state : result;
};
const change = (
  actor: string,
  command: object,
  screen = "home",
  requestId = crypto.randomUUID(),
  church = "1",
) =>
  call(actor, "change?screen=" + screen, church, {
    command,
    requestId,
    reason: "테스트",
  });
const denied = async (p: Promise<unknown>) =>
  await assert.rejects(
    p,
    (e: unknown) =>
      [403, 404].includes((e as { status: number }).status) ||
      (e as { code: string }).code === "42501",
  );
try {
  await pg.connect();
  for (const role of ["anon", "authenticated"]) {
    if (
      !(await pg.query("select 1 from pg_roles where rolname=$1", [role]))
        .rowCount
    )
      await pg.query("create role " + role);
  }
  // Exercise actual We Bible columns and foreign keys, including account deletion.
  const tables = await Deno.readTextFile(
    new URL("../fresh-db/01_tables.sql", import.meta.url),
  );
  const schema = tables.slice(
    tables.indexOf("create table if not exists public.user_profiles"),
    tables.indexOf("create table if not exists public.church_join_requests"),
  );
  await pg.query(`
 create schema auth;
 create table auth.users(id uuid primary key);
 insert into auth.users values ('${admin}'),('${plain}'),('${editor}'),('${other}'),('${deputy}');
 ${schema}
 insert into churches(id,name,created_by_user_id,super_admin_user_id) values(1,'A','${admin}','${admin}'),(2,'B','${other}','${other}');
 insert into teams(id,church_id,name,leader_user_id,created_by_user_id) values(1,1,'기쁨','${editor}','${admin}'),(2,1,'동행',null,'${admin}'),(3,2,'기쁨',null,'${other}');
 insert into church_memberships(church_id,user_id,team_id,role) values(1,'${admin}',1,'super_admin'),(1,'${plain}',1,'member'),(1,'${editor}',1,'member'),
 (1,'${other}',2,'member'),(1,'${deputy}',2,'deputy_admin'),(2,'${plain}',3,'member'),(2,'${other}',3,'super_admin');
 insert into user_profiles(user_id,display_name) select distinct user_id,'회원'||left(user_id::text,3) from church_memberships;
 `);
  const existing = await pg.query(
    "select 1 from pg_roles where rolname='wb_reading_runtime'",
  );
  const migration = await Deno.readTextFile(
    new URL("../migrations/20261229053035_church_reading.sql", import.meta.url),
  );
  await pg.query(
    existing.rowCount
      ? migration.replace(/create role wb_reading_runtime .*?;/, "")
      : migration,
  );
  await pg.query("set role authenticated");
  await assert.rejects(pg.query("select * from church_reading.members"), {
    code: "42501",
  });
  await pg.query("reset role");
  assert.equal(
    (await handle(new Request("http://localhost/", { method: "POST" }))).status,
    401,
  );
  await denied(call(admin, "home", "2"));
  const [first, parallel] = await Promise.all([
    call(plain, "reading"),
    call(plain, "reading"),
  ]);
  assert.equal(first.sheets[0].id, parallel.sheets[0].id);
  await denied(call(plain, "departments"));
  const actor = first.me.id,
    sheet = first.sheets[0].id,
    another = crypto.randomUUID();
  assert.equal(first.me.admin, false);
  assert.equal((await call(editor, "home")).me.editor, true);
  const second = await call(plain, "reading", "2");
  assert.notEqual(actor, second.me.id);
  assert.notEqual(first.me.department_id, second.me.department_id);
  assert.equal((await call(admin, "admin")).members.length, 5);
  await denied(call(plain, "personal-rankings"));
  await denied(call(deputy, "personal-rankings"));
  await denied(call(editor, "admin"));
  await denied(call(other, "reading?member=" + actor));
  await call(editor, "reading?member=" + actor);
  await denied(call(other, "reading?member=" + actor, "2"));
  const batch = {
    type: "readingBatch",
    member: actor,
    year,
    sheets: [
      {
        id: sheet,
        additions: [
          { book: 1, chapters: [1, 2, 3], date: day },
          { book: 2, chapters: { "1": 10 }, date: day },
        ],
        decrements: [],
      },
      {
        id: another,
        settings: { name: "두 번째", archived: false, before: null },
        additions: [{ book: 1, chapters: [1], date: day }],
        decrements: [],
      },
    ],
  };
  await denied(change(editor, batch));
  const request = crypto.randomUUID();
  const [read, replayed] = await Promise.all([
    change(plain, batch, "reading", request),
    change(plain, batch, "reading", request),
  ]);
  assert.equal(read.ownerStats.total, replayed.ownerStats.total);
  assert.equal(read.ownerStats.total, 14);
  assert.equal(read.ownerStats.count, 4);
  assert.equal(read.entries.length, 3);
  assert.ok(read.entries.some((e) => e.chapter === 1 && e.end_chapter === 3));
  assert.equal(read.wallet.chapters, 14);
  assert.equal((await call(plain, "home", "2")).wallet.chapters, 0);
  assert.equal((await call(plain, "rankings")).teams[0].total, 14);
  assert.equal(
    standings(
      (await call(admin, "personal-rankings")).personalRankings,
      "chapters",
      "year",
      "all",
    )[0].score,
    14,
  );
  const plan = {
    type: "plan",
    year,
    title: "함께 읽기",
    department: null,
    version: null,
    days: { [day]: [{ book: 1, start: 1, end: 3 }] },
  };
  await denied(change(editor, plan));
  const planned = await change(admin, plan, "plans");
  const version = planned.plan!.version;
  assert.equal((await call(plain, "plans", "2")).plan, null);
  await assert.rejects(change(admin, plan), { status: 409 });
  const post = { type: "addComment", day, version, body: "묵상 테스트" };
  await assert.rejects(
    change(plain, { ...post, version: crypto.randomUUID() }),
    { status: 409 },
  );
  const commented = await change(plain, post, "mission&day=" + day);
  assert.equal(commented.wallet.comments, 1);
  const thread = await call(other, "mission?day=" + day);
  assert.equal(thread.comments[0].body, post.body);
  const del = { type: "removeComment", id: thread.comments[0].id };
  await denied(change(other, del));
  assert.equal(
    (await call(editor, "comment-stats")).commentStats.find(
      (m) => m.id === actor,
    )?.total,
    1,
  );
  assert.equal(
    standings(
      (await call(admin, "personal-rankings")).personalRankings,
      "comments",
      "all",
      "all",
    )[0].score,
    1,
  );
  const look = { ...initialLook, outfit: "david" };
  const dressed = await change(
    plain,
    { type: "saveAvatar", version: null, visible: true, expectedCost: 5, look },
    "avatar",
  );
  assert.equal(dressed.wallet.spent, 5);
  assert.equal(
    (await call(admin, "mission?day=" + day)).comments[0].avatar?.outfit,
    "david",
  );
  const roll = await change(
    plain,
    { type: "randomAvatar", version: dressed.wallet.version, expectedCost: 5 },
    "avatar",
  );
  assert.equal(roll.wallet.randomSpent, 5);
  const down = await change(plain, {
    ...batch,
    sheets: [
      {
        id: sheet,
        additions: [],
        decrements: [{ book: 2, chapter: 1, count: 5, expected: 10 }],
      },
    ],
  });
  assert.equal(down.wallet.chapters, 9);
  assert.equal(down.wallet.spent, 5);
  const removed = await change(plain, del);
  assert.equal(removed.wallet.spent, 0);
  assert.equal(removed.wallet.comments, 0);
  assert.deepEqual(removed.wallet.owned, []);
  const settings = {
    reading: "department",
    statistics: "department",
    teams: "none",
    comments: "none",
  };
  const grant = { type: "setMemberAccess", id: actor, version: null, settings };
  await denied(change(deputy, grant));
  await change(admin, grant, "admin");
  await denied(change(plain, post));
  await denied(call(plain, "rankings"));
  await denied(call(plain, "personal-rankings"));
  assert.ok(
    (await call(plain, "comment-stats")).commentStats.every(
      (m) => m.department_id === first.me.department_id,
    ),
  );
  assert.equal((await call(plain, "home")).teams.length, 0);
  assert.equal((await call(plain, "home", "2")).teams.length, 1);
  const days = {
    type: "deletePlanDays",
    year,
    department: null,
    version,
    dates: [day],
  };
  await denied(change(deputy, days));
  assert.deepEqual((await change(admin, days, "plans")).plan?.days, {});
  const template = JSON.parse(
    await Deno.readTextFile(
      new URL("../../components/church-reading/2027.json", import.meta.url),
    ),
  );
  const refs = Object.values(template).flat() as {
    book: number;
    start: number;
    end: number;
  }[];
  assert.equal(Object.keys(template).length, 330);
  assert.equal(
    refs.reduce((count, r) => count + r.end - r.start + 1, 0),
    1189,
  );
  await change(admin, { type: "year", year: 2027, closed: false });
  const old = await call(admin, "plans?year=2027");
  await change(admin, {
    ...plan,
    year: 2027,
    days: template,
    version: old.plan?.version ?? null,
  });
  assert.equal(
    Object.keys((await call(plain, "plans?year=2027")).plan!.days).length,
    330,
  );
  await change(admin, { type: "year", year: 2001, closed: false });
  const past = 2001 + "-12-31";
  await change(admin, {
    ...plan,
    year: 2001,
    days: { [past]: [{ book: 1, start: 1, end: 1 }] },
  });
  const prior = await call(other, "plans?year=" + 2001);
  await assert.rejects(
    change(other, { ...post, day: past, version: prior.plan!.version }),
    { status: 409 },
  );
  await pg.query(
    "update church_memberships set team_id=2 where user_id=$1 and church_id=1",
    [plain],
  );
  await denied(call(editor, "reading?member=" + actor));
  assert.equal((await call(plain, "home")).monthly, 9);
  await pg.query(
    "delete from church_memberships where user_id=$1 and church_id=1",
    [plain],
  );
  await denied(call(plain, "home"));
  assert.equal((await call(plain, "reading", "2")).me.id, second.me.id);
  console.log(
    "PASS: membership, tenant boundaries, RLS, batches, rankings, permissions, avatars, comments, corrections and departure",
  );
} finally {
  await closePool();
  await pg.end();
  await root.query("drop database " + database + " with (force)");
  await root.end();
}
