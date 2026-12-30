// 9.8.3.1: the business checked its own controls, one failed and is not fixed yet, and the outside auditor needs the signed letter.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Disclosure } from "../../../../records/types/disclosure.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const WORKED = "Which controls worked, which failed and which were not tested", OPEN = "Which weaknesses reported before are still open";
const found = "The test controls worked in 2025, with one weakness";
const audit = { period_start: "2025-01-01", period_end: "2025-12-31", scope: "Controls over the test accounts", criteria: ["Test control standard 1"] };
const test = (id: string, control: string, result: "effective" | "ineffective", exceptions: number): Rec => rec(ControlTest, { id, control, tested_on: "2025-12-10", method: "inspection", sample: 10, exceptions, result });
const business = [
  rec(Audit, { id: "test-own-check", status: "completed", title: "Test check of our own controls", kind: "internal", objective: "Say whether the controls worked", conclusion: found, ...audit }),
  rec(Audit, { id: "test-outside-audit", status: "active", title: "Test audit of the accounts", kind: "external", objective: "Give an opinion on the accounts", party: "test-audit-firm", ...audit }),
  test("test-of-signatures", "test-two-signatures", "effective", 0), test("test-of-bank-check", "test-bank-check", "ineffective", 3),
  rec(AuditFinding, { id: "test-bank-finding", status: "open", title: "Test bank details not checked", condition: "Three of ten changed bank details were not checked", effect: "Money could go to the wrong account", grade: "minor-nonconformity", control: "test-bank-check" }),
  rec(CorrectiveAction, { id: "test-bank-fix", status: "active", title: "Check changed bank details", finding: "test-bank-finding", steps: [{ id: "test-step", step: "Call the test supplier back" }], owner: "test-founder", target_date: "2026-04-30" }),
];
const own = "audit/test-own-check", tests = ["control-test/test-of-bank-check", "control-test/test-of-signatures"], weak = "audit-finding/test-bank-finding", fix = "corrective-action/test-bank-fix";
const request = (says: string, basis: readonly string[], conclusion = found, beside = ""): Rec => rec(Request, {
  id: requestIdFor(Disclosure, { type: Audit, id: `test-outside-audit${beside}` }), wants: "disclosure", from: "9.8.3.1", basis: [...basis], raised: beside ? "2026-03-09" : "2026-03-02", status: "requested",
  about: `Send the signed letter on the controls at 2025-12-31 to test-audit-firm. It gives this conclusion: ${conclusion}. ${says}`,
});
const still = "It names this weakness, still open: Three of ten changed bank details were not checked.", none = "It says that no weakness is open.";
const all = [own, ...tests, weak, fix], first = request(still, all);
const says = (worked: unknown, open: readonly string[]) => ({ [WORKED]: worked, [OPEN]: open });
const results = { "test-two-signatures": "effective", "test-bank-check": "ineffective" }, open = ["test-bank-finding"];
const worse = "The test controls did not work in 2025";
const untested = { leaves: [request(`It says these controls were not tested: test-bank-check, test-two-signatures. ${still}`, all)], says: says({ "test-two-signatures": "not-tested", "test-bank-check": "not-tested" }, open) };

export const example: Example = {
  business,
  then: { leaves: [first], says: says(results, open) },
  missing: [
    { input: Audit, set: null }, { input: ControlTest, set: null }, { input: AuditFinding, set: null },
    { input: CorrectiveAction, set: null, then: { leaves: [request(still, [own, ...tests, weak])], says: says(results, open) } },
  ],
  notGoodEnough: [
    { input: Audit, set: { conclusion: undefined }, when: "the check gives no conclusion" },
    { input: ControlTest, set: { sample: 0 }, when: "a test examined nothing", then: untested },
    { input: AuditFinding, set: { effect: undefined }, when: "the weakness does not say how serious it is" },
    { input: CorrectiveAction, set: { status: "completed" }, when: "nobody has checked that the fix worked", then: { leaves: [first], says: says(results, open) } },
  ],
  changed: [
    { input: Audit, set: { conclusion: worse }, then: { leaves: [request(still, all, worse)], says: says(results, open) } },
    { input: ControlTest, set: { result: "effective", exceptions: 0 }, then: { leaves: [], says: says({ "test-two-signatures": "effective", "test-bank-check": "effective" }, open) } },
    { input: AuditFinding, set: { grade: "major-nonconformity" }, then: { leaves: [request("It names this serious weakness, still open: Three of ten changed bank details were not checked.", all)], says: says(results, open) } },
    { input: CorrectiveAction, set: { status: "completed", verified_on: "2026-03-01" }, then: { leaves: [request(none, all)], says: says(results, []) } },
  ],
  takenBack: [
    { input: Audit, set: { status: "cancelled" } },
    { input: ControlTest, set: { result: "not-tested" }, then: untested },
    { input: AuditFinding, set: { status: "withdrawn" }, then: { leaves: [request(none, [own, ...tests, fix])], says: says(results, []) } },
    { input: CorrectiveAction, set: { status: "cancelled" }, then: { leaves: [request(still, [own, ...tests, weak])], says: says(results, open) } },
  ],
  // The signed letter stands. The auditor would go on relying on a conclusion that is no longer true, so a new letter is asked for beside it.
  answered: [{ record: Request, set: { status: "approved" }, input: Audit, change: { conclusion: worse }, now: "2026-03-09T09:00:00Z", leaves: [request(still, all, worse, "-new-conclusion")] }],
};
