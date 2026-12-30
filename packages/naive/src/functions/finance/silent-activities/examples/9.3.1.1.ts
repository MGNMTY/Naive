// 9.3.1.1: an outside tool does the books, and its contract says nothing about how fast or how well, so a promise is asked for.
// Once the contract holds a term with a measure, the request is withdrawn.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const NONE = "Which finance providers have no written promise yet";
const failure = (blocks: string[]) => ({ stale: ["test bills may be a day old"], blocks, degrades: [] });
const tool = rec(Connection, {
  id: "test-books-tool", title: "Test Books Online for the books", cluster: "finance", system: "Test Books Online", status: "connected",
  authoritative_for: [{ record: "journal-entry", attribute: "*" }], sync: { direction: "tool-to-repo" }, access: { reads: [], writes: [] }, events: [],
  external_id: { field: "test_id", provenance: true, last_synced: null }, actions: [], idempotency: { key: "test_id", retries: { max: 3 }, reconciliation: { cadence: "daily", compares: "test totals" } },
  exit: { deletion: "Ask Test Books Online", export: "A test file", disconnect: "End the test plan" }, failure: failure(["closing the month"]),
});
const contract = rec(Contract, {
  id: "test-books-contract", status: "issued", title: "Test books contract", counterparty: "Test Books Online", contract_type: "service",
  terms: [{ id: "keep-books", kind: "obligation", on: "them", text: "Keep the books of the test business" }],
});
const ask = (about: string, status: "requested" | "withdrawn" = "requested"): Rec => rec(Request, {
  id: requestIdFor(ServiceLevel, { type: Connection, id: "test-books-tool" }), wants: "service-level", about, from: "9.3.1.1", basis: ["test-books-tool", "test-books-contract"], raised: "2026-03-02", status,
});
const FIRST = "Test Books Online for the books needs a written promise of how fast and how well it works. Closing the month stops when it is down. Test books contract says only: Keep the books of the test business.";
const without = { leaves: [ask(FIRST)], says: { [NONE]: ["test-books-tool"] } };
const stopsMore = { failure: failure(["paying the test staff"]) };

export const example: Example = {
  business: [tool, contract],
  then: without,
  missing: [{ input: Connection, set: null }, { input: Contract, set: null }],
  notGoodEnough: [
    { input: Connection, set: { failure: failure([]) }, when: "nobody has said what stops when the tool is down" },
    { input: Contract, set: { terms: undefined }, when: "the contract has no terms about the work", then: { leaves: [ask("Test Books Online for the books needs a written promise of how fast and how well it works. Closing the month stops when it is down. Test books contract has no terms about the work.")], says: { [NONE]: ["test-books-tool"] } } },
  ],
  changed: [
    { input: Connection, set: stopsMore, then: { leaves: [ask("Test Books Online for the books needs a written promise of how fast and how well it works. Paying the test staff stops when it is down. Test books contract says only: Keep the books of the test business.")], says: { [NONE]: ["test-books-tool"] } } },
    { input: Contract, set: { terms: [{ id: "keep-books", kind: "obligation", on: "them", text: "Book every test receipt within two working days", measured_by: "service-delivery/service-levels" }] }, then: { leaves: [ask(FIRST, "withdrawn")], says: { [NONE]: [] } } },
  ],
  takenBack: [{ input: Connection, set: { status: "revoked" } }, { input: Contract, set: { status: "void" } }],
  answered: [{ record: Request, set: { status: "approved" }, input: Connection, change: stopsMore, leaves: [] }],
};
