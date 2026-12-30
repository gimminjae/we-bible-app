import { useCopy } from "@/utils/use-copy";
import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { useCallback, useRef, useState } from "react";
import {
  AppState,
  BackHandler,
  Platform,
  View,
  Text,
  Pressable,
} from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSQLiteContext } from "expo-sqlite";
import { setPendingBibleNavigation } from "@/utils/bible-storage";
import { BIBLE_BOOKS } from "@/utils/plan-db";
import { groupIdOf } from "@/lib/supabase";
import type {
  ChurchSectionName,
  BibleTarget,
} from "@/components/church-reading/ui";
import Reader from "@/components/church-reading/reader";
import { recordReadingPage } from "@/lib/navigation-ads";
import { useAuth } from "@/contexts/auth-context";
import { useMyChurches } from "@/hooks/use-churches";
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
export default function ChurchHome() {
  const tr = useCopy();
  const { id, passage } = useLocalSearchParams<{
    id: string;
    passage?: string;
  }>();
  const { dataUserId, currentUser } = useAuth();
  // The list already contains this membership. Do not fetch every prayer,
  // member and legacy plan before opening the home screen.
  const db = useSQLiteContext();
  const { churches, isFetching, error, refetch } = useMyChurches();
  const church = churches.find((item) => item.id === id);
  const refocused = useRef(false);
  const [back, setBack] = useState(0),
    [resume, setResume] = useState(0);
  const router = useRouter();
  const exit = useCallback(async () => {
    router.navigate("/settings");
  }, [router]);
  const active =
    groupIdOf(currentUser) === id &&
    !!church &&
    !!currentUser &&
    dataUserId === currentUser.id;
  const openSection = useCallback(
    async (section: ChurchSectionName, target?: BibleTarget) => {
      if (!active) return;
      if (section === "bible") {
        if (target) {
          const book = BIBLE_BOOKS[target.book - 1];
          if (
            !book ||
            !Number.isInteger(target.chapter) ||
            target.chapter < 1 ||
            target.chapter > book.maxChapter
          )
            return;
          await setPendingBibleNavigation(db, {
            bookCode: book.bookCode,
            chapter: target.chapter,
          });
        }
        router.navigate("/bible");
      } else if (section === "mypage") {
        router.navigate("/mypage");
      } else if (["theme-verse", "favorites", "grass"].includes(section)) {
        router.push(("/mypage/" + section) as never);
      } else if (
        ["community", "prayers", "members"].includes(section) ||
        (section === "accounts" && church?.myRole === "super_admin")
      ) {
        router.push(("/churches/" + id + "/" + section) as never);
      }
    },
    [active, church?.myRole, db, id, router],
  );
  const recordPage = useCallback(() => recordReadingPage(id), [id]);
  useFocusEffect(
    useCallback(() => {
      if (!active) return;
      if (refocused.current) setResume((n) => n + 1);
      refocused.current = true;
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
    }, [active]),
  );
  const invoke = useCallback(
    async (endpoint: string, body?: string) => {
      const client = createSupabaseClient();
      const session = (await client.auth.getSession()).data.session;
      if (!active || !session || session.user.id !== dataUserId)
        return JSON.stringify({
          status: 401,
          error: tr("로그인이 필요합니다."),
        });
      const result = await client.functions.invoke("church-reading", {
        headers: {
          "Accept-Language": tr.language,
          Authorization: "Bearer " + session.access_token,
        },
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
            (typeof detail?.error === "string"
              ? tr.system(detail.error)
              : null) ??
            tr(
              "공동체 성경읽기에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.",
            ),
        });
      }
      return JSON.stringify({ status: 200, data: result.data });
    },
    [id, dataUserId, active, tr],
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f6f9f7" }}>
      {active && church ? (
        <KeyboardAvoidingLayout>
          <Reader
            key={id + ":" + dataUserId}
            churchName={church.name}
            passage={typeof passage === "string" ? passage : ""}
            language={tr.language}
            onSection={openSection}
            invoke={invoke}
            onExit={exit}
            onPageChange={recordPage}
            pickPhoto={pickPhoto}
            back={back}
            resume={resume}
            web={Platform.OS === "web"}
            dom={{ style: { flex: 1 }, scrollEnabled: true }}
          />
        </KeyboardAvoidingLayout>
      ) : (
        <View className="flex-1 items-center justify-center gap-5 px-6">
          <Text style={{ color: "#124e46" }}>
            {isFetching
              ? tr("공동체를 불러오고 있어요.")
              : error
                ? tr("공동체를 불러오지 못했습니다.")
                : tr("가입한 공동체에서 이용할 수 있습니다.")}
          </Text>
          {error && (
            <Pressable
              onPress={() => void refetch()}
              accessibilityRole="button"
            >
              <Text style={{ color: "#0e756a" }}>{tr("다시 시도")}</Text>
            </Pressable>
          )}
          <Pressable onPress={exit} accessibilityRole="button">
            <Text style={{ color: "#0e756a" }}>
              {tr.en ? "Settings" : "설정"}
            </Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}
