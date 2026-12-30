import { ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { BibleGrass } from "@/components/bible-grass";
import { ScreenHeader } from "@/components/ui/screen-header";
import { useCopy } from "@/utils/use-copy";
export default function Grass() {
  const router = useRouter();
  const { en } = useCopy();
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className="flex-1 bg-white dark:bg-gray-950"
    >
      <ScreenHeader
        title={en ? "Reading activity" : "성경읽기 잔디"}
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={{ padding: 18 }}>
        <BibleGrass />
      </ScrollView>
    </SafeAreaView>
  );
}
