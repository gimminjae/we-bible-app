import type { AppLanguage } from "./app-settings-storage";
import { english, englishItems } from "./copy-en";
import {
  readingError,
  readingErrors,
} from "../supabase/functions/_shared/reading/messages";

type Phrase = keyof typeof english | keyof typeof readingErrors;
type Value = string | number | undefined | null;
const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function createCopy(language: AppLanguage) {
  const en = language === "en";
  const locale = en ? "en-US" : "ko-KR";
  function system(text: string) {
    if (!en) return text;
    return Object.hasOwn(english, text)
      ? english[text as keyof typeof english]
      : readingError(text, language);
  }
  function item(name: string) {
    return en && Object.hasOwn(englishItems, name)
      ? englishItems[name as keyof typeof englishItems]
      : name;
  }
  function translate(source: Phrase, ...args: Value[]) {
    // One pass so that braces in people's names and other inputs stay literal.
    return system(source).replace(
      /\{(\d+)(?::([^}]+))?\}/g,
      (_, index, format) => {
        const value = args[Number(index)];
        if (format === "month")
          return months[Number(value) - 1] || String(value);
        if (format) return format.split("|")[Number(value) === 1 ? 0 : 1];
        return String(value ?? "");
      },
    );
  }
  return Object.assign(translate, {
    language,
    locale,
    en,
    system,
    item,
    shortDate(date: string) {
      const month = Number(date.slice(5, 7)),
        day = Number(date.slice(8, 10));
      return en ? months[month - 1] + " " + day : month + "월 " + day + "일";
    },
    weekday(date: string) {
      const day = new Date(date).getUTCDay();
      return en ? weekdays[day] : "일월화수목금토"[day];
    },
  });
}

export type Copy = ReturnType<typeof createCopy>;
const copies = { ko: createCopy("ko"), en: createCopy("en") };
export const copyFor = (language: AppLanguage) => copies[language];
