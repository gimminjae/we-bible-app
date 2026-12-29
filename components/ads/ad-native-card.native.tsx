import { useCopy } from "@/utils/use-copy";
import { AdBannerPreview } from "@/components/ads/ad-banner-preview";
import { useResponsive } from "@/hooks/use-responsive";
import { canUseGoogleMobileAds, loadGoogleMobileAdsModule } from "@/lib/google-mobile-ads";
import { requestNativeAd, type PreparedNativeAd } from "@/lib/native-ad";
import { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";

type AdNativeCardProps = {
  className?: string;
  prepared?: PreparedNativeAd;
};

export function AdNativeCard({ className, prepared }: AdNativeCardProps) {
  const tr = useCopy();
  const { scale } = useResponsive();
  const [local, setLocal] = useState<PreparedNativeAd | null>(null);
  const hasNativeAdsModule = canUseGoogleMobileAds();

  useEffect(() => {
    // Task modals already have a loaded card, owned by the task controller.
    if (prepared || !hasNativeAdsModule) return;
    let mounted = true;
    let owned: PreparedNativeAd | undefined;
    loadGoogleMobileAdsModule()
      .then(async (api) => {
        if (!mounted || !api) return;
        const card = await requestNativeAd(api);
        if (!mounted) {
          card.ad.destroy();
          return;
        }
        owned = card;
        setLocal(card);
      })
      .catch(() => {
        // Keep the reward modal usable even when the ad is unavailable.
      });
    return () => {
      mounted = false;
      owned?.ad.destroy();
    };
  }, [hasNativeAdsModule, prepared]);

  const card = prepared ?? local;
  if (!card) {
    if (!__DEV__) return null;
    return (
      <AdBannerPreview
        className={className}
        label={hasNativeAdsModule ? tr("네이티브 광고 미리보기 (개발환경)") : tr("네이티브 광고 미리보기 (Expo Go)")}
        slotText="AdMob Native"
        slotMinHeight={Math.max(scale(180), 180)}
      />
    );
  }

  const { api: adApi, ad: nativeAd } = card;
  const NativeAdView = adApi.NativeAdView;
  const NativeAsset = adApi.NativeAsset;
  const NativeMediaView = adApi.NativeMediaView;
  const NativeAssetType = adApi.NativeAssetType;
  const adAttributionLabel = tr("광고");
  const adBadgeHeight = Math.max(scale(22), 22);
  const adBadgeMinWidth = Math.max(scale(42), 42);
  const adChoicesReservedWidth = Math.max(scale(40), 40);
  const adContentTopPadding = adBadgeHeight + scale(10);
  const nativeAdClassName = [className, "rounded-xl border border-gray-200 bg-white px-3 py-3 dark:border-gray-700 dark:bg-gray-900"]
    .filter(Boolean)
    .join(" ");

  return (
    <NativeAdView
      nativeAd={nativeAd}
      className={nativeAdClassName}
      style={{ marginTop: scale(12), gap: scale(8), position: "relative", paddingTop: adContentTopPadding }}
    >
      <View
        className="flex-row items-start justify-between"
        pointerEvents="none"
        style={{ left: 0, position: "absolute", right: 0, top: 0, zIndex: 1 }}
      >
        <View
          className="rounded-md bg-black px-3"
          style={{
            minHeight: adBadgeHeight,
            minWidth: adBadgeMinWidth,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text className="text-[12px] font-bold text-white" numberOfLines={1}>
            {adAttributionLabel}
          </Text>
        </View>

        <View style={{ width: adChoicesReservedWidth, height: adBadgeHeight }} />
      </View>

      <View className="flex-row items-center" style={{ gap: scale(8) }}>
        {nativeAd.icon ? (
          <NativeAsset assetType={NativeAssetType.ICON}>
            <Image
              source={{ uri: nativeAd.icon.url }}
              style={{ width: scale(28), height: scale(28), borderRadius: scale(6) }}
            />
          </NativeAsset>
        ) : null}

        <NativeAsset assetType={NativeAssetType.HEADLINE}>
          <Text className="flex-1 font-semibold text-gray-900 dark:text-white" numberOfLines={2}>
            {nativeAd.headline}
          </Text>
        </NativeAsset>
      </View>

      {nativeAd.advertiser ? (
        <NativeAsset assetType={NativeAssetType.ADVERTISER}>
          <Text className="text-xs font-medium text-gray-500 dark:text-gray-400" numberOfLines={1}>
            {nativeAd.advertiser}
          </Text>
        </NativeAsset>
      ) : null}

      <NativeMediaView style={{ width: "100%", aspectRatio: 1.91 }} />

      {nativeAd.body ? (
        <NativeAsset assetType={NativeAssetType.BODY}>
          <Text className="text-sm text-gray-700 dark:text-gray-200" numberOfLines={2}>
            {nativeAd.body}
          </Text>
        </NativeAsset>
      ) : null}

      {nativeAd.callToAction ? (
        <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
          <Text className="rounded-lg bg-primary-500 px-3 py-2 text-center font-semibold text-white dark:text-gray-900">
            {nativeAd.callToAction}
          </Text>
        </NativeAsset>
      ) : null}
    </NativeAdView>
  );
}
