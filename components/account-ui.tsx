import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { Image } from "expo-image";
import { valley } from "./valley";
import { AppIcon } from "./ui/feature";
import { useCopy } from "@/utils/use-copy";
import type { ReactNode } from "react";

export function ValleyCard({ children }: { children: ReactNode }) {
  return (
    <View style={ui.hero}>
      <Image
        source={{ uri: valley }}
        contentFit="cover"
        contentPosition={{ right: 0, top: "50%" }}
        style={StyleSheet.absoluteFill}
      />
      <Svg
        width="100%"
        height="100%"
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        <Defs>
          <LinearGradient id="mist" x1="0%" x2="100%" y1="0%" y2="0%">
            <Stop offset="0" stopColor="#E5F3E9" stopOpacity={0.99} />
            <Stop offset="0.34" stopColor="#E5F3E9" stopOpacity={0.9} />
            <Stop offset="0.74" stopColor="#E5F3E9" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#mist)" />
      </Svg>
      {children}
    </View>
  );
}
export function Brand() {
  const tr = useCopy();
  return (
    <View style={ui.row}>
      <View style={ui.logo}>
        <AppIcon name="book" size={23} color="white" />
      </View>
      <Text style={ui.brand}>{tr.en ? "We Bible" : "위바이블"}</Text>
    </View>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={ui.label}>{label}</Text>
      <TextInput
        style={ui.input}
        autoCorrect={false}
        autoCapitalize="none"
        placeholderTextColor="#83958F"
        accessibilityLabel={label}
        {...props}
      />
    </View>
  );
}
export function Action({
  title,
  onPress,
  disabled = false,
  icon,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        ui.action,
        { opacity: disabled ? 0.55 : pressed ? 0.78 : 1 },
      ]}
    >
      {icon}
      <Text style={ui.actionText}>{title}</Text>
    </Pressable>
  );
}
export function accountError(code: unknown, en: boolean) {
  switch (code instanceof Error ? code.message : code) {
    case "invalid":
      return en
        ? "Check the group ID, member ID and password format."
        : "단체 ID, 회원 ID와 비밀번호 형식을 확인해 주세요.";
    case "credentials":
      return en
        ? "Check your credentials. After repeated attempts, wait five minutes."
        : "로그인 정보를 확인해 주세요. 여러 번 시도했다면 5분 후에 다시 시도해 주세요.";
    case "forbidden":
      return en
        ? "Only your group’s super admin can manage accounts."
        : "소속 단체의 슈퍼관리자만 회원 계정을 관리할 수 있습니다.";
    case "duplicate":
      return en
        ? "This ID is taken in this group."
        : "이 단체에서 이미 사용 중인 ID입니다.";
    case "password":
      return en
        ? "Try a different password in a minute."
        : "1분 후 다른 비밀번호로 다시 시도해 주세요.";
    default:
      return en
        ? "Could not connect. Please try again."
        : "연결할 수 없습니다. 잠시 후 다시 시도해 주세요.";
  }
}
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F6F9F7" },
  body: {
    padding: 20,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    gap: 16,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  between: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  logo: {
    height: 38,
    width: 38,
    borderRadius: 13,
    backgroundColor: "#0E756A",
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    fontWeight: "800",
    fontSize: 21,
    letterSpacing: -0.8,
    color: "#124E46",
  },
  hero: {
    overflow: "hidden",
    backgroundColor: "#E0F2EA",
    padding: 21,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: "#D3E5D9",
    justifyContent: "center",
    gap: 9,
    minHeight: 176,
  },
  title: {
    fontWeight: "800",
    fontSize: 25,
    letterSpacing: -0.7,
    color: "#183E37",
    lineHeight: 34,
  },
  text: { fontSize: 15, color: "#526B63", lineHeight: 22 },
  label: { color: "#204E45", fontSize: 15, fontWeight: "700" },
  panel: {
    padding: 18,
    backgroundColor: "white",
    borderRadius: 21,
    gap: 15,
    borderWidth: 1,
    borderColor: "#DFE9E4",
  },
  input: {
    backgroundColor: "#F9FCFA",
    borderColor: "#D4E3DD",
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 14,
    minHeight: 49,
    color: "#153E35",
    fontSize: 16,
  },
  action: {
    minHeight: 50,
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 7,
    borderRadius: 14,
    backgroundColor: "#0E756A",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: { color: "white", fontWeight: "700", fontSize: 16 },
  error: { color: "#AC423B", lineHeight: 21, fontSize: 14 },
});
