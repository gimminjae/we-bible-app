import { Stack } from 'expo-router';

export default function ChurchesLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]/index" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
