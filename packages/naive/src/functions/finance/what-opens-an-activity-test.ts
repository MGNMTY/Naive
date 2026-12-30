// What opens an activity of Finance and what must not: a record its schema refuses, and a request the runner raised in the
// activity's name because a record is missing.
//   node packages/naive/src/functions/finance/what-opens-an-activity-test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../engine/program/acts.ts";
import type { Facts, Rec } from "../../engine/program/program.ts";
import { onlyIdOf } from "../../engine/program/records.ts";
import { asKept } from "./silent-activities/run-one-activity-for-tests.ts";
import { TEST_NOW } from "./silent-activities/what-an-activity-writes.ts";
import { requestIdFor } from "../../engine/program/request-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { BoardMeeting } from "../../records/types/board-meeting.record.ts";
import { FinancialStatement } from "../../records/types/financial-statement.record.ts";
import { JournalEntry } from "../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../records/types/ledger-account.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { validateValue } from "../../records/validate.ts";
import { opensToAsk, takeBack, type Guarded } from "./asks-for-records.ts";
import { programs } from "./programs.ts";
import { goodEnough } from "./records-of-a-run.ts";
import { EXAMPLES } from "./silent-activities/examples/index.ts";
import { SILENT_ACTIVITIES } from "./silent-activities/index.ts";

const factsOf = (...records: readonly (readonly [RecordHandle, Rec])[]): Facts => {
  const by = new Map<string, Rec[]>();
  for (const [type, r] of records) by.set(placeOf(type), [...by.get(placeOf(type)) ?? [], r]);
  return { records: by, met: new Set(), today: TEST_NOW, verdicts: new Map() };
};
const account = (more: object): readonly [RecordHandle, Rec] => [LedgerAccount, { id: "test-rent", value: { id: "test-rent", status: "active", code: "6100", name: "Test rent", account_type: "expense", ...more } }];

test("a record its schema refuses keeps the guard shut and is named, also where the guard says how much is enough", () => {
  for (const opens of [undefined, () => true]) for (const where of ["needs", "weighs"] as const) {
    const guard = goodEnough({ says: "the accounts are in order", needs: [], [where]: [LedgerAccount], lacking: () => [], ...(opens ? { opens } : {}) });
    assert.ok(guard.holds(factsOf(account({}))), "a sound record opens it");
    assert.ok(!guard.holds(factsOf(account({ updated: "x" }))), `a refused record under ${where} opens it`);
    assert.match(guard.lacks?.(factsOf(account({ updated: "x" }))) ?? "", /a mended ledger-account test-rent, which its schema refuses/);
  }
});

const shut = goodEnough({ says: "an entry is there", needs: [JournalEntry], lacking: () => [] });
const asks: Guarded = { from: "9.3.4.5", types: [BoardMeeting], reads: [JournalEntry], ready: shut, wants: () => [], over: () => true };
const request = (id: string, wants: string): readonly [RecordHandle, Rec] => [Request, { id, value: { id, wants, from: "9.3.4.5", about: "Test request", raised: "2026-03-02", status: "requested" } }];

test("a request the runner raised for a missing record neither opens the activity nor is taken back by it", () => {
  const f = factsOf(request(requestIdFor(JournalEntry), "journal-entry"), request(requestIdFor(BoardMeeting), "board-meeting"));
  assert.ok(!opensToAsk(asks).holds(f));
  assert.deepEqual(takeBack(asks, "Take back").compute(f), []);
});
test("a request of its own that is no longer needed still opens the activity and is taken back", () => {
  const id = requestIdFor(BoardMeeting, { type: FinancialStatement, id: "test-year" }), f = factsOf(request(id, "board-meeting"));
  assert.ok(opensToAsk(asks).holds(f));
  assert.deepEqual((takeBack(asks, "Take back").compute(f) as readonly Rec[]).map((r) => [r.id, r.value["status"]]), [[id, "withdrawn"]]);
});

/** One field of a record with something in it that the schema of its type refuses. */
const refusedPart = (type: RecordHandle, value: Rec["value"]): Rec["value"] => {
  const part = Object.keys(value).map((k) => ({ [k]: { broken: true } })).find((x) => validateValue(type.schema, { ...value, ...x }).status !== 0);
  return part ?? assert.fail(`nothing breaks a ${type.id}`);
};
test("every activity stays shut on a record its schema refuses, whichever type of its guard that its example holds", () => {
  const open: string[] = [];
  let tried = 0;
  for (const a of SILENT_ACTIVITIES) {
    const id = String(a.activity), business = EXAMPLES[id]!.business;
    // Two of them are a whole process, which opens with its first activity.
    const guard = Object.entries(programs.find((p) => p.id === id || id in p.activities)!.activities).find(([x]) => x === id || x.startsWith(`${id}.`))![1].entry;
    for (const type of new Set(business.map((r) => r.record).filter((t) => guard.reads.includes(placeOf(t))))) {
      const broken = business.map((r): readonly [RecordHandle, Rec] => [r.record, { id: onlyIdOf(placeOf(r.record)) ?? r.id, value: { ...asKept(r.value), ...(r.record === type ? refusedPart(type, asKept(r.value)) : {}) } }]);
      tried++;
      if (guard.holds({ ...factsOf(...broken), today: EXAMPLES[id]!.now ?? TEST_NOW })) open.push(`${id} opens on a ${type.id} its schema refuses`);
    }
  }
  assert.ok(tried > SILENT_ACTIVITIES.length, `only ${tried} were tried`);
  assert.deepEqual(open, []);
});
