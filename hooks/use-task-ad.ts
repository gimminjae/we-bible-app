import { useFocusEffect, useNavigation, useRouter } from 'expo-router';
import { useCallback, useRef } from 'react';

import { finishTask } from '@/lib/task-ads';

// Call only at a successful handoff to the next screen, not on general page changes.
export function useTaskAd() {
  const navigation = useNavigation();
  return useCallback(() => {
    if (navigation.isFocused()) finishTask();
  }, [navigation]);
}

// Multiple saves while editing a plan constitute one reading session.
// A tab switch, cancellation or a read-only visit is not a completion.
export function useReadingExit(scope: string) {
  const router = useRouter();
  const navigation = useNavigation();
  const finish = useTaskAd();
  const updated = useRef<string | null>(null);
  useFocusEffect(useCallback(() => () => { updated.current = null; }, []));

  const recorded = useCallback(() => {
    if (navigation.isFocused()) updated.current = scope;
  }, [scope, navigation]);
  const leave = useCallback(() => {
    if (updated.current === scope && router.canGoBack()) finish();
    updated.current = null;
    router.back();
  }, [scope, router, finish]);

  return { recorded, leave };
}
