// 9.3.3.9: the asset figures for the tax return of 2025. One bench was bought and one laptop was sold in the year.
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { type Example, rec } from "../what-an-activity-writes.ts";

const MOVED = "The assets added in the year with their cost, and the assets that left with what they fetched", BOOKS = "The year's depreciation in the books, to set beside the tax deduction";
const usd = (value: number) => ({ value, currency: "USD" });
const asset = { holds_data: false, custodian: null, currency: "USD", ownership: "owned" as const, capitalized: true };
const bench = rec(FixedAsset, { ...asset, id: "test-bench", name: "Test bench", category: "furniture", acquired: "2025-04-01", cost: 1200, status: "in-use" });
const laptop = rec(FixedAsset, { ...asset, id: "test-laptop", name: "Test laptop", category: "computer", acquired: "2023-06-01", cost: 900, status: "disposed", disposal: { date: "2025-10-01", method: "sold", wiped: true, proceeds: 200 } });
const lines = (amount: number) => [{ account: "test-depreciation", debit: usd(amount) }, { account: "test-worn-assets", credit: usd(amount) }];
const entry = rec(JournalEntry, { id: "test-year-depreciation", status: "issued", entry_date: "2025-12-31", period: "2025-12", source: "adjustment", adjustment_kind: "depreciation", lines: lines(240) });
const moved = { added: { "test-bench": 1200 }, left: { "test-laptop": 200 } };
const noBooks = { leaves: [], says: { [MOVED]: moved, [BOOKS]: null } };

export const example: Example = {
  business: [bench, laptop, entry],
  then: { leaves: [], says: { [MOVED]: moved, [BOOKS]: 240 } },
  missing: [{ input: FixedAsset, set: null }, { input: JournalEntry, set: null, then: noBooks }],
  notGoodEnough: [
    { input: FixedAsset, set: { cost: 0 }, when: "an asset the business bought has no cost" },
    { input: JournalEntry, set: { adjustment_kind: undefined }, when: "an adjustment does not say it is depreciation", then: noBooks },
  ],
  changed: [
    { input: FixedAsset, set: { cost: 1500 }, then: { leaves: [], says: { [MOVED]: { added: { "test-bench": 1500 }, left: { "test-laptop": 200 } }, [BOOKS]: 240 } } },
    { input: JournalEntry, set: { lines: lines(300) }, then: { leaves: [], says: { [MOVED]: moved, [BOOKS]: 300 } } },
  ],
  takenBack: [
    { input: FixedAsset, set: { ownership: "borrowed" }, then: { leaves: [], says: { [MOVED]: { added: {}, left: {} }, [BOOKS]: 240 } } },
    { input: JournalEntry, set: { status: "void" }, then: { leaves: [], says: { [MOVED]: moved, [BOOKS]: 0 } } },
  ],
};
