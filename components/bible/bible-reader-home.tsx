import { BibleContent } from '@/components/bible/bible-content';
import { BibleHeader } from '@/components/bible/bible-header';
import { BookChapterDrawer } from '@/components/bible/book-chapter-drawer';
import { ChapterNav } from '@/components/bible/chapter-nav';
import { LanguageDrawer } from '@/components/bible/language-drawer';
import { MemoDrawer } from '@/components/bible/memo-drawer';
import { ReaderPlanCheckSheet } from '@/components/bible/reader-plan-check-sheet';
import { Button, ButtonText } from '@/components/ui/button';
import { SettingsDrawer } from '@/components/bible/settings-drawer';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/contexts/toast-context';
import { useLoading } from '@/hooks/use-loading';
import type { BibleLang } from '@/components/bible/types';
import { useBibleReader } from '@/components/bible/use-bible-reader';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { AppIcon, FeatureIcon } from '@/components/ui/feature';
import { useResponsive } from '@/hooks/use-responsive';
import { useI18n } from '@/utils/i18n';
import {
  clearPendingBibleNavigation,
  getPendingBibleNavigation,
} from '@/utils/bible-storage';
import { syncGrassFromPlanSave } from '@/utils/grass-db';
import {
  BIBLE_BOOKS,
  getActivePlansForBookChapter,
  incrementPlanBookChapterReadCount,
  type PlanChapterSelectionItem,
} from '@/utils/plan-db';
import { useFocusEffect, useRouter } from 'expo-router';
import { groupIdOf } from '@/lib/supabase';
import { useCopy } from '@/utils/use-copy';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const COPY_BUTTON_FADE_DURATION = 300;
const NAV_HIDE_DELAY_MS = 3000;

export function BibleReaderHome() {
  const db = useSQLiteContext();
  const bible = useBibleReader();
  const { goToBookChapter } = bible;
  const { t } = useI18n();
  const { showToast } = useToast();
  const { currentUser, dataUserId, isConfigured, isLoadingSession, isSyncingData } = useAuth();
  const { scale, moderateScale, isTablet, readingMaxWidth } = useResponsive();
  const router = useRouter();
  const group = groupIdOf(currentUser);
  const { en } = useCopy();
  const actionCircleSize = isTablet ? 44 : scale(48);
  const floatingBottom = isTablet ? scale(20) : scale(24);
  const floatingGap = isTablet ? scale(10) : scale(12);
  const [isPlanCheckSheetVisible, setIsPlanCheckSheetVisible] = useState(false);
  const [isLoadingPlanCandidates, setIsLoadingPlanCandidates] = useState(false);
  const [planCandidates, setPlanCandidates] = useState<PlanChapterSelectionItem[]>([]);
  const [selectedPlanIds, setSelectedPlanIds] = useState<number[]>([]);
  const { isLoading: isSavingPlanChecks, runWithLoading: runPlanCheckSave } = useLoading();

  const isPlanDataPending =
    isConfigured &&
    (isLoadingSession ||
      (currentUser !== null && (isSyncingData || dataUserId !== currentUser.id)));

  useFocusEffect(
    useCallback(() => {
      if (!bible.isInitialLocationReady) return;
      let active = true;
      getPendingBibleNavigation(db).then((nav) => {
        if (active && nav) {
          goToBookChapter(nav.bookCode, nav.chapter);
          clearPendingBibleNavigation(db);
        }
      });
      return () => { active = false; };
    }, [db, goToBookChapter, bible.isInitialLocationReady])
  );

  const [navVisible, setNavVisible] = useState(true);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleNavHide = useCallback(() => {
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    hideTimeoutRef.current = setTimeout(() => setNavVisible(false), NAV_HIDE_DELAY_MS);
  }, []);

  const handleScroll = useCallback(() => {
    setNavVisible(true);
    scheduleNavHide();
  }, [scheduleNavHide]);

  const scheduleNavHideOnMount = useCallback(() => {
    scheduleNavHide();
    return () => {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, [scheduleNavHide]);

  const copyButtonVisible = bible.selectedVerseNumbers.length > 0;
  const copyButtonOpacity = useSharedValue(copyButtonVisible ? 1 : 0);
  const syncCopyButtonOpacityToVisible = useCallback(() => {
    copyButtonOpacity.set(withTiming(
      copyButtonVisible ? 1 : 0,
      { duration: COPY_BUTTON_FADE_DURATION }
    ));
  }, [copyButtonVisible, copyButtonOpacity]);

  useEffect(scheduleNavHideOnMount, [scheduleNavHideOnMount]);
  useEffect(syncCopyButtonOpacityToVisible, [syncCopyButtonOpacityToVisible]);

  const handleBackToBookList = useCallback(() => {
    bible.setPickerStep('book');
  }, [bible]);

  const handleSecondaryLangChange = useCallback(
    (val: string) => {
      bible.setSecondaryLang(val as BibleLang);
    },
    [bible]
  );

  const handleToggleSecondarySelector = useCallback(() => {
    bible.setShowSecondarySelector((prev) => !prev);
  }, [bible]);

  const handleCloseSecondarySelector = useCallback(() => {
    bible.setShowSecondarySelector(false);
  }, [bible]);

  const loadPlanCandidates = useCallback(async () => {
    setIsLoadingPlanCandidates(true);

    try {
      const items = await getActivePlansForBookChapter(db, bible.bookCode, bible.chapter);
      setPlanCandidates(items);
    } catch {
      setPlanCandidates([]);
      showToast(t('bibleReader.planCheckLoadFailed'));
    } finally {
      setIsLoadingPlanCandidates(false);
    }
  }, [bible.bookCode, bible.chapter, db, showToast, t]);

  const handleOpenPlanCheckSheet = useCallback(() => {
    if (isPlanDataPending) {
      showToast(t('bibleReader.planCheckSyncPending'));
      return;
    }

    if (group) {
      const book = BIBLE_BOOKS.find(item => item.bookCode === bible.bookCode);
      if (!book || !bible.isInitialLocationReady) return;
      const passage = [book.bookSeq, bible.chapter, Date.now()].join('-');
      router.navigate(('/churches/' + group + '?passage=' + passage) as never);
      return;
    }
    setSelectedPlanIds([]);
    setIsPlanCheckSheetVisible(true);
    void loadPlanCandidates();
  }, [bible.bookCode, bible.chapter, bible.isInitialLocationReady, group, isPlanDataPending, loadPlanCandidates, router, showToast, t]);

  const handleClosePlanCheckSheet = useCallback(() => {
    if (isSavingPlanChecks) return;
    setIsPlanCheckSheetVisible(false);
    setSelectedPlanIds([]);
  }, [isSavingPlanChecks]);

  const handleTogglePlanSelection = useCallback((planId: number) => {
    setSelectedPlanIds((previous) =>
      previous.includes(planId)
        ? previous.filter((item) => item !== planId)
        : [...previous, planId],
    );
  }, []);

  const handleSavePlanChecks = useCallback(async () => {
    if (!selectedPlanIds.length) return;

    await runPlanCheckSave(async () => {
      try {
        let savedCount = 0;

        for (const planId of selectedPlanIds) {
          const result = await incrementPlanBookChapterReadCount(
            db,
            planId,
            bible.bookCode,
            bible.chapter,
          );
          if (!result) continue;

          await syncGrassFromPlanSave(
            db,
            bible.bookCode,
            result.previousBookStatus,
            result.nextBookStatus,
          );
          savedCount += 1;
        }

        if (savedCount <= 0) {
          showToast(t('bibleReader.planCheckSaveFailed'));
          return;
        }

        setIsPlanCheckSheetVisible(false);
        setSelectedPlanIds([]);
        showToast(t('bibleReader.planCheckSaved').replace('{count}', String(savedCount)), '📖');
      } catch {
        showToast(t('bibleReader.planCheckSaveFailed'));
      }
    });
  }, [
    bible.bookCode,
    bible.chapter,
    db,
    runPlanCheckSave,
    selectedPlanIds,
    showToast,
    t,
  ]);

  const copyButtonStyle = useAnimatedStyle(() => ({
    opacity: copyButtonOpacity.value,
  }));

  return (
    <SafeAreaView
      className="flex-1 bg-gray-50 dark:bg-gray-950"
      edges={['top', 'bottom', 'left', 'right']}
    >
      <View className="flex-1 items-center">
        <View className="flex-1" style={{ width: '100%', maxWidth: readingMaxWidth }}>
          <BibleHeader
            bookName={bible.bookName}
            chapter={bible.chapter}
            isInitialLocationReady={bible.isInitialLocationReady}
            langLabel={bible.langLabel}
            onOpenBookPicker={bible.openBookPicker}
            onOpenLangPicker={bible.openLangPicker}
            onOpenSettings={bible.openSettings}
          />

          <BibleContent
            loading={bible.loading}
            error={bible.error}
            verses={bible.verses}
            dualLang={bible.dualLang}
            fontScale={bible.fontScale}
            selectedVerseNumbers={bible.selectedVerseNumbers}
            favoriteVerseNumbers={bible.favoriteVerseNumbers}
            memoVerseNumbers={bible.memoVerseNumbers}
            scrollToTopTrigger={`${bible.bookCode}:${bible.chapter}`}
            onVersePress={bible.toggleVerseSelection}
            onSwipePrev={bible.goPrevChapter}
            onSwipeNext={bible.goNextChapter}
            onScroll={handleScroll}
            contentBottomInset={isTablet ? scale(128) : scale(140)}
            footer={
              <View className="rounded-3xl border border-primary-100 bg-white p-5 dark:border-primary-900/50 dark:bg-gray-900">
                <View className="mb-3"><FeatureIcon name="checkmark-done-outline" /></View>
                <Text className="text-sm leading-6 text-gray-500 dark:text-gray-400">
                  {group ? (en
                    ? 'Open this chapter on your group sheet. Tap the number, then save your changes together.'
                    : '단체 읽기표에서 이 장을 찾아드려요. 장 번호를 누르고 변경 내용을 한 번에 저장하세요.'
                  ) : t('bibleReader.planCheckDescription').replace(
                    '{chapter}',
                    t('themeVerse.selectedBookChapter')
                      .replace('{book}', bible.bookName)
                      .replace('{chapter}', String(bible.chapter)),
                  )}
                </Text>
                <Button
                  onPress={handleOpenPlanCheckSheet}
                  className="mt-4 h-auto rounded-2xl bg-primary-500 px-4 py-4"
                >
                  <AppIcon name="checkmark-circle-outline" onPrimary size={20} />
                  <ButtonText
                    style={{ fontSize: moderateScale(15) }}
                    className="font-semibold text-white dark:text-gray-900"
                  >
                    {group ? (en ? 'Open group reading sheet' : '단체 읽기표 열기') : t('bibleReader.planCheckButton')}
                  </ButtonText>
                </Button>
              </View>
            }
          />

          <Animated.View
            pointerEvents={copyButtonVisible ? 'box-none' : 'none'}
            style={[
              copyButtonStyle,
              {
                position: 'absolute',
                bottom: floatingBottom,
                left: 0,
                right: 0,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: floatingGap,
              },
            ]}
          >
            <Pressable
              onPress={
                bible.allSelectedAreFavorites
                  ? bible.removeSelectedFromFavorites
                  : bible.addSelectedToFavorites
              }
              disabled={!bible.canUseAccountDataFeatures}
              className={`rounded-full items-center justify-center ${
                bible.canUseAccountDataFeatures
                  ? 'bg-gray-200 dark:bg-gray-700 active:opacity-80'
                  : 'bg-gray-100 dark:bg-gray-800'
              }`}
              style={{ width: actionCircleSize, height: actionCircleSize }}
            >
              <IconSymbol
                name={bible.allSelectedAreFavorites ? 'heart.fill' : 'heart'}
                size={moderateScale(24)}
                color={
                  bible.canUseAccountDataFeatures
                    ? bible.allSelectedAreFavorites
                      ? '#ec4899'
                      : '#6b7280'
                    : '#9ca3af'
                }
              />
            </Pressable>
            <Pressable
              onPress={bible.openMemoDrawer}
              disabled={!bible.canUseAccountDataFeatures}
              className={`rounded-full items-center justify-center ${
                bible.canUseAccountDataFeatures
                  ? 'bg-amber-100 dark:bg-amber-900/40 active:opacity-80'
                  : 'bg-gray-100 dark:bg-gray-800'
              }`}
              style={{ width: actionCircleSize, height: actionCircleSize }}
            >
              <IconSymbol
                name="note.text"
                size={moderateScale(24)}
                color={bible.canUseAccountDataFeatures ? '#b45309' : '#9ca3af'}
              />
            </Pressable>
            <Button
              onPress={bible.copySelectedVerses}
              className="h-auto rounded-full bg-primary-500 shadow-lg active:opacity-90"
              style={{
                paddingHorizontal: isTablet ? scale(18) : scale(24),
                paddingVertical: isTablet ? scale(10) : scale(12),
              }}
            >
              <AppIcon name="copy-outline" onPrimary size={18} />
              <ButtonText
                style={{ fontSize: moderateScale(16) }}
                className="text-white font-semibold dark:text-gray-900"
              >
                {t('common.copy')}
              </ButtonText>
            </Button>
          </Animated.View>

          <ChapterNav
            visible={navVisible && !copyButtonVisible}
            onPrev={bible.goPrevChapter}
            onNext={bible.goNextChapter}
          />
        </View>

        <MemoDrawer
          isOpen={bible.showMemoDrawer}
          onClose={bible.closeMemoDrawer}
          initialVerseText={bible.memoInitialContent}
          onSave={bible.saveMemo}
        />

        <ReaderPlanCheckSheet
          visible={isPlanCheckSheetVisible}
          chapterLabel={t('themeVerse.selectedBookChapter')
            .replace('{book}', bible.bookName)
            .replace('{chapter}', String(bible.chapter))}
          plans={planCandidates}
          selectedPlanIds={selectedPlanIds}
          isLoading={isLoadingPlanCandidates}
          isSaving={isSavingPlanChecks}
          onClose={handleClosePlanCheckSheet}
          onTogglePlan={handleTogglePlanSelection}
          onSave={handleSavePlanChecks}
        />

        <BookChapterDrawer
          isOpen={bible.showBookDrawer}
          onClose={bible.closeBookDrawer}
          pickerStep={bible.pickerStep}
          bookName={bible.bookName}
          maxChapter={bible.maxChapter}
          books={bible.BOOKS}
          primaryLang={bible.primaryLang}
          getBookName={bible.getBookName}
          onSelectBook={bible.selectBook}
          onSelectChapter={bible.selectChapter}
          onBackToBookList={handleBackToBookList}
        />

        <LanguageDrawer
          isOpen={bible.showLangDrawer}
          onClose={bible.closeLangDrawer}
          options={bible.LANG_OPTIONS}
          onSelect={bible.onSelectPrimaryLang}
        />

        <SettingsDrawer
          isOpen={bible.showSettingsDrawer}
          onClose={bible.closeSettingsDrawer}
          dualLang={bible.dualLang}
          onDualLangChange={bible.setDualLang}
          secondaryLang={bible.secondaryLang}
          versions={bible.versions}
          primaryLang={bible.primaryLang}
          onSecondaryLangChange={handleSecondaryLangChange}
          showSecondarySelector={bible.showSecondarySelector}
          onToggleSecondarySelector={handleToggleSecondarySelector}
          onCloseSecondarySelector={handleCloseSecondarySelector}
          fontScale={bible.fontScale}
          onFontScaleChange={bible.setFontScale}
          fontSteps={bible.FONT_STEPS}
        />
      </View>
    </SafeAreaView>
  );
}
