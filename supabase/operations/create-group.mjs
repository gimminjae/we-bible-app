// Server-side operator tool. Never import from the Expo application.
import { createClient } from "@supabase/supabase-js";
import { loginName, provision } from "../functions/group-account/provision.ts";

const [title, login, name] = Deno.args.map((v) => v.trim());
const url = Deno.env.get("SUPABASE_URL");
const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
if (
  !url || !key || Deno.args.length !== 3 || !title || !name ||
  title.length > 100 || name.length > 40 || !loginName.safeParse(login).success
) {
  throw new Error(
    "Set server environment and provide a group name, admin ID and display name.",
  );
}
const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const { data: group, error } = await admin.rpc("wb_reserve_group");
if (error || !group) {
  throw new Error(
    "Could not reserve a group ID. Check the target and migration.",
  );
}
const result = await provision(admin, {
  group,
  title,
  login: loginName.parse(login),
  name,
});
// This is the only copy of the activation code.
console.log(
  "단체 ID",
  group,
  "\n회원 ID",
  result.login,
  "\n임시 비밀번호",
  result.initialPassword,
);
