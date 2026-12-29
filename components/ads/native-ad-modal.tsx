import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { AdNativeCard } from '@/components/ads/ad-native-card';
import { useResponsive } from '@/hooks/use-responsive';
import type { PreparedNativeAd } from '@/lib/native-ad';
import { useI18n } from '@/utils/i18n';

const closeDelaySeconds = 3;

type Props = {
  title: string;
  message?: string;
  description?: string;
  prepared?: PreparedNativeAd;
  onClose: () => void;
};

// Mount once per presentation. Both reward and task ads start locked, including
// the first frame. Only the caller decides what happens on dismissal.
export function NativeAdModal({ title, message, description, prepared, onClose }: Props) {
  const { t } = useI18n();
  const { dialogMaxWidth, scale, moderateScale } = useResponsive();
  const [remaining, setRemaining] = useState(closeDelaySeconds);
  const closed = useRef(false);

  useEffect(() => {
    const timers = Array.from({ length: closeDelaySeconds }, (_, index) =>
      setTimeout(() => setRemaining(closeDelaySeconds - index - 1), (index + 1) * 1000),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  const locked = remaining > 0;
  function close() {
    if (locked || closed.current) return;
    closed.current = true;
    onClose();
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <View className="flex-1 bg-black/40 justify-center px-5">
        <View
          accessibilityViewIsModal
          onAccessibilityEscape={close}
          className="rounded-3xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900"
          style={{ width: '100%', maxWidth: dialogMaxWidth, maxHeight: '90%', alignSelf: 'center', padding: scale(18) }}
        >
          <ScrollView style={{ flexGrow: 0 }} bounces={false}>
            <Text accessibilityRole="header" className="font-bold text-gray-900 dark:text-white"
              style={{ fontSize: moderateScale(18) }}>
              {title}
            </Text>
            {message && (
              <Text className="mt-3 text-gray-700 dark:text-gray-300"
                style={{ fontSize: moderateScale(14), lineHeight: moderateScale(22) }}>
                {message}
              </Text>
            )}
            {description && (
              <View className="mt-4 rounded-2xl bg-gray-100 dark:bg-gray-800"
                style={{ paddingHorizontal: scale(14), paddingVertical: scale(12) }}>
                <Text className="text-gray-600 dark:text-gray-300"
                  style={{ fontSize: moderateScale(13), lineHeight: moderateScale(20) }}>
                  {description}
                </Text>
              </View>
            )}
            <AdNativeCard className="mt-5" prepared={prepared} />
          </ScrollView>
          <Pressable
            accessibilityRole="button"
            disabled={locked}
            onPress={close}
            className={`mt-3 items-center justify-center rounded-2xl border ${
              locked ? 'border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-800'
                : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
            }`}
            style={{ minHeight: Math.max(44, scale(44)) }}
          >
            <Text className={locked ? 'font-medium text-gray-500 dark:text-gray-400' : 'font-medium text-gray-700 dark:text-gray-200'}
              style={{ fontSize: moderateScale(14) }}>
              {locked ? t('grass.rewardModalCloseLocked').replace('{seconds}', String(remaining)) : t('grass.rewardModalClose')}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
