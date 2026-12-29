import catalog from "@/domain/community/books.json";
import type { Copy } from "@/utils/copy";
import {
  entryLabel,
  books,
  rangeLabel,
  type Entry,
} from "@/supabase/functions/_shared/reading/common";
import {
  passageText,
  type Passage,
} from "@/supabase/functions/_shared/reading/plan";
import {
  netPoints,
  points,
  randomSettlement,
  recoveryWarning,
  type Wallet,
  type RecoveredItem,
} from "@/supabase/functions/_shared/reading/avatar";

const enNames = new Map(
  catalog.map((book) => [book.bookCode, book.bookName.en]),
);
const localizedBooks = books.map((book) => ({
  ...book,
  name: enNames.get(book.code) ?? book.name,
}));
const byName = new Map(
  books.map((book, i) => [book.name, localizedBooks[i].name]),
);

export const readingBooks = (tr: Copy) => (tr.en ? localizedBooks : books);
export function passageLabel(tr: Copy, ranges: Passage[]) {
  if (!tr.en) return passageText(ranges);
  return ranges
    .map(
      ({ book, start, end }) =>
        localizedBooks[book - 1].name + " " + rangeLabel(start, end),
    )
    .join(", ");
}

// Historical snapshots are stored in Korean. Only parse the generated reference,
// never the author's comment or a custom title.
export function storedPassage(tr: Copy, text: string) {
  if (!tr.en) return text;
  return text
    .split(", ")
    .map((part) => {
      const match = /^(.+) (\d+(?:[–-]\d+)?)장$/.exec(part);
      return match && byName.has(match[1])
        ? byName.get(match[1]) + " " + match[2]
        : part;
    })
    .join(", ");
}
export function historyLabel(tr: Copy, entry: Entry) {
  if (!tr.en) return entryLabel(entry);
  const ref =
    localizedBooks[entry.book_id - 1].name +
    " " +
    rangeLabel(entry.chapter, entry.end_chapter ?? entry.chapter);
  return (
    ref +
    (entry.delta < 0
      ? " · −" + -entry.delta
      : entry.delta > 1
        ? " × " + entry.delta
        : "")
  );
}
export function auditBook(tr: Copy, value: string) {
  return tr.en ? (byName.get(value) ?? value) : value;
}
export function sheetName(tr: Copy, name?: string) {
  return name === "성경 일독" ? tr("성경 일독") : name;
}
export function planTitle(tr: Copy, name?: string) {
  if (name === "Read the Bible in 2027") return tr("2027년 성경 1독");
  if (name === "2027년 성경 1독") return tr("2027년 성경 1독");
  const match =
    name?.match(/^(\d{4})년 성경읽기$/) ??
    name?.match(/^Bible reading (\d{4})$/);
  return match ? tr("{0}년 성경읽기", match[1]) : name;
}
export function recoveryMessage(tr: Copy, items?: RecoveredItem[]) {
  if (!items?.length) return "";
  const first = tr.item(items[0].name);
  const names =
    items.length === 1 ? first : tr("{0} 외 {1}개", first, items.length - 1);
  return tr(
    "{0} 회수 · 구매액 {1} 복원",
    names,
    points(items.reduce((sum, i) => sum + i.cost, 0)),
  );
}
export function warning(tr: Copy, wallet?: Wallet, amount = 0) {
  return [
    (!wallet || wallet.spent > 0) && tr(recoveryWarning),
    (!wallet || netPoints(wallet) + wallet.spent < amount) &&
      tr(randomSettlement),
  ]
    .filter(Boolean)
    .join(" ");
}
