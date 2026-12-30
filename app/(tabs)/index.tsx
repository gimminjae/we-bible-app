import { Redirect, useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Action, Brand, ValleyCard, ui } from "@/components/account-ui";
import { AppIcon, type AppIconName } from "@/components/ui/feature";
import { BibleGrass } from "@/components/bible-grass";
import { ThemeVerseSummaryCard } from "@/components/mypage/theme-verse-summary-card";
import { useAuth } from "@/contexts/auth-context";
import { getUserDisplayName, groupIdOf } from "@/lib/supabase";
import { getBookName } from "@/services/bible";
import { todayString } from "@/lib/date";
import { useCopy } from "@/utils/use-copy";
import { getBibleSearchInfo } from "@/utils/bible-storage";
import { getAllPlans, type PlanListItem } from "@/utils/plan-db";
import {
  getCurrentThemeVerseYear,
  getThemeVerseByYear,
  type ThemeVerseRecord,
} from "@/utils/theme-verse-db";

export default function Start() {
  const group = groupIdOf(useAuth().currentUser);
  return group ? (
    <Redirect href={("/churches/" + group) as never} />
  ) : (
    <PersonalHome />
  );
}

function PersonalHome() {
  const db = useSQLiteContext();
  const { currentUser } = useAuth();
  const tr = useCopy();
  const router = useRouter();
  const year = getCurrentThemeVerseYear();
  const [verse, setVerse] = useState<ThemeVerseRecord | null>(null);
  const [passage, setPassage] = useState("");
  const [plan, setPlan] = useState<PlanListItem | null>();
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reload, retry] = useState(0);
  const name = getUserDisplayName(currentUser);
  useFocusEffect(
    useCallback(() => {
      let active = true;
      if (reload > 0) setFailed(false);
      const load = async () => {
        const [location, goal, plans] = await Promise.allSettled([
          getBibleSearchInfo(db),
          getThemeVerseByYear(db, year),
          getAllPlans(db),
        ]);
        if (!active) return;
        const last = location.status === "fulfilled" ? location.value : null;
        setPassage(
          last
            ? getBookName(last.bookCode, tr.language) +
                " " +
                last.chapter +
                (tr.en ? "" : "장")
            : "",
        );
        if (goal.status === "fulfilled") setVerse(goal.value);
        if (plans.status === "fulfilled") {
          const today = todayString();
          setPlan(
            plans.value.find(
              (p) => p.startDate <= today && p.endDate >= today,
            ) ??
              plans.value[0] ??
              null,
          );
        }
        setFailed([location, goal, plans].some((r) => r.status === "rejected"));
        setLoading(false);
      };
      void load();
      return () => {
        active = false;
      };
    }, [db, year, tr, reload]),
  );
  const shortcuts: [AppIconName, string, string, string][] = [
    [
      "bookmark-outline",
      tr.en ? "Saved verses" : "관심 성경구절",
      "favorites",
      "#AD6A35",
    ],
    ["heart-outline", tr.en ? "Prayers" : "기도 목록", "prayers", "#BB5C66"],
    ["calendar-outline", tr.en ? "Plans" : "읽기 계획", "plans", "#426FA3"],
  ];
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={ui.screen}>
      <ScrollView contentContainerStyle={ui.body}>
        <View style={ui.between}>
          <Brand />
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/mypage")}
            style={ui.row}
          >
            <AppIcon name="person-circle-outline" size={26} />
            <Text style={ui.label}>{tr.en ? "My page" : "내 정보"}</Text>
          </Pressable>
        </View>
        <View style={{ gap: 4 }}>
          <Text style={ui.text}>
            {new Date().toLocaleDateString(tr.locale, {
              month: "long",
              day: "numeric",
              weekday: "long",
            })}
          </Text>
          <Text style={ui.title}>
            {name
              ? tr("{0}님, 반가워요!", name)
              : tr.en
                ? "Welcome!"
                : "반가워요!"}
          </Text>
        </View>
        <ValleyCard>
          <View style={[ui.row, { maxWidth: "72%" }]}>
            <AppIcon name="book-outline" color="#155E54" />
            <Text style={[ui.label, { flexShrink: 1 }]}>
              {passage
                ? tr.en
                  ? "Continue reading"
                  : "이어서 읽기"
                : tr.en
                  ? "Bible"
                  : "성경읽기"}
            </Text>
          </View>
          {passage ? (
            <Text style={[ui.title, { maxWidth: "75%" }]}>{passage}</Text>
          ) : null}
          <View style={{ alignSelf: "flex-start", marginTop: 9 }}>
            <Action
              icon={<AppIcon name="book-outline" color="white" />}
              title={tr.en ? "Read Bible" : "성경 읽기"}
              onPress={() => router.push("/bible")}
            />
          </View>
        </ValleyCard>
        {failed && (
          <Pressable
            accessibilityRole="button"
            onPress={() => retry((n) => n + 1)}
          >
            <Text style={ui.error}>
              {tr.en
                ? "Some data did not load. Tap to retry."
                : "일부 정보를 불러오지 못했어요. 눌러서 다시 시도해 주세요."}
            </Text>
          </Pressable>
        )}
        <View style={[ui.panel, ui.between, { paddingHorizontal: 5, gap: 0 }]}>
          {shortcuts.map(([icon, label, path, color]) => (
            <Pressable
              key={path}
              accessibilityRole="button"
              style={{ alignItems: "center", flex: 1, gap: 7 }}
              onPress={() => router.push(("/mypage/" + path) as never)}
            >
              <AppIcon name={icon} color={color} size={25} />
              <Text style={[ui.label, { fontSize: 13, textAlign: "center" }]}>
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
        {plan !== undefined && (
          <Pressable
            accessibilityRole="button"
            style={ui.panel}
            onPress={() =>
              router.push(
                plan
                  ? (("/mypage/plan/" + plan.id) as never)
                  : "/mypage/plan/templates",
              )
            }
          >
            <View style={ui.between}>
              <Text style={[ui.label, { flex: 1 }]}>
                {plan?.planName ||
                  (tr.en ? "Create my reading plan" : "내 읽기표 만들기")}
              </Text>
              <AppIcon name="chevron-forward" />
            </View>
            {plan && (
              <>
                <View style={ui.between}>
                  <Text style={ui.title}>{plan.goalPercent.toFixed(1)}%</Text>
                  <Text style={ui.text}>
                    {plan.currentReadCount} / {plan.totalReadCount}{" "}
                    {tr.en ? "chapters" : "장"}
                  </Text>
                </View>
                <View
                  style={{
                    height: 9,
                    borderRadius: 9,
                    backgroundColor: "#D7E9E0",
                  }}
                >
                  <View
                    style={{
                      backgroundColor: "#0E756A",
                      height: 9,
                      borderRadius: 9,
                      width: (Math.min(100, Math.max(0, plan.goalPercent)) +
                        "%") as `${number}%`,
                    }}
                  />
                </View>
              </>
            )}
          </Pressable>
        )}
        <View>
          <ThemeVerseSummaryCard
            year={year}
            themeVerse={verse}
            isLoading={loading}
            onPress={() => router.push("/mypage/theme-verse")}
          />
          <BibleGrass />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
