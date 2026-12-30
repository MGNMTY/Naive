// 9.3.1.5: one tool holds the bills, and none holds the books or the payments, so those two are asked for.
// Once one tool is the source for all three, the request is withdrawn.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const SOURCES = "Kinds of money record with no official source, or with more than one";
const holds = (...records: string[]) => records.map((record) => ({ record, attribute: "*" }));
const tool = rec(Connection, {
  id: "test-billing-tool", title: "Test Billing", cluster: "finance", system: "Test Billing", status: "connected",
  authoritative_for: holds("invoice"), sync: { direction: "tool-to-repo" }, access: { reads: [], writes: [] }, events: [],
  external_id: { field: "test_id", provenance: true, last_synced: null }, actions: [], idempotency: { key: "test_id", retries: { max: 3 }, reconciliation: { cadence: "daily", compares: "test totals" } },
  exit: { deletion: "Ask Test Billing", export: "A test file", disconnect: "End the test plan" }, failure: { stale: ["test bills may be a day old"], blocks: [], degrades: [] },
});
const rules = (text: string) => [{ id: "receipts", text }];
const policy = rec(Policy, {
  id: "test-accounting-policy", status: "approved", title: "Test accounting policy", topic: "accounting", purpose: "Say how the books are kept", scope: "The books", owner: "test-founder",
  rules: rules("Keep every receipt for seven years"), effective_from: "2026-01-01", review_date: "2027-01-01",
});
const account = (id: string, code: string, name: string): Rec => rec(LedgerAccount, { id, status: "active", code, name, account_type: "asset", normal_balance: "debit" });
const ask = (about: string, basis: string[] = ["test-accounting-policy", "test-billing-tool"], status: "requested" | "withdrawn" = "requested", kinds = "journal-entry-payment"): Rec =>
  rec(Request, { id: requestIdFor(Connection, { type: Connection, id: `test-billing-tool-${kinds}` }), wants: "connection", about, from: "9.3.1.5", basis, raised: "2026-03-02", status });
const NEEDS = "Connect one tool for the books and one feed from the bank, because nothing is the official source for journal-entry or payment.";
const KEEPS = "The books tool must keep every receipt for seven years.";
const first = ask(`${NEEDS} ${KEEPS}`);
const says = { [SOURCES]: { "journal-entry": [], payment: [] } }, none = { [SOURCES]: { invoice: [], "journal-entry": [], payment: [] } };
// Without the billing tool the bills have no source either, so the request is for all three.
const forAll = (about: string): Rec => ask(about, undefined, undefined, "invoice-journal-entry-payment");
const longer = { rules: rules("Keep every receipt for ten years") };

export const example: Example = {
  business: [policy, tool, account("test-cash", "1000", "Test cash"), account("test-stock", "1200", "Test stock")],
  then: { leaves: [first], says },
  missing: [
    { input: Policy, set: null, then: { leaves: [ask(`${NEEDS} No accounting rules were read.`, ["test-billing-tool"])], says } },
    { input: Connection, set: null },
    { input: LedgerAccount, set: null, then: { leaves: [ask(`${NEEDS} ${KEEPS} One shared list of accounts is needed before the first entry.`)], says } },
  ],
  notGoodEnough: [
    { input: Policy, set: { status: "in-review" }, when: "the accounting rules are not agreed yet" },
    { input: Connection, set: { status: "failing" }, when: "the tool that holds the bills is failing", then: { leaves: [forAll(`Mend test-billing-tool, because test bills may be a day old. ${NEEDS} ${KEEPS}`)], says: none } },
    { input: LedgerAccount, set: { code: "1000" }, when: "two accounts share one code", then: { leaves: [ask(`${NEEDS} ${KEEPS} Two accounts share the code 1000, so settle that before the list is loaded.`)], says } },
  ],
  changed: [
    { input: Policy, set: longer, then: { leaves: [ask(`${NEEDS} The books tool must keep every receipt for ten years.`)], says } },
    { input: Connection, set: { authoritative_for: holds("invoice", "journal-entry", "payment") }, then: { leaves: [ask(`${NEEDS} ${KEEPS}`, undefined, "withdrawn")], says: { [SOURCES]: {} } } },
    { input: LedgerAccount, set: { name: "Test account with a new name" }, then: { leaves: [], says } },
  ],
  takenBack: [
    { input: Policy, set: { status: "retired" } },
    { input: Connection, set: { status: "revoked" }, then: { leaves: [forAll(`Connect a tool for the bills, which test-billing-tool used to hold. ${NEEDS} ${KEEPS}`)], says: none } },
    { input: LedgerAccount, set: { status: "retired" }, then: { leaves: [first], says } },
  ],
  answered: [{ record: Request, set: { status: "approved" }, input: Policy, change: longer, leaves: [] }],
};
