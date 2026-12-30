// 9.3.3.8: one bench to look for and one laptop the register says was lost. The owner of the register is asked to count,
// and the owner of findings is asked to record the loss.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const COUNT = "How many assets the count should find, how many are lost, and what the lost ones cost";
const asset = { holds_data: false, custodian: "test-founder", location: "Test workshop", acquired: "2024-05-01", currency: "USD", ownership: "owned" as const };
const bench = rec(FixedAsset, { ...asset, id: "test-bench", name: "Test bench", category: "furniture", serial: "TB-1", cost: 1000, status: "in-use" });
const laptop = rec(FixedAsset, { ...asset, id: "test-laptop", name: "Test laptop", category: "computer", serial: "TL-7", holds_data: true, cost: 900, status: "disposed", disposal: { date: "2026-02-20", method: "lost", wiped: null } });
const ASKED = { from: "9.3.3.8", raised: "2026-03-02", status: "requested" } as const;
const count = (place: string): Rec => rec(Request, { ...ASKED, id: requestIdFor(FixedAsset, { type: FixedAsset, id: "test-bench-count" }, "2026-12-31"), wants: "fixed-asset", about: `Look for each asset and put the register right where one has moved, is gone or is not listed. Test bench (test-bench, TB-1) should be at ${place} with test-founder.`, basis: ["test-bench"] });
const finding = rec(Request, { ...ASKED, id: requestIdFor(AuditFinding, { type: FixedAsset, id: "test-laptop" }), wants: "audit-finding", about: "Test laptop (test-laptop) was lost on 2026-02-20. It cost 900 USD and it held data, so the finding is major. Every asset on the register must be found.", basis: ["test-laptop"] });
const says = { [COUNT]: { toFind: 1, lost: 1, lostCost: 900 } }, none = { [COUNT]: { toFind: 0, lost: 0, lostCost: 0 } };

export const example: Example = {
  business: [bench, laptop],
  then: { leaves: [count("Test workshop"), finding], says },
  missing: [{ input: FixedAsset, set: null, then: { leaves: [rec(Request, { ...ASKED, id: requestIdFor(FixedAsset), wants: "fixed-asset", about: "There is no register to count against. List every asset that is there and enter each one." })], says: none } }],
  notGoodEnough: [{ input: FixedAsset, set: { location: undefined }, when: "an asset has no place, so nobody knows where to look" }],
  changed: [{ input: FixedAsset, set: { location: "Test annex" }, then: { leaves: [count("Test annex")], says } }],
  takenBack: [{ input: FixedAsset, set: { status: "disposed", disposal: { date: "2026-02-20", method: "sold", wiped: true } }, then: { leaves: [], says: none } }],
  // A count that is agreed goes on as it is, and the person who counts reads the new place on the register.
  answered: [{ record: Request, set: { status: "approved" }, input: FixedAsset, change: { location: "Test annex" }, leaves: [] }],
};
