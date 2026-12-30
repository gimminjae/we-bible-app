// Dedicated loopback database with the real app schema and a small fake Auth adapter.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { Client } from "npm:pg@8.23.1";
import { handle } from "../functions/group-account/handler.ts";
import { runReading } from "../functions/church-reading/handler.ts";
import { today } from "../functions/_shared/reading/common.ts";
import { closePool } from "../functions/church-reading/db.ts";

const local = new URL(Deno.env.get("WB_READING_TEST_URL")!);
assert.equal(local.hostname, "127.0.0.1");
const root = new Client({ connectionString: local.href });
await root.connect();
const db = "account_test_" + crypto.randomUUID().replaceAll("-", "");
await root.query("create database " + db);
local.pathname = "/" + db;
Deno.env.set("SUPABASE_DB_URL", local.href);
const pg = new Client({ connectionString: local.href });
await pg.connect();
const file = (name: string) =>
  Deno.readTextFile(new URL("../" + name, import.meta.url));
const digest = (v: string) => createHash("sha256").update(v).digest("hex");
const id = () => crypto.randomUUID();
const pw = new Map<string, string>();
const users = new Map<
  string,
  { id: string; app_metadata: Record<string, string> }
>();
async function createUser(
  { email, app_metadata }: {
    email: string;
    app_metadata: Record<string, string>;
  },
) {
  const user = { id: id(), app_metadata };
  await pg.query("insert into auth.users values ($1,$2,$3)", [
    user.id,
    email,
    app_metadata,
  ]);
  users.set(user.id, user);
  return { data: { user } };
}
async function rpc(name: string, body: Record<string, string>) {
  assert.match(name, /^wb_group_[a-z]+$/);
  const args = Object.keys(body).map((k, i) => k + "=>$" + (i + 1));
  try {
    const { rows } = await pg.query(
      "select * from public." + name + "(" + args.join(",") + ")",
      Object.values(body),
    );
    return { data: name === "wb_group_finish" ? rows[0][name] : rows };
  } catch (e) {
    return { error: e };
  }
}
const fake = {
  admin: {
    rpc,
    auth: {
      admin: {
        createUser,
        updateUserById: (uid: string, { password }: { password: string }) => {
          pw.set(uid, password);
          return {};
        },
      },
    },
  },
  auth: {
    getUser: (uid: string) => ({ data: { user: users.get(uid) } }),
    signInWithPassword: async (
      { email, password }: { email: string; password: string },
    ) => {
      const user = users.get(
        (await pg.query("select id from auth.users where email=$1", [email]))
          .rows[0].id,
      );
      return user && pw.get(user.id) === password
        ? {
          data: {
            user,
            session: { access_token: user.id, refresh_token: id() },
          },
        }
        : { error: true, data: {} };
    },
  },
};
async function send(body: object, actor?: string, status = 200) {
  const res = await handle(
    new Request("http://localhost/", {
      method: "POST",
      headers: actor ? { authorization: "Bearer " + actor } : {},
      body: JSON.stringify(body),
    }),
    () => fake as never,
  );
  const value = await res.json();
  assert.equal(res.status, status, JSON.stringify(value));
  return value;
}
async function init(title: string) {
  const group =
    (await pg.query("select public.wb_reserve_group() g")).rows[0].g;
  const { data: { user } } = await createUser({
    email: id() + "@example.invalid",
    app_metadata: { wb_group_id: group, wb_login_name: "admin" },
  });
  const password = id();
  await pg.query(
    "select public.wb_initialize_group($1,$2,$3,'admin','Admin',$4)",
    [group, title, user.id, digest(password)],
  );
  await send({
    action: "login",
    group,
    login: "admin",
    password,
    newPassword: id(),
  });
  return { group, actor: user.id };
}
async function asUser(uid: string) {
  await pg.query("reset role");
  await pg.query("select set_config('request.jwt.claim.sub',$1,false)", [uid]);
  await pg.query("set role authenticated");
}
const denied = async (sql: string) =>
  await assert.rejects(pg.query(sql), { code: "42501" });
try {
  for (const role of ["anon", "authenticated", "service_role"]) {
    if (
      !(await pg.query("select 1 from pg_roles where rolname=$1", [role]))
        .rowCount
    ) await pg.query("create role " + role);
  }
  await pg.query(`create schema auth;
 create table auth.users(id uuid primary key,email text,raw_app_meta_data jsonb);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 create function auth.role() returns text language sql stable as $$ select 'authenticated'::text $$;
 grant usage on schema auth to authenticated;
 alter default privileges in schema public grant select,insert,update,delete on tables to authenticated;
 alter default privileges in schema public grant usage on sequences to authenticated;`);
  for (
    const sql of [
      "01_tables",
      "02_indexes",
      "03_functions_helpers",
      "04_functions_sync",
      "05_functions_rpc",
      "06_triggers",
      "07_grants",
      "08_rls",
    ]
  ) {
    await pg.query(await file("fresh-db/" + sql + ".sql"));
  }
  for (
    const sql of [
      "20261016041414_add_church_community",
      "20261020040857_use_static_community_bible_catalog",
      "20261229053035_church_reading",
    ]
  ) {
    let source = await file("migrations/" + sql + ".sql");
    if (
      (await pg.query(
        "select 1 from pg_roles where rolname='wb_reading_runtime'",
      )).rowCount
    ) source = source.replace(/create role wb_reading_runtime .*?;/, "");
    await pg.query(source);
  }
  const social =
    (await createUser({ email: "social@example.invalid", app_metadata: {} }))
      .data.user.id;
  for (const name of ["old1", "old2"]) {
    await pg.query("select set_config('request.jwt.claim.sub',$1,false)", [
      social,
    ]);
    await pg.query("select public.create_church($1,'')", [name]);
  }
  await pg.query(await file("migrations/20261229235219_group_accounts.sql"));
  const a = await init("A"), b = await init("B");
  const create = {
    action: "create",
    group: a.group,
    login: "Same",
    name: "Member",
  };
  await send(create, undefined, 403);
  await send(create, social, 403);
  await send(create, b.actor, 403);
  const issued = await send(create, a.actor);
  await send(create, a.actor, 409);
  const issuedB = await send({ ...create, group: b.group }, b.actor);
  const first = {
    action: "login",
    group: a.group,
    login: "same",
    password: issued.initialPassword,
  };
  await send({ ...first, password: issuedB.initialPassword }, undefined, 401);
  assert.deepEqual(await send(first), { changeRequired: true });
  const secret = id();
  const { access_token: member } = await send({
    ...first,
    newPassword: secret,
  });
  await send(first, undefined, 401);
  await send({ ...first, password: secret, newPassword: id() }, undefined, 401);
  assert.equal(
    (await send({ ...first, password: secret })).access_token,
    member,
  );
  await send({ ...first, group: b.group, password: secret }, undefined, 401);
  await send(create, member, 403);
  const list = await send({ action: "list", group: a.group }, a.actor);
  assert.equal(list.accounts.length, 2);
  assert.equal(
    list.accounts.find((m: { login: string }) => m.login === "same").pending,
    false,
  );
  await denied(
    "insert into public.church_memberships(church_id,user_id) values(" +
      b.group + ",'" + member + "')",
  );
  await denied(
    "insert into public.church_memberships(church_id,user_id) values(" +
      a.group + ",'" + social + "')",
  );
  await asUser(member);
  await denied(
    "select public.wb_group_accounts(" + a.group + ",'" + a.actor + "')",
  );
  await denied("select * from church_reading.group_accounts");
  await denied("select public.create_church('extra')");
  await denied(
    "insert into public.church_join_requests(church_id,requester_user_id) values(" +
      b.group + ",auth.uid())",
  );
  assert.deepEqual((await pg.query("select id from public.churches")).rows, [{
    id: a.group,
  }]);
  await pg.query(
    "insert into public.church_prayers(church_id,created_by_user_id,target) values($1,auth.uid(),'우리 기도')",
    [a.group],
  );
  const post = {
    request_id: id(),
    title: "첫 글",
    body: {
      type: "doc",
      content: [{
        type: "paragraph",
        content: [{ type: "text", text: "안녕하세요" }],
      }],
    },
    tags: [],
    post_type: "general",
    attachment_ids: [],
  };
  await pg.query("select public.church_community($1,'save_post',$2)", [
    a.group,
    post,
  ]);
  await asUser(a.actor);
  assert.equal(
    (await pg.query("select public.church_community($1,'list_posts') p", [
      a.group,
    ])).rows[0].p.items.length,
    1,
  );
  assert.equal(
    (await pg.query("select * from public.church_prayers")).rowCount,
    1,
  );
  await pg.query("select public.update_church_info($1,'New name','')", [
    a.group,
  ]);
  await pg.query("select public.get_church_member_metadata_fields($1)", [
    a.group,
  ]);
  await asUser(b.actor);
  await denied("select public.church_community(" + a.group + ",'list_posts')");
  await denied(
    "select public.get_church_member_metadata_fields(" + a.group + ")",
  );
  await denied("select public.update_church_info(" + a.group + ",'bad','')");
  assert.equal(
    (await pg.query("select * from public.church_prayers")).rowCount,
    0,
  );
  await asUser(social);
  await denied("select public.church_community(1,'list_posts')");
  assert.equal(
    (await pg.query("select * from public.church_memberships")).rowCount,
    0,
  );
  assert.equal(
    (await pg.query("select public.wb_current_group() g")).rows[0].g,
    null,
  );
  await pg.query("reset role");
  assert.equal(
    (await pg.query(
      "select * from public.church_memberships where user_id=$1",
      [social],
    )).rowCount,
    2,
  );
  const data = await runReading(member, {
    church: a.group,
    endpoint: "reading",
  });
  assert.ok(!("state" in data));
  const day = today(), sheet = data.sheets[0].id;
  const batch = (correction: boolean) =>
    runReading(member, {
      church: a.group,
      endpoint: "change?screen=reading",
      body: {
        requestId: id(),
        reason: "test",
        command: {
          type: "readingBatch",
          member: data.me.id,
          year: Number(day.slice(0, 4)),
          sheets: [{
            id: sheet,
            additions: correction
              ? []
              : [{ book: 1, chapters: [1, 2, 3], date: day }],
            decrements: correction
              ? [{ book: 1, chapter: 2, count: 1, expected: 1 }]
              : [],
          }],
        },
      },
    });
  await batch(false);
  const grass = async () =>
    (await pg.query("select public.wb_reading_grass() data")).rows[0].data;
  await asUser(member);
  assert.deepEqual(await grass(), [{ day, book: 1, chapters: [1, 2, 3] }]);
  await batch(true);
  assert.deepEqual(await grass(), [{ day, book: 1, chapters: [1, 3] }]);
  await asUser(a.actor);
  assert.deepEqual(await grass(), []);
  await pg.query("reset role");
  await assert.rejects(
    runReading(member, { church: b.group, endpoint: "home" }),
  );
  // Disabling a member must also block clients holding a previously issued session.
  await pg.query(
    "update church_reading.members set enabled=false where user_id=$1",
    [member],
  );
  await asUser(member);
  assert.deepEqual(await grass(), []);
  await denied("select public.church_community(" + a.group + ",'list_posts')");
  await pg.query("reset role");
  await send({ ...first, password: secret }, undefined, 401);
  await pg.query(
    "update church_reading.members set enabled=true where user_id=$1",
    [member],
  );
  await send({ ...first, password: secret });
  for (let i = 0; i < 10; i++) {
    await send({ ...first, password: "incorrect" }, undefined, 401);
  }
  await send({ ...first, password: secret }, undefined, 401);
  await pg.query(
    "update church_reading.group_accounts set window_start=now()-interval '6 minutes' where user_id=$1",
    [member],
  );
  await send({ ...first, password: secret });
  await pg.query("delete from public.church_memberships where user_id=$1", [
    member,
  ]);
  await send({ ...first, password: secret }, undefined, 401);
  await asUser(member);
  assert.equal(
    (await pg.query("select public.wb_current_group() g")).rows[0].g,
    null,
  );
  console.log(
    "PASS: scoped account provisioning, activation, personal, group, posts, prayers, reading, removal",
  );
} finally {
  await closePool();
  await pg.end();
  await root.query("drop database " + db + " with (force)");
  await root.end();
}
