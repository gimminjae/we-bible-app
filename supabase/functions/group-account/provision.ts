import type { SupabaseClient } from "@supabase/supabase-js";
import { createHash, randomBytes } from "node:crypto";
import { z } from "npm:zod@4.6.7";

export const loginName = z.string().trim().toLowerCase().normalize().regex(
  /^[a-z0-9가-힣._-]{1,40}$/,
);
export const digestCode = (value: string) =>
  createHash("sha256").update(value).digest("hex");

type Enrollment =
  & { group: string; login: string; name: string }
  & ({ actor: string } | { title: string });
export async function provision(admin: SupabaseClient, input: Enrollment) {
  const { group: g, login, name } = input;
  const initialPassword = randomBytes(15).toString("base64url");
  const created = await admin.auth.admin.createUser({
    email: crypto.randomUUID() + "@groups.webible.invalid",
    email_confirm: true,
    password: randomBytes(32).toString("base64url") + "aB1!",
    app_metadata: { wb_group_id: g, wb_login_name: login },
    user_metadata: { full_name: name },
  });
  if (created.error || !created.data.user) throw created.error;
  const uid = created.data.user.id;
  const fields = {
    g,
    uid,
    login,
    label: name,
    digest: digestCode(initialPassword),
  };
  const enrolled = "actor" in input
    ? await admin.rpc("wb_group_enroll", { ...fields, actor: input.actor })
    : await admin.rpc("wb_initialize_group", { ...fields, title: input.title });
  if (enrolled.error) {
    // Only compensate a definite DB rejection, never a transport timeout.
    if (["23505", "42501", "23503", "23514"].includes(enrolled.error.code)) {
      await admin.auth.admin.deleteUser(uid);
    }
    throw enrolled.error;
  }
  return { login, initialPassword };
}
