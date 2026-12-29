import { useCopy } from "@/utils/use-copy";
import { AdBannerPreview } from "@/components/ads/ad-banner-preview";

import type { PreparedNativeAd } from '@/lib/native-ad';

type AdNativeCardProps = {
  prepared?: PreparedNativeAd;
  className?: string;
};

export function AdNativeCard({ className }: AdNativeCardProps) {
  const tr = useCopy();
  if (__DEV__) {
    return (
      <AdBannerPreview
        className={className}
        label={tr("네이티브 광고 미리보기 (개발환경)")}
        slotText="AdMob Native"
        slotMinHeight={180}
      />
    );
  }

  return null;
}
