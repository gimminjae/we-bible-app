import { useCallback, useState } from "react";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Action, Field, accountError, ui } from "@/components/account-ui";
import { KeyboardScrollView } from "@/components/ui/keyboard-scroll-view";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useCopy } from "@/utils/use-copy";
import {
  issueAccount,
  listAccounts,
  type IssuedAccount,
  type GroupMember,
} from "@/lib/group-account";
import { useAuth } from "@/contexts/auth-context";
import { groupIdOf } from "@/lib/supabase";

export default function Accounts() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const group = groupIdOf(useAuth().currentUser);
  const { en } = useCopy();
  const router = useRouter();
  const [members, setMembers] = useState<GroupMember[]>();
  const [login, setLogin] = useState("");
  const [name, setName] = useState("");
  const [created, setCreated] = useState<IssuedAccount>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      if (group === id)
        void listAccounts(group)
          .then(({ accounts }) => {
            if (active) setMembers(accounts);
          })
          .catch((e) => {
            if (active) setError(accountError(e, en));
          });
      return () => {
        active = false;
        setCreated(undefined);
      };
    }, [en, group, id]),
  );
  async function create() {
    if (!members || busy || group !== id) return;
    setError("");
    setBusy(true);
    try {
      const account = await issueAccount(group, login.trim(), name.trim());
      setCreated(account);
      setMembers([
        { login: account.login, display_name: name.trim(), pending: true },
        ...members,
      ]);
      setLogin("");
      setName("");
    } catch (e) {
      setError(accountError(e, en));
    } finally {
      setBusy(false);
    }
  }
  return (
    <SafeAreaView style={ui.screen}>
      <ScreenHeader
        title={en ? "Member accounts" : "단체 계정 관리"}
        onBack={() => router.back()}
      />
      <KeyboardScrollView
        contentContainerStyle={ui.body}
        keyboardShouldPersistTaps="handled"
      >
        <Text selectable style={ui.title}>
          {en ? "Group ID" : "단체 ID"} · {group}
        </Text>
        {created ? (
          <View style={ui.panel}>
            <Text style={ui.label}>
              {created.login} · {en ? "Temporary password" : "임시 비밀번호"}
            </Text>
            <Text
              selectable
              style={{ fontSize: 21, fontWeight: "700", color: "#0E756A" }}
            >
              {created.initialPassword}
            </Text>
            <Text style={ui.text}>
              {en
                ? "Shown once. Share privately with this member. They will set a new password on first sign-in."
                : "이 화면에서만 확인할 수 있습니다. 해당 회원에게만 전달해 주세요. 첫 로그인 때 비밀번호를 변경합니다."}
            </Text>
            <Action
              title={en ? "Done" : "확인 완료"}
              onPress={() => setCreated(undefined)}
            />
          </View>
        ) : members ? (
          <View style={ui.panel}>
            <Field
              label={en ? "Member name" : "회원 이름"}
              value={name}
              maxLength={40}
              onChangeText={setName}
            />
            <Field
              label={en ? "Member ID" : "회원 ID"}
              value={login}
              onChangeText={setLogin}
              maxLength={40}
              placeholder={
                en ? "Korean, a–z, 0–9, . _ -" : "한글, 영문, 숫자, . _ -"
              }
            />
            <Action
              title={busy ? "…" : en ? "Issue account" : "회원 계정 발급"}
              disabled={busy || !name.trim() || !login.trim()}
              onPress={() => void create()}
            />
          </View>
        ) : !error ? (
          <ActivityIndicator />
        ) : null}
        {!!error && (
          <Text style={ui.error} accessibilityRole="alert">
            {error}
          </Text>
        )}
        {members && (
          <View style={ui.panel}>
            <Text style={ui.label}>
              {en ? "Issued accounts" : "발급한 계정"} · {members.length}
            </Text>
            {members.map((m) => (
              <View key={m.login} style={ui.between}>
                <View style={{ flex: 1 }}>
                  <Text style={ui.label}>{m.display_name}</Text>
                  <Text selectable style={ui.text}>
                    {m.login}
                  </Text>
                </View>
                <Text style={ui.text}>
                  {m.pending
                    ? en
                      ? "Pending"
                      : "첫 로그인 전"
                    : en
                      ? "Active"
                      : "사용 중"}
                </Text>
              </View>
            ))}
          </View>
        )}
      </KeyboardScrollView>
    </SafeAreaView>
  );
}
