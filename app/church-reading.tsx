import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { useCallback, useEffect, useState } from "react";
import {
  AppState,
  BackHandler,
  Platform,
  View,
  Text,
  Pressable,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Reader from "@/components/church-reading/reader";
import { useTaskAd } from "@/hooks/use-task-ad";
import { useAuth } from "@/contexts/auth-context";
import { useChurchDetail } from "@/hooks/use-churches";
import { createSupabaseClient } from "@/lib/supabase-client";
import { KeyboardAvoidingLayout } from "@/components/ui/keyboard-layout";

// Only a small JPEG thumbnail crosses the bridge. The original stays on device.
async function pickPhoto(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.9,
  });
  if (result.canceled) return null;
  const { uri, width, height } = result.assets[0];
  const size = Math.min(width, height);
  const context = ImageManipulator.manipulate(uri);
  try {
    if (size > 0)
      context.crop({
        originX: Math.floor((width - size) / 2),
        originY: Math.floor((height - size) / 2),
        width: size,
        height: size,
      });
    const image = await context
      .resize({ width: 128, height: 128 })
      .renderAsync();
    try {
      const { base64 } = await image.saveAsync({
        base64: true,
        compress: 0.7,
        format: SaveFormat.JPEG,
      });
      if (!base64) throw Error("Photo encoding failed");
      return "data:image/jpeg;base64," + base64;
    } finally {
      image.release();
    }
  } finally {
    context.release();
  }
}
export default function ChurchReading() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { dataUserId, currentUser } = useAuth();
  const { churchDetail, isLoading, error } = useChurchDetail(id);
  const [back, setBack] = useState(0),
    [resume, setResume] = useState(0);
  const router = useRouter();
  const finish = useTaskAd();
  const exit = useCallback(async (recorded = false) => {
    if (router.canGoBack()) {
      if (recorded) finish();
      router.back();
    } else router.replace("/churches" as never);
  }, [finish, router]);
  const active =
    !!id &&
    !!currentUser &&
    dataUserId === currentUser.id &&
    !error &&
    churchDetail?.church.id === id;
  useEffect(() => {
    if (!active) return;
    const backSub = BackHandler.addEventListener("hardwareBackPress", () => {
      setBack((n) => n + 1);
      return true;
    });
    const focus = AppState.addEventListener("change", (state) => {
      if (state === "active") setResume((n) => n + 1);
    });
    return () => {
      backSub.remove();
      focus.remove();
    };
  }, [active]);
  const invoke = useCallback(
    async (endpoint: string, body?: string) => {
      const client = createSupabaseClient();
      const session = (await client.auth.getSession()).data.session;
      if (!active || !session || session.user.id !== dataUserId)
        return JSON.stringify({ status: 401, error: "로그인이 필요합니다." });
      const result = await client.functions.invoke("church-reading", {
        headers: { Authorization: "Bearer " + session.access_token },
        body: {
          church: id,
          endpoint,
          ...(body ? { body: JSON.parse(body) } : {}),
        },
      });
      if (result.error) {
        const response = result.error.context as Response | undefined;
        const detail = await response?.json?.().catch(() => null);
        return JSON.stringify({
          status: response?.status ?? 503,
          error:
            detail?.error ??
            "공동체 성경읽기에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.",
        });
      }
      return JSON.stringify({ status: 200, data: result.data });
    },
    [id, dataUserId, active],
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f6f9f7" }}>
      {active && churchDetail ? (
        <KeyboardAvoidingLayout>
          <Reader
            key={id + ":" + dataUserId}
            churchName={churchDetail.church.name}
            invoke={invoke}
            onExit={exit}
            pickPhoto={pickPhoto}
            back={back}
            resume={resume}
            web={Platform.OS === "web"}
            dom={{ style: { flex: 1 }, scrollEnabled: true }}
          />
        </KeyboardAvoidingLayout>
      ) : (
        <View className="flex-1 items-center justify-center gap-5 px-6">
          <Text>
            {isLoading
              ? "공동체를 불러오고 있어요."
              : "가입한 공동체에서 이용할 수 있습니다."}
          </Text>
          <Pressable onPress={() => void exit()}>
            <Text>공동체로 돌아가기</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}
