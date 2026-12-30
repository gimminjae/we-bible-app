import { useAuth } from '@/contexts/auth-context';
import { groupIdOf } from '@/lib/supabase';
import { Redirect, Stack, usePathname } from 'expo-router';

export default function ChurchesLayout() {
  const group = groupIdOf(useAuth().currentUser);
  const route = usePathname().match(/^\/churches\/([^/]+)/);
  if (!group || (route && route[1] !== group)) return <Redirect href="/" />;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]/index" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
