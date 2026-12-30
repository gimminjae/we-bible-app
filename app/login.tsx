import { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardScrollView } from "@/components/ui/keyboard-scroll-view";
import { AppleIcon } from "@/components/ui/icons/AppleIcon";
import { GoogleIcon } from "@/components/ui/icons/GoogleIcon";
import { KakaoIcon } from "@/components/ui/icons/KakaoIcon";
import {
  Action,
  Brand,
  Field,
  ValleyCard,
  accountError,
  ui,
} from "@/components/account-ui";
import { useAuth } from "@/contexts/auth-context";
import { signInGroup } from "@/lib/group-account";
import { isAppleOAuthConfigured, type SocialProvider } from "@/lib/supabase";
import { useCopy } from "@/utils/use-copy";

export default function Login() {
  const {
    signInWithOAuth,
    isConfigured,
    isLoadingSession,
    currentUser,
    isSyncingData,
    lastError,
    clearLastError,
  } = useAuth();
  const { en } = useCopy();
  const [groupMode, selectGroup] = useState(false);
  const [group, setGroup] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [changing, change] = useState(false);
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  function reset(mode: boolean) {
    selectGroup(mode);
    setMessage("");
    clearLastError();
    change(false);
    setPassword("");
    setNext("");
    setRepeat("");
  }
  async function submit(provider?: SocialProvider) {
    if (busy || !isConfigured) return;
    setBusy(true);
    setMessage("");
    clearLastError();
    try {
      if (provider) {
        await signInWithOAuth(provider);
        return;
      }
      if (
        changing &&
        (next.length < 8 || next !== repeat || next === password)
      ) {
        setMessage(
          en
            ? "Choose a new password of at least 8 characters and repeat it."
            : "기존과 다른 8자 이상의 비밀번호를 두 번 동일하게 입력해 주세요.",
        );
        return;
      }
      const result = await signInGroup(
        group,
        login,
        password,
        changing ? next : undefined,
      );
      if (result === "change") change(true);
    } catch (error) {
      if (error instanceof Error && error.message === "OAUTH_CANCELLED") return;
      setMessage(
        provider
          ? en
            ? "Sign-in failed. Please try again."
            : "소셜 로그인에 실패했습니다. 다시 시도해 주세요."
          : accountError(error, en),
      );
    } finally {
      setBusy(false);
    }
  }
  const providers = [
    {
      id: "google",
      name: "Google",
      Icon: GoogleIcon,
      bg: "#FFFFFF",
      color: "#253E38",
    },
    {
      id: "kakao",
      name: en ? "Kakao" : "카카오",
      Icon: KakaoIcon,
      bg: "#FEE500",
      color: "#341F1B",
    },
    {
      id: "apple",
      name: "Apple",
      Icon: AppleIcon,
      bg: "#151D1A",
      color: "#FFFFFF",
    },
  ] as const;
  const pending = !!currentUser || isLoadingSession || isSyncingData;
  return (
    <SafeAreaView style={ui.screen}>
      <KeyboardScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          ui.body,
          {
            flexGrow: 1,
            justifyContent: "center",
            maxWidth: 490,
            paddingVertical: 28,
          },
        ]}
      >
        <Brand />
        <ValleyCard>
          <Text style={[ui.title, { maxWidth: "73%" }]}>
            {groupMode
              ? en
                ? "Read with\nyour group"
                : "우리 단체와\n함께 읽는 말씀"
              : en
                ? "A moment\nin the Word"
                : "오늘도 말씀과\n가까이"}
          </Text>
        </ValleyCard>
        {pending ? (
          <ActivityIndicator color="#0E756A" size="large" />
        ) : (
          <>
            <View
              style={[
                ui.row,
                {
                  backgroundColor: "#E5EEE9",
                  padding: 5,
                  borderRadius: 16,
                  gap: 3,
                },
              ]}
            >
              {[false, true].map((mode) => (
                <Pressable
                  key={String(mode)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: groupMode === mode }}
                  disabled={busy}
                  onPress={() => reset(mode)}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    padding: 12,
                    borderRadius: 12,
                    backgroundColor:
                      mode === groupMode ? "white" : "transparent",
                  }}
                >
                  <Text
                    style={[
                      ui.label,
                      { color: mode === groupMode ? "#0D7166" : "#587368" },
                    ]}
                  >
                    {mode
                      ? en
                        ? "Group"
                        : "단체 회원"
                      : en
                        ? "Personal"
                        : "개인 회원"}
                  </Text>
                </Pressable>
              ))}
            </View>
            {groupMode ? (
              <View style={ui.panel}>
                {!changing ? (
                  <>
                    <Field
                      label={en ? "Group ID" : "단체 ID"}
                      keyboardType="number-pad"
                      maxLength={19}
                      value={group}
                      onChangeText={setGroup}
                      placeholder={en ? "Group number" : "단체 번호"}
                    />
                    <Field
                      label={en ? "Member ID" : "회원 ID"}
                      value={login}
                      onChangeText={setLogin}
                      maxLength={40}
                      autoComplete="username"
                    />
                    <Field
                      label={en ? "Password" : "비밀번호"}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry
                      autoComplete="current-password"
                      onSubmitEditing={() => void submit()}
                    />
                  </>
                ) : (
                  <>
                    <Text style={ui.label}>
                      {en ? "First sign-in" : "처음 로그인하셨네요"} · {group} /{" "}
                      {login}
                    </Text>
                    <Text style={ui.text}>
                      {en
                        ? "Replace your temporary password with at least 8 characters."
                        : "임시 비밀번호를 8자 이상의 새 비밀번호로 변경해 주세요."}
                    </Text>
                    <Field
                      label={en ? "New password" : "새 비밀번호"}
                      value={next}
                      onChangeText={setNext}
                      secureTextEntry
                      autoComplete="new-password"
                    />
                    <Field
                      label={en ? "Confirm password" : "새 비밀번호 확인"}
                      value={repeat}
                      onChangeText={setRepeat}
                      secureTextEntry
                      autoComplete="new-password"
                      onSubmitEditing={() => void submit()}
                    />
                  </>
                )}
                <Action
                  title={
                    busy
                      ? "…"
                      : changing
                        ? en
                          ? "Save and sign in"
                          : "변경하고 로그인"
                        : en
                          ? "Sign in"
                          : "단체 로그인"
                  }
                  disabled={
                    !isConfigured ||
                    busy ||
                    !group ||
                    !login.trim() ||
                    !password
                  }
                  onPress={() => void submit()}
                />
                {changing ? (
                  <Pressable disabled={busy} onPress={() => reset(true)}>
                    <Text style={ui.label}>{en ? "Back" : "이전으로"}</Text>
                  </Pressable>
                ) : (
                  <Text style={ui.text}>
                    {en
                      ? "Use the credentials issued by your group admin."
                      : "단체 관리자가 발급한 정보로 로그인해 주세요."}
                  </Text>
                )}
              </View>
            ) : (
              <View style={{ gap: 12 }}>
                {providers.map(({ id, name, Icon, bg, color }) =>
                  id === "apple" &&
                  Platform.OS !== "ios" &&
                  !isAppleOAuthConfigured() ? null : (
                    <Pressable
                      key={id}
                      accessibilityRole="button"
                      disabled={!isConfigured || busy}
                      onPress={() => void submit(id)}
                      style={({ pressed }) => [
                        ui.action,
                        {
                          backgroundColor: bg,
                          opacity: pressed || busy ? 0.65 : 1,
                          borderWidth: 1,
                          borderColor: id === "google" ? "#D6E3DE" : bg,
                        },
                      ]}
                    >
                      <Icon size={21} color={color} />
                      <Text style={[ui.actionText, { color }]}>
                        {en
                          ? "Continue with " + name
                          : name +
                            (id === "apple" ? "로 로그인" : "로 계속하기")}
                      </Text>
                    </Pressable>
                  ),
                )}
              </View>
            )}
            {(!isConfigured || message || lastError) && (
              <Text accessibilityRole="alert" style={ui.error}>
                {message || accountError("unavailable", en)}
              </Text>
            )}
          </>
        )}
      </KeyboardScrollView>
    </SafeAreaView>
  );
}
