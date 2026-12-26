// 9.3.3.9: the asset figures that go with the tax return of the year that ended: what came in, what left, and the year's depreciation in the books.
import type { Facts } from "../../../../../engine/program/program.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { listed, totalOf, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";
import { booked, monthOf, type Entry } from "../../../the-books.ts";

const lastYear = (f: Facts): string => String(Number(f.today.slice(0, 4)) - 1);
const inYear = (f: Facts, day: string | undefined): boolean => day?.startsWith(lastYear(f)) ?? false;
/** Only what the business owns is its to depreciate. A leased or borrowed asset is not. */
const owned = (f: Facts): readonly Kept<FixedAsset>[] => kept(f, FixedAsset).filter((a) => a.value.ownership === "owned" || a.value.ownership === "contributed");
const left = (f: Facts) => owned(f).filter((a) => a.value.status === "disposed" && inYear(f, a.value.disposal?.date));
/** Sold or traded for a sum nobody wrote down. That is not the same as nothing. */
const isUnknown = (a: Kept<FixedAsset>): boolean => a.value.disposal?.proceeds === undefined && (a.value.disposal?.method === "sold" || a.value.disposal?.method === "traded");
const amountIn = (f: Facts, a: Kept<FixedAsset>, value: number): unknown => new Set(owned(f).map((x) => x.value.currency)).size > 1 ? { value, currency: a.value.currency } : value;

/** The year's entries that count. One that was reversed and the one that reversed it cancel, so both drop out. */
const entries = (f: Facts): readonly Entry[] => { const all = booked(f), gone = new Set(all.flatMap((e) => e.value.reverses ? [e.id, e.value.reverses] : [])); return all.filter((e) => inYear(f, monthOf(e)) && !gone.has(e.id)); };
const unnamed = (f: Facts): readonly Entry[] => entries(f).filter((e) => e.value.source === "adjustment" && !e.value.adjustment_kind);
/** Null when nobody has kept the year's books, or when an adjustment that does not say what it is may be part of it. */
const depreciation = (f: Facts): unknown => !kept(f, JournalEntry).some((e) => inYear(f, monthOf(e))) || unnamed(f).length ? null
  : totalOf(entries(f).filter((e) => e.value.adjustment_kind === "depreciation").flatMap((e) => e.value.lines.flatMap((l) => l.debit ?? [])));

export const registerForTax = goodEnough({
  says: "every fixed-asset the business owns says what it cost", needs: [FixedAsset],
  lacking: (f) => owned(f).filter((a) => !(a.value.cost > 0) && a.value.ownership === "owned").map((a) => `what fixed-asset ${a.id} cost`),
});
export const taxSchedule = (f: Facts): Figures => ({
  "The assets added in the year with their cost, and the assets that left with what they fetched": {
    added: Object.fromEntries(owned(f).filter((a) => inYear(f, a.value.acquired)).map((a) => [a.id, amountIn(f, a, a.value.cost)])),
    left: Object.fromEntries(left(f).map((a) => [a.id, isUnknown(a) ? null : amountIn(f, a, a.value.disposal?.proceeds ?? 0)])),
  },
  "The year's depreciation in the books, to set beside the tax deduction": depreciation(f),
});
/** What whoever prepares the return has to know about the figures. */
export const besideTheSchedule = (f: Facts): readonly string[] => [
  `the figures are for ${lastYear(f)}`,
  ...(unnamed(f).length ? [`the year's depreciation is left out, because nothing says what kind of adjustment ${listed(unnamed(f).map((e) => e.id))} is`] : []),
  ...left(f).filter(isUnknown).map((a) => `nobody has written down what ${a.id} fetched`),
];
