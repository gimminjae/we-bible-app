import { createSupabaseClient } from "@/lib/supabase-client";

export type GroupMember = {
  login: string;
  display_name: string;
  pending: boolean;
};
export type IssuedAccount = { login: string; initialPassword: string };

async function request<T>(body: Record<string, string>) {
  const { data, error } = await createSupabaseClient().functions.invoke<T>(
    "group-account",
    { body },
  );
  if (error) {
    const detail = await (error.context as Response | undefined)
      ?.json?.()
      .catch(() => null);
    throw new Error(detail?.error || "unavailable");
  }
  if (!data) throw new Error("unavailable");
  return data;
}
export function listAccounts(group: string) {
  return request<{ accounts: GroupMember[] }>({ action: "list", group });
}
export function issueAccount(group: string, login: string, name: string) {
  return request<IssuedAccount>({ action: "create", group, login, name });
}
export async function signInGroup(
  group: string,
  login: string,
  password: string,
  newPassword?: string,
) {
  const result = await request<
    { changeRequired: true } | { access_token: string; refresh_token: string }
  >({
    action: "login",
    group: group.trim(),
    login: login.trim(),
    password,
    ...(newPassword ? { newPassword } : {}),
  });
  if ("changeRequired" in result) return "change";
  // Use the normal auth provider. It binds local state, profile and caches to this UUID.
  const { error } = await createSupabaseClient().auth.setSession(result);
  if (error) throw new Error("unavailable");
  return "ok";
}
