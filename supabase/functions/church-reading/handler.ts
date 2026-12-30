import { readingError } from "../_shared/reading/messages.ts";
import { createClient } from "@supabase/supabase-js";
import { z } from "npm:zod@4.6.7";
import { dashboard, screens } from "./dashboard.ts";
import { member } from "./auth.ts";
import { input, mutate } from "./commands.ts";
import { check, HttpError, transaction } from "./db.ts";

const requestSchema = z
  .object({
    church: z.string().regex(/^[1-9][0-9]{0,18}$/),
    endpoint: z.string().max(4096),
    body: input.optional(),
  })
  .strict();

export function runReading(actor: string, payload: unknown) {
  const { church, endpoint, body } = requestSchema.parse(payload);
  const [action, query] = endpoint.split("?");
  const params = new URLSearchParams(query);
  check((action === "change") === !!body, "잘못된 요청입니다.", 400);
  const screen = z.enum(screens).parse(body ? params.get("screen") : action);
  return transaction(church, actor, !!body, async (db, id) => {
    const me = await member(db, id);
    if (!body) return dashboard(db, me, params, screen);
    const result = await mutate(db, me, body);
    const current =
      (body.command.type === "editMember" && body.command.id === id) ||
        body.command.type === "photo"
        ? await member(db, id)
        : me;
    const state = await dashboard(db, current, params, screen);
    return { state, result };
  });
}
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization,apikey,x-client-info,content-type,accept-language",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "private,no-store",
};
export async function handle(req: Request) {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers, status: 204 });
  }
  try {
    check(req.method === "POST", "잘못된 요청입니다.", 405);
    const bearer = req.headers
      .get("Authorization")
      ?.match(/^Bearer (\S+)$/i)?.[1];
    check(bearer, "로그인이 필요합니다.", 401);
    const auth = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { data, error } = await auth.auth.getUser(bearer);
    check(!error && data.user, "다시 로그인해 주세요.", 401);
    const raw = await req.text();
    check(
      new TextEncoder().encode(raw).length <= 1048576,
      "한 번에 저장할 내용이 너무 많습니다.",
      413,
    );
    const payload = requestSchema.parse(JSON.parse(raw));
    check(data.user.app_metadata.wb_group_id === payload.church);
    return Response.json(await runReading(data.user.id, payload), {
      headers,
    });
  } catch (e) {
    const code = (e as { code?: string }).code;
    const failure = e instanceof HttpError
      ? e
      : code === "42501"
      ? new HttpError(403, "이 공동체의 성경읽기에 접근할 수 없습니다.")
      : code === "23505"
      ? new HttpError(409, "이미 등록된 이름입니다.")
      : e instanceof z.ZodError ||
          e instanceof SyntaxError ||
          ["22P02", "23503", "23514", "22003"].includes(code ?? "")
      ? new HttpError(400, "입력한 값과 범위를 확인하세요.")
      : new HttpError(
        500,
        "성경읽기를 불러올 수 없습니다. 잠시 후 다시 시도해 주세요.",
      );
    if (failure.status === 500) {
      console.error("reading failure", code ?? (e as Error).name);
    }
    return Response.json(
      {
        error: readingError(
          failure.message,
          req.headers.get("accept-language")?.split(/[-,;]/)[0].toLowerCase() ??
            "ko",
        ),
      },
      { status: failure.status, headers },
    );
  }
}
