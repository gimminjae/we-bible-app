import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "npm:zod@4.6.7";
import { digestCode, loginName as login, provision } from "./provision.ts";

const group = z.string().regex(/^[1-9]\d{0,18}$/).refine((v) =>
  BigInt(v) <= 9223372036854775807n
);
const password = z.string().min(8).max(128).refine((v) =>
  new TextEncoder().encode(v).length <= 72
);
const input = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("list"), group }),
  z.strictObject({
    action: z.literal("create"),
    group,
    login,
    name: z.string().trim().min(1).max(40),
  }),
  z.strictObject({
    action: z.literal("login"),
    group,
    login,
    password,
    newPassword: password.optional(),
  }),
]);
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST,OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization,apikey,x-client-info,content-type",
  "Cache-Control": "no-store",
};
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers });
const failure = (error: string, status = 400) => reply({ error }, status);
const options = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
};
function clients() {
  const url = Deno.env.get("SUPABASE_URL")!;
  // Never give the privileged client a user session, even across requests.
  return {
    admin: createClient(
      url,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      options,
    ),
    auth: createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, options).auth,
  };
}
type Clients = { admin: SupabaseClient; auth: SupabaseClient["auth"] };
export async function handle(req: Request, connect: () => Clients = clients) {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (req.method !== "POST") return failure("invalid", 405);
  try {
    const raw = await req.text();
    if (raw.length > 4096) return failure("invalid", 413);
    const parsed = input.safeParse(JSON.parse(raw));
    if (!parsed.success) return failure("invalid");
    const body = parsed.data;
    const g = body.group;
    const { admin, auth } = connect();
    if (body.action === "login") {
      const denied = () => failure("credentials", 401);
      const digest = digestCode(body.password);
      const lookup = await admin.rpc("wb_group_attempt", {
        g,
        login: body.login,
        digest,
        claim: !!body.newPassword,
      });
      if (lookup.error) throw lookup.error;
      const account = lookup.data?.[0];
      if (!account) return denied();
      if (account.pending) {
        if (!body.newPassword) return reply({ changeRequired: true });
        if (body.newPassword === body.password) return failure("invalid");
        const result = await admin.auth.admin.updateUserById(account.uid, {
          password: body.newPassword,
        });
        if (result.error) return failure("password");
      } else if (body.newPassword) return denied();
      const { data, error } = await auth.signInWithPassword({
        email: account.address,
        password: body.newPassword ?? body.password,
      });
      if (
        error || !data.session || data.user?.id !== account.uid ||
        data.user.app_metadata.wb_group_id !== g
      ) return denied();
      const finish = await admin.rpc("wb_group_finish", {
        g,
        uid: account.uid,
        digest: account.pending ? digest : null,
      });
      if (finish.error) throw finish.error;
      if (!finish.data) return denied();
      const { access_token, refresh_token } = data.session;
      return reply({ access_token, refresh_token });
    }
    const token = req.headers.get("authorization")?.match(/^Bearer (\S+)$/i)
      ?.[1];
    if (!token) return failure("forbidden", 403);
    const user = (await auth.getUser(token)).data.user;
    const actor = user?.id;
    if (!actor || user.app_metadata.wb_group_id !== g) {
      return failure("forbidden", 403);
    }
    const roster = await admin.rpc("wb_group_accounts", { g, actor });
    if (roster.error?.code === "42501") return failure("forbidden", 403);
    if (roster.error) throw roster.error;
    if (body.action === "list") return reply({ accounts: roster.data });
    if (roster.data.some((a: { login: string }) => a.login === body.login)) {
      return failure("duplicate", 409);
    }
    return reply(
      await provision(admin, {
        group: g,
        actor,
        login: body.login,
        name: body.name,
      }),
    );
  } catch (e) {
    if ((e as { code?: string })?.code === "23505") {
      return failure("duplicate", 409);
    }
    return e instanceof SyntaxError
      ? failure("invalid")
      : failure("unavailable", 503);
  }
}
