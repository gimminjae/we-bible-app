import { useLocalSearchParams, useRouter } from "expo-router";
import { useTaskAd } from "@/hooks/use-task-ad";
import { PostForm } from "@/components/community/post-form";
import { useCommunitySession } from "@/hooks/use-community";
export default function AddCommunityPost() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const finish = useTaskAd();
  const session = useCommunitySession();
  return (
    <PostForm
      key={`${id}:${session.actor}`}
      churchId={id}
      onBack={() => router.back()}
      onSaved={(post) => {
        finish();
        router.replace(`/churches/${id}/community/${post.id}` as never);
      }}
    />
  );
}
