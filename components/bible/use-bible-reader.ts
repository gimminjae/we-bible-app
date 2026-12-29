import { useToast } from '@/contexts/toast-context';
import { useAuth } from '@/contexts/auth-context';
import { useBibleQuery } from '@/hooks/use-bible-query';
import { useFavoriteVerses } from '@/hooks/use-favorite-verses';
import { useMemoVerses } from '@/hooks/use-memo-verses';
import { useI18n } from '@/utils/i18n';
import { bibleInfos, getBookName, versions } from '@/services/bible';
import { getBibleSearchInfo, setBibleSearchInfo } from '@/utils/bible-storage';
import { makeCopyBibles } from '@/utils/bible.util';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import type { BibleLang } from './types';

const VALID_LANGS: BibleLang[] = ['ko', 'en', 'de'];
function isValidLang(s: string): s is BibleLang {
  return VALID_LANGS.includes(s as BibleLang);
}

async function copyTextToClipboard(text: string): Promise<void> {
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  await Clipboard.setStringAsync(text);
}

const BOOKS = bibleInfos.filter((b) => b.bookSeq > 0);

const FONT_STEPS = [0.8, 0.9, 1, 1.1, 1.2] as const;

export function useBibleReader() {
  const db = useSQLiteContext();
  const { showToast } = useToast();
  const { t } = useI18n();
  const languageOptions = useMemo(() => versions.map(({ val }) => ({
    val,
    txt: t(`common.bibleLanguage.${val}`),
    description: t(`common.bibleEdition.${val}`),
  })), [t]);
  const { currentUser, dataUserId, isConfigured, isLoadingSession, isSyncingData } = useAuth();
  const [bookCode, setBookCode] = useState('genesis');
  const [chapter, setChapter] = useState(1);
  const [primaryLang, setPrimaryLang] = useState<BibleLang>('ko');
  const [secondaryLang, setSecondaryLang] = useState<BibleLang>('en');
  const [dualLang, setDualLang] = useState(false);
  const [fontScale, setFontScale] = useState(1);

  const [showBookDrawer, setShowBookDrawer] = useState(false);
  const [pickerStep, setPickerStep] = useState<'book' | 'chapter'>('book');
  const [showLangDrawer, setShowLangDrawer] = useState(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const [showMemoDrawer, setShowMemoDrawer] = useState(false);
  const [showSecondarySelector, setShowSecondarySelector] = useState(false);
  const [selectedVerseNumbers, setSelectedVerseNumbers] = useState<number[]>([]);
  const [restoredScope, setRestoredScope] = useState<string | null>(null);
  const isAuthDataBusy =
    isConfigured &&
    (isLoadingSession ||
      (currentUser !== null && (isSyncingData || dataUserId !== currentUser.id)));
  const canHydrateAccountData = !isAuthDataBusy;
  const storageScope = useMemo(() => {
    if (isAuthDataBusy) return null;
    if (currentUser && dataUserId === currentUser.id) {
      return currentUser.id;
    }
    return 'guest';
  }, [currentUser, dataUserId, isAuthDataBusy]);
  const isInitialLocationReady =
    storageScope !== null && restoredScope === storageScope;

  const restoreBibleSearchInfoFromStorage = useCallback(() => {
    if (!storageScope || restoredScope === storageScope) return;
    let cancelled = false;
    getBibleSearchInfo(db)
      .then((saved) => {
        if (cancelled) return;
        if (!saved) {
          setRestoredScope(storageScope);
          return;
        }

        const bookExists = BOOKS.some((b) => b.bookCode === saved.bookCode);
        const currentBook = bookExists
          ? BOOKS.find((b) => b.bookCode === saved.bookCode)!
          : BOOKS[0];
        const maxCh = currentBook?.maxChapter ?? 1;
        const ch = Math.min(Math.max(1, saved.chapter), maxCh);
        setBookCode(currentBook?.bookCode ?? 'genesis');
        setChapter(ch);
        if (isValidLang(saved.primaryLang)) setPrimaryLang(saved.primaryLang);
        if (isValidLang(saved.secondaryLang)) setSecondaryLang(saved.secondaryLang);
        setDualLang(Boolean(saved.dualLang));
        if (typeof saved.fontScale === 'number' && saved.fontScale >= 0.8 && saved.fontScale <= 1.2) {
          setFontScale(saved.fontScale);
        }
        setRestoredScope(storageScope);
      })
      .catch(() => {
        if (!cancelled) {
          setRestoredScope(storageScope);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [db, restoredScope, storageScope]);

  const persistBibleSearchInfo = useCallback(() => {
    if (!storageScope || restoredScope !== storageScope) return;
    void setBibleSearchInfo(
      {
        bookCode,
        chapter,
        primaryLang,
        fontScale,
        dualLang,
        secondaryLang,
      },
      db
    );
  }, [
    storageScope,
    restoredScope,
    bookCode,
    chapter,
    primaryLang,
    fontScale,
    dualLang,
    secondaryLang,
    db,
  ]);

  const clearSelectedVersesOnBookOrChapterChange = useCallback(() => {
    setSelectedVerseNumbers([]);
  }, []);

  useEffect(restoreBibleSearchInfoFromStorage, [restoreBibleSearchInfoFromStorage]);
  useEffect(persistBibleSearchInfo, [persistBibleSearchInfo]);
  useEffect(clearSelectedVersesOnBookOrChapterChange, [
    bookCode,
    chapter,
    clearSelectedVersesOnBookOrChapterChange,
  ]);

  const { data: verses = [], isLoading: loading, error: queryError } = useBibleQuery({
    bookCode,
    chapter,
    primaryLang,
    dualLang,
    secondaryLang,
  }, {
    // Do not request the default chapter before the saved reading location is known.
    enabled: isInitialLocationReady,
  });

  const {
    favoriteVerseNumbers,
    addVerses: addFavoriteVerses,
    removeVerses: removeFavoriteVerses,
    isHydrating: isHydratingFavorites,
  } = useFavoriteVerses(bookCode, chapter, {
    enabled: canHydrateAccountData && isInitialLocationReady,
  });
  const {
    memoVerseNumbers,
    addMemo: addMemoToDb,
    isHydrating: isHydratingMemos,
  } = useMemoVerses(bookCode, chapter, {
    enabled: canHydrateAccountData && isInitialLocationReady,
  });
  const isAccountDataBusy =
    !isInitialLocationReady ||
    isAuthDataBusy ||
    isHydratingFavorites ||
    isHydratingMemos;
  const canUseAccountDataFeatures = !isAccountDataBusy;

  const allSelectedAreFavorites =
    selectedVerseNumbers.length > 0 &&
    selectedVerseNumbers.every((n) => favoriteVerseNumbers.includes(n));

  const addSelectedToFavorites = useCallback(() => {
    if (!canUseAccountDataFeatures) return;
    const toAdd = [...new Set(selectedVerseNumbers)].filter((n) => !favoriteVerseNumbers.includes(n));
    if (toAdd.length === 0) return;
    const versesWithText = toAdd
      .map((verseNum) => {
        const v = verses.find((x) => x.verse === verseNum);
        return v ? { verse: verseNum, text: v.primary } : null;
      })
      .filter((x): x is { verse: number; text: string } => x != null);
    if (versesWithText.length > 0) {
      addFavoriteVerses(versesWithText).then(() => {
        setSelectedVerseNumbers([]);
        showToast(t('toast.favoriteAdded'), '❤️');
      });
    }
  }, [
    canUseAccountDataFeatures,
    selectedVerseNumbers,
    favoriteVerseNumbers,
    verses,
    addFavoriteVerses,
    showToast,
    t,
  ]);

  const removeSelectedFromFavorites = useCallback(() => {
    if (!canUseAccountDataFeatures) return;
    const toRemove = [...new Set(selectedVerseNumbers)].filter((n) =>
      favoriteVerseNumbers.includes(n)
    );
    if (toRemove.length > 0) {
      removeFavoriteVerses(toRemove).then(() => {
        setSelectedVerseNumbers([]);
        showToast(t('toast.favoriteRemoved'), '❤️');
      });
    }
  }, [
    canUseAccountDataFeatures,
    selectedVerseNumbers,
    favoriteVerseNumbers,
    removeFavoriteVerses,
    showToast,
    t,
  ]);

  const error = queryError ? t('common.scriptureUnavailable') : null;

  const currentBook = BOOKS.find((b) => b.bookCode === bookCode);
  const bookName = getBookName(bookCode, primaryLang);

  const memoInitialContent = useMemo(() => {
    if (!selectedVerseNumbers.length || !bookName) return '';
    const uniqueVerseNumbers = [...new Set(selectedVerseNumbers)].sort((a, b) => a - b);
    const contentList = uniqueVerseNumbers
      .map((verseNum) => {
        const v = verses.find((x) => x.verse === verseNum);
        return v ? { verse: v.verse, content: v.primary, bookName, chapter } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x != null);
    return makeCopyBibles(contentList);
  }, [selectedVerseNumbers, verses, bookName, chapter]);

  const openMemoDrawer = useCallback(() => {
    if (!canUseAccountDataFeatures) return;
    setShowMemoDrawer(true);
  }, [canUseAccountDataFeatures]);
  const closeMemoDrawer = useCallback(() => setShowMemoDrawer(false), []);

  const saveMemo = useCallback(
    (title: string, content: string) => {
      if (!canUseAccountDataFeatures) return;
      const toSave = [...new Set(selectedVerseNumbers)];
      if (toSave.length === 0) return;
      const verseText = memoInitialContent;
      addMemoToDb(title, content, verseText, toSave).then(() => {
        setSelectedVerseNumbers([]);
        setShowMemoDrawer(false);
        showToast(t('toast.memoAdded'), '📝');
      });
    },
    [
      canUseAccountDataFeatures,
      selectedVerseNumbers,
      memoInitialContent,
      addMemoToDb,
      showToast,
      t,
    ]
  );
  const maxChapter = currentBook?.maxChapter ?? 1;

  const goPrevChapter = useCallback(() => {
    if (chapter > 1) {
      setChapter((c) => c - 1);
    } else {
      const idx = BOOKS.findIndex((b) => b.bookCode === bookCode);
      if (idx > 0) {
        const prev = BOOKS[idx - 1];
        setBookCode(prev.bookCode);
        setChapter(prev.maxChapter);
      }
    }
  }, [bookCode, chapter]);

  const goNextChapter = useCallback(() => {
    if (chapter < maxChapter) {
      setChapter((c) => c + 1);
    } else {
      const idx = BOOKS.findIndex((b) => b.bookCode === bookCode);
      if (idx >= 0 && idx < BOOKS.length - 1) {
        setBookCode(BOOKS[idx + 1].bookCode);
        setChapter(1);
      }
    }
  }, [bookCode, chapter, maxChapter]);

  const openBookPicker = useCallback(() => {
    setPickerStep('book');
    setShowBookDrawer(true);
  }, []);

  const selectBook = useCallback((code: string) => {
    setBookCode(code);
    setPickerStep('chapter');
  }, []);

  const selectChapter = useCallback((ch: number) => {
    setChapter(ch);
    setShowBookDrawer(false);
  }, []);

  const goToBookChapter = useCallback((code: string, ch: number) => {
    const bookExists = BOOKS.some((b) => b.bookCode === code);
    const targetBook = bookExists ? BOOKS.find((b) => b.bookCode === code)! : BOOKS[0];
    const maxCh = targetBook?.maxChapter ?? 1;
    const safeCh = Math.min(Math.max(1, ch), maxCh);
    setBookCode(targetBook?.bookCode ?? code);
    setChapter(safeCh);
  }, []);

  const closeBookDrawer = useCallback(() => setShowBookDrawer(false), []);
  const openLangPicker = useCallback(() => {
    setShowLangDrawer(true);
    setShowSettingsDrawer(false);
  }, []);
  const openSettings = useCallback(() => {
    setShowSettingsDrawer(true);
    setShowLangDrawer(false);
  }, []);
  const closeLangDrawer = useCallback(() => {
    setShowLangDrawer(false);
    setShowSecondarySelector(false);
  }, []);
  const closeSettingsDrawer = useCallback(() => {
    setShowSettingsDrawer(false);
    setShowSecondarySelector(false);
  }, []);

  const onSelectPrimaryLang = useCallback((val: BibleLang) => {
    setPrimaryLang(val);
    setDualLang(false);
    if (secondaryLang === val) {
      const fallback = (versions.find((v) => v.val !== val)?.val as BibleLang) ?? 'ko';
      setSecondaryLang(fallback);
    }
    setShowLangDrawer(false);
  }, [secondaryLang]);

  const toggleVerseSelection = useCallback((verseNumber: number) => {
    setSelectedVerseNumbers((prev) => {
      if (prev.includes(verseNumber)) {
        // 선택 해제: 진동 없음
        return prev.filter((n) => n !== verseNumber);
      }
      // 새로 선택될 때만 약한 진동
      if (Platform.OS !== 'web') {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      return [...prev, verseNumber];
    });
  }, []);

  const clearVerseSelection = useCallback(() => setSelectedVerseNumbers([]), []);

  const copySelectedVerses = useCallback(async () => {
    if (!selectedVerseNumbers.length || !bookName) return;
    // 절 번호별로 첫 번째 매칭만 사용 (영어 등 API 중복 응답 방지)
    const uniqueVerseNumbers = [...new Set(selectedVerseNumbers)].sort((a, b) => a - b);
    const contentList = uniqueVerseNumbers
      .map((verseNum) => {
        const v = verses.find((x) => x.verse === verseNum);
        return v ? { verse: v.verse, content: v.primary, bookName, chapter } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x != null);
    const text = makeCopyBibles(contentList);
    if (text) {
      await copyTextToClipboard(text);
      setSelectedVerseNumbers([]);
      showToast(t('toast.copySuccess'), '😊');
    }
  }, [selectedVerseNumbers, verses, bookName, chapter, showToast, t]);

  const langLabel = t(`common.bibleLanguage.${primaryLang}`);

  return {
    // data
    bookCode,
    chapter,
    bookName,
    maxChapter,
    primaryLang,
    secondaryLang,
    dualLang,
    fontScale,
    verses,
    isInitialLocationReady,
    loading: !isInitialLocationReady || loading,
    error,
    selectedVerseNumbers,
    favoriteVerseNumbers,
    memoVerseNumbers,
    allSelectedAreFavorites,
    canUseAccountDataFeatures,
    isAccountDataBusy,
    pickerStep,
    showSecondarySelector,
    BOOKS,
    LANG_OPTIONS: languageOptions,
    FONT_STEPS,
    versions: languageOptions,
    langLabel,
    // drawer visibility
    showBookDrawer,
    showLangDrawer,
    showSettingsDrawer,
    showMemoDrawer,
    // actions
    goPrevChapter,
    goNextChapter,
    openBookPicker,
    selectBook,
    selectChapter,
    goToBookChapter,
    closeBookDrawer,
    openLangPicker,
    openSettings,
    closeLangDrawer,
    closeSettingsDrawer,
    openMemoDrawer,
    closeMemoDrawer,
    memoInitialContent,
    saveMemo,
    onSelectPrimaryLang,
    toggleVerseSelection,
    clearVerseSelection,
    copySelectedVerses,
    addSelectedToFavorites,
    removeSelectedFromFavorites,
    setDualLang,
    setSecondaryLang,
    setShowSecondarySelector,
    setFontScale,
    setPickerStep,
    getBookName,
  };
}
