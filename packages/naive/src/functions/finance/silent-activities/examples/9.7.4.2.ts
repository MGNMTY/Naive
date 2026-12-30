// 9.7.4.2: a broker the business already uses for its everyday account is wanted for a loan too. The founder is asked, and
// External relationships is asked to put the new use on record as proposed.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Raise } from "../../../../records/types/raise.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const ask = (instrument: "debt" | "revenue-based" | "other") => ({ amount: 50000, currency: "USD", instrument });
const EVERYDAY = "Holds the test everyday account", RULE = "Deal only with a firm that is registered";
const business = [
  rec(Party, { id: "test-broker", kind: "organization", name: "Test Broker", legal_name: "Test Broker LLC", country: "US", identifiers: [{ scheme: "test-register", value: "TR-0042" }] }),
  rec(Partner, { id: "test-broker-relationship", status: "active", party: "test-broker", kind: "partner", purpose: EVERYDAY, contacts: [{ party: "test-contact", role: "Account manager" }] }),
  rec(Raise, { id: "test-loan-raise", title: "Test loan for a workshop", status: "open", ask: ask("debt"), milestone: "Open the test workshop", targets: [{ investor: "test-broker", status: "to-contact" }] }),
  rec(Policy, { id: "test-investment-policy", status: "approved", title: "Test investment policy", topic: "treasury", purpose: "Deal with sound firms", scope: "Banks and brokers", owner: "test-founder", rules: [{ id: "registered", text: RULE }], effective_from: "2026-01-01", review_date: "2027-01-01" }),
];
const question = (use = "debt", rule: string | null = RULE, number = "TR-0042"): Rec => rec(DecisionRecord, {
  id: "firm-test-broker", status: "open", question: `Do we use Test Broker for ${use}?`, decides: { record: "partner" }, options: ["Approve Test Broker", "Approve it for some uses", "Refuse it"],
  reasons: [{ claim: `Test Broker LLC is registered under ${number}`, kind: "for" }, ...(rule === null ? [] : [{ claim: `The policy says: ${rule}`, kind: "context" as const }])],
});
/** What the record says of the firm today, or why there is none to go by. */
const has = (purpose: string, contact = "The contact is the Account manager."): string => `The record now says: ${purpose}. ${contact}`;
const request = (use = "debt", now = has(EVERYDAY)): Rec => rec(Request, {
  id: requestIdFor(Partner, { type: Party, id: "test-broker" }), wants: "partner", from: "9.7.4.2", raised: "2026-03-02", status: "requested", basis: ["test-broker", ...(use === "everyday services" ? [] : ["test-loan-raise"]), "firm-test-broker"],
  about: `Put Test Broker on record as proposed for ${use}, until the founder approves it. ${now}`,
});
const leaves = (...all: readonly Rec[]): Result => ({ leaves: all, says: {} });
const noRule = leaves(question("debt", null), request()), renumbered = { identifiers: [{ scheme: "test-register", value: "TR-0077" }] };

export const example: Example = {
  business,
  then: leaves(question(), request()),
  missing: [
    { input: Party, set: null }, { input: Partner, set: null, then: leaves(question(), request("debt", "Nobody checked for earlier dealings.")) },
    { input: Raise, set: null }, { input: Policy, set: null, then: noRule },
  ],
  notGoodEnough: [
    { input: Party, set: { identifiers: undefined }, when: "the firm's register and number are not known" },
    { input: Partner, set: { contacts: undefined }, when: "the record names no contact", then: leaves(question(), request("debt", has(EVERYDAY, "It names no contact, so add one."))) },
    { input: Raise, set: { ask: ask("other") }, when: "nothing says what kind of money is wanted" },
    { input: Policy, set: { rules: [{ id: "registered", text: "To be agreed" }] }, when: "the rule on firms is not written yet", then: leaves(question("debt", "To be agreed"), request()) },
  ],
  changed: [
    { input: Party, set: renumbered, then: leaves(question("debt", RULE, "TR-0077"), request()) },
    { input: Partner, set: { purpose: "Holds the test savings account" }, then: leaves(question(), request("debt", has("Holds the test savings account"))) },
    { input: Raise, set: { ask: ask("revenue-based") }, then: leaves(question("revenue-based"), request("revenue-based")) },
    { input: Policy, set: { rules: [{ id: "registered", text: "Deal only with a firm in our own country" }] }, then: leaves(question("debt", "Deal only with a firm in our own country"), request()) },
  ],
  takenBack: [
    { input: Party, set: null }, { input: Partner, set: { status: "retired" }, then: leaves(question(), request("debt", "The earlier relationship has ended.")) },
    { input: Raise, set: { status: "abandoned" }, then: leaves(question("everyday services"), request("everyday services")) },
    { input: Policy, set: { status: "retired" }, then: noRule },
  ],
  answered: [
    { record: DecisionRecord, set: { status: "decided", answer: "Approve Test Broker", decided_at: "2026-03-03T10:00:00Z", decided_by: "test-founder", provenance: { drafted_by: { kind: "agent" }, approved_by: "test-founder", approved_at: "2026-03-03T10:00:00Z", phase: "beachhead" } }, input: Party, change: renumbered, leaves: [] },
    { record: Request, set: { status: "approved" }, input: Raise, change: { ask: ask("revenue-based") }, leaves: [question("revenue-based")] },
  ],
};
