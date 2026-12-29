import { permissions } from "../_shared/reading/access.ts";
import { check, type Db } from "./db.ts";
import type { Member, Person } from "../_shared/reading/common.ts";
import { starterLook } from "../_shared/reading/avatar.ts";

// Only a missing wardrobe row gets a starter. A hidden look stays private.
export const profiles =
  "(members m left join member_avatars av on av.member_id=m.id)";
export const publicAvatar = `case when av.visible then av.look end avatar,
  case when av.member_id is null then hashtext(m.id::text) end avatar_seed`;

// Keep the seed server-side, including on comments where member IDs are private.
export function withAvatar<
  T extends Pick<Person, "avatar"> & { photo?: string | null },
>({ avatar_seed, ...profile }: T & { avatar_seed?: number | null }) {
  if (avatar_seed == null) return profile;
  return {
    ...profile,
    avatar: starterLook(avatar_seed),
    // A pre-existing photo still wins on screens allowed to show it.
    ...(profile.photo ? { preferPhoto: true } : {}),
  };
}
export const personFields = `${publicAvatar},m.id,coalesce(m.alias,m.name) as name,m.department_id,m.admin,m.active,
 (m.department_id is not null and (m.assigned_editor or m.team_leader)) editor, m.photo`;
export const memberFields =
  personFields +
  `,m.name as login_name, m.church_role,m.manual_department,m.team_leader,m.assigned_editor,m.assigned_admin,
   (m.church_role='super_admin') super_admin`;
export const accessField = `(select to_jsonb(a) - 'member_id' from member_access a where a.member_id=m.id) as access`;
export const canEdit = (me: Member, dept: string | null) =>
  me.admin || !!(dept && me.editor && me.department_id === dept);
export function allowOwner(
  me: Member,
  owner: { id: string; department_id: string | null; active: boolean },
) {
  check(permissions(me).sheet(owner));
}
export function allowWrite(
  me: Member,
  owner: { id: string; department_id: string | null },
) {
  check(
    me.id === owner.id ||
      (me.admin && permissions(me).roster(owner.department_id)),
    "다른 회원의 읽기표를 수정할 권한이 없습니다.",
  );
}
export async function member(db: Db, id: string) {
  return withAvatar(
    await db.one<Member>(
      `select ${memberFields},${accessField}
    from ${profiles} where m.id=$1 and m.active`,
      [id],
    ),
  );
}
