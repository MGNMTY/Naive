// 9.8.3.2: the yearly report on the controls is owed to a test regulator and to a test lender, each by its own date.
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Disclosure } from "../../../../records/types/disclosure.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const STOPS = "Whether a serious weakness stops the report from saying the controls worked", MOVED = "Which controls changed in the last quarter";
const found = "The test controls worked at the end of 2025", worse = "The test controls did not work at the end of 2025";
const duty = (id: string, kind: "filing" | "report", title: string, authority: string, due_date: string): Rec =>
  rec(Obligation, { id, title, kind, authority, basis: "Test rule 4", recurrence: "annual", due_date, prep_days: 20, owner: "test-founder", status: "upcoming" });
const control = (id: string, name: string, updated: string): Rec => rec(Control, { id, status: "active", name, objective: "Keep the test accounts right", component: "control-activity", kind: "preventive", owner: "test-founder", updated });
const business = [
  duty("test-yearly-filing", "filing", "File the yearly test report on the controls", "Test Markets Office", "2026-03-31"), duty("test-lender-copy", "report", "Send the lender the test report on the controls", "Test Lender", "2026-04-15"),
  rec(Audit, { id: "test-own-check", status: "completed", title: "Test check of our own controls", kind: "internal", objective: "Say whether the controls worked", scope: "Controls over the test accounts", criteria: ["Test control standard 1"], period_start: "2025-01-01", period_end: "2025-12-31", conclusion: found, report: "test-report-2025" }),
  rec(AuditFinding, { id: "test-bank-finding", status: "open", title: "Test bank details not checked", condition: "Three of ten changed bank details were not checked", effect: "Money could go to the wrong account", grade: "minor-nonconformity", control: "test-bank-check" }),
  control("test-bank-check", "Test bank check", "2025-11-10"), control("test-two-signatures", "Test two signatures", "2025-06-01"),
];
/** The filing and the copy for the lender, which say the same except for whom they are for and by when. */
const requests = (o: { readonly due?: string; readonly conclusion?: string; readonly weakness?: string; readonly finding?: boolean; readonly beside?: string }): readonly Rec[] => ([
  [Filing, "File the yearly test report on the controls", "Test Markets Office", o.due ?? "2026-03-31", "test-yearly-filing"],
  [Disclosure, "Send the lender the test report on the controls", "Test Lender", o.due ?? "2026-04-15", "test-lender-copy"],
] as const).map(([wanted, title, who, due, id]) => rec(Request, {
  id: requestIdFor(wanted, { type: Obligation, id: `${id}${o.beside ?? ""}` }, "2025-12-31"), wants: wanted.id, from: "9.8.3.2", raised: o.beside ? "2026-03-09" : "2026-03-02", status: "requested",
  about: `${title}, for ${who} by ${due}. It covers the year to 2025-12-31 and gives this conclusion: ${o.conclusion ?? found}.${o.weakness ?? ""}`,
  basis: [`obligation/${id}`, "audit/test-own-check", ...(o.finding === false ? [] : ["audit-finding/test-bank-finding"])],
}));
const says = (stops: boolean, moved = ["test-bank-check"]) => ({ [STOPS]: stops, [MOVED]: moved });
const serious = " It names this serious weakness, so it may not say the controls worked: Three of ten changed bank details were not checked.";
const first = requests({});

export const example: Example = {
  business,
  then: { leaves: first, says: says(false) },
  missing: [{ input: Obligation, set: null }, { input: Audit, set: null }, { input: AuditFinding, set: null }, { input: Control, set: null }],
  notGoodEnough: [
    { input: Obligation, set: { due_date: "2026-02-15" }, when: "its date has passed and nobody has said whether the report was sent" },
    { input: Audit, set: { criteria: undefined }, when: "the check does not name the standard it was judged by" },
    { input: AuditFinding, set: { effect: undefined }, when: "the weakness does not say how serious it is" },
    { input: Control, set: { component: undefined }, when: "the control does not say what kind it is, so nobody can tell whether it matters to the accounts" },
  ],
  changed: [
    { input: Obligation, set: { due_date: "2026-03-20" }, then: { leaves: requests({ due: "2026-03-20" }), says: says(false) } },
    { input: Audit, set: { conclusion: worse }, then: { leaves: requests({ conclusion: worse }), says: says(false) } },
    { input: AuditFinding, set: { grade: "major-nonconformity" }, then: { leaves: requests({ weakness: serious }), says: says(true) } },
    { input: Control, set: { updated: "2026-01-15" }, then: { leaves: [], says: says(false, []) } },
  ],
  takenBack: [
    { input: Obligation, set: { status: "not-applicable" } },
    { input: Audit, set: { status: "cancelled" } },
    { input: AuditFinding, set: { status: "withdrawn" }, then: { leaves: requests({ finding: false }), says: says(false) } },
    { input: Control, set: { status: "retired", updated: "2025-12-20" }, then: { leaves: first, says: says(false, ["test-bank-check", "test-two-signatures"]) } },
  ],
  // A report that was filed stands. Readers would go on relying on a conclusion that is no longer true, so a person is asked about a corrected one.
  answered: [{ record: Request, set: { status: "approved" }, input: Audit, change: { conclusion: worse }, now: "2026-03-09T09:00:00Z", leaves: requests({ conclusion: worse, beside: "-new-conclusion" }) }],
};
