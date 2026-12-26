// What Service Delivery's own records must be able to hold, one case per thing its documents need.
//   node packages/naive/src/functions/service-delivery/records-test.ts
//
// Each case is an item of document-contents.json that no field held before. Every record here is practice text: the
// customer, the job and the figures are made to test the shape, and stand for no business.
import * as engagement from "../../engine/generators/service-engagement.ts";
import * as level from "../../engine/generators/service-level.ts";
import * as offer from "../../engine/generators/service-offer.ts";

let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};
type Drafted = { ok: boolean; draft?: unknown; errors: unknown[] };
type Drafter = (a: never) => unknown;
const made = (draft: Drafter, a: object): Drafted => draft(a as never) as Drafted;
/** The draft passes its schema and carries every value it was given, so nothing asked for is lost on the way. */
const keeps = (what: string, draft: Drafter, base: object, extra: Record<string, unknown>) => {
  const r = made(draft, { ...base, ...extra });
  const kept = (r.draft ?? {}) as Record<string, unknown>;
  const lost = Object.keys(extra).filter((k) => JSON.stringify(kept[k]) !== JSON.stringify(extra[k]));
  ok(what, r.ok && lost.length === 0, { errors: r.errors, lost });
};
const refuses = (what: string, draft: Drafter, base: object, extra: object) => ok(what, !made(draft, { ...base, ...extra }).ok);

const DELIVERABLE = { id: "report", description: "Practice report", acceptance: "The customer reads it and says yes", status: "planned" };
const JOB = { client: "practice-customer", title: "Practice job", deliverables: [DELIVERABLE] };
const deliverable = (extra: object) => ({ deliverables: [{ ...DELIVERABLE, ...extra }] });

// Starting a job (5.4.1).
keeps("a job names the contract it was agreed in, and the meetings held on it", engagement.draft, JOB, { contract: "practice-contract", meetings: ["kick-off"] });
keeps("an objective says where the figure stands, where it should get to and by when", engagement.draft, JOB, {
  objectives: [{ id: "faster", statement: "Answer sooner", measure: "Hours to answer", unit: "hours", source: "Their inbox", baseline: { value: 9, as_of: "2026-01-05" }, target: 4, due: "2026-06-30", owner: "practice-lead" }],
});
refuses("a figure to reach that says neither what it measures nor its unit is refused", engagement.draft, JOB, { objectives: [{ id: "faster", statement: "Answer sooner", target: 4 }] });
keeps("a job says how it will be done", engagement.draft, JOB, { approach: "One week of reading, then the report" });
keeps("a readiness line says who has to have it ready, by when, and who checked", engagement.draft, JOB, { readiness: [{ id: "access", what: "Read access", kind: "access", by: "client", due: "2026-02-01", owner: "practice-lead" }, { id: "tool", what: "The tool runs", kind: "tool", by: "us", record: "it/connections/practice", checked_by: "practice-person", ready_on: "2026-01-20" }] });
keeps("each place on the job has a role, a holder, dates and hours", engagement.draft, JOB, {
  assignments: [{ id: "writer", role: "analyst", does: "Writes the report", holder: { kind: "person", id: "practice-person" }, deliverables: ["report"], skills: [{ skill: "writing", level: 2 }], starts: "2026-01-20", ends: "2026-02-20", hours_per_week: 10 }],
  ...deliverable({ owner: "writer", effort: [{ skill: "writing", hours: 30 }] }),
});
keeps("a place nobody holds yet is an open gap, not an error", engagement.draft, JOB, { assignments: [{ id: "reviewer", role: "reviewer", starts: "2026-02-10" }] });
refuses("a place held by something that is no person, worker, supplier or asset is refused", engagement.draft, JOB, { assignments: [{ id: "writer", role: "analyst", holder: { kind: "team", id: "x" } }] });
keeps("a job holds the rules this customer needs", engagement.draft, JOB, { engagement_rules: ["Write to one named person only"] });
keeps("an approval says what was approved, by which side, by whom and when", engagement.draft, JOB, { approvals: [{ id: "plan-us", of: "plan", side: "us", by: "practice-person", at: "2026-01-20T10:00:00Z" }, { id: "c1-client", of: "change", change: "c1", side: "client", by: "practice-lead", at: "2026-01-22T10:00:00Z", proof: "mail-1" }] });
refuses("the approval of a change that names no change is refused", engagement.draft, JOB, { approvals: [{ id: "x", of: "change", side: "us", by: "practice-person", at: "2026-01-20T10:00:00Z" }] });
refuses("the approval of a plan that names a change is refused", engagement.draft, JOB, { approvals: [{ id: "x", of: "plan", change: "c1", side: "us", by: "practice-person", at: "2026-01-20T10:00:00Z" }] });
refuses("the customer's own yes is not backed by a decision record of ours", engagement.draft, JOB, { approvals: [{ id: "x", of: "plan", side: "client", by: "practice-lead", at: "2026-01-20T10:00:00Z", decision: "practice-decision" }] });

// Doing the work (5.4.2).
keeps("a change says why, who asked, when, what it touches and what happens without it", engagement.draft, JOB, { changes: [{ id: "c1", change: "Add a second report", reason: "A new reader", requested_by: "client", requested_on: "2026-01-21", deliverables: ["report"], price_impact: 50, days_impact: 5, hours_impact: 8, if_not_made: "The new reader asks by mail", status: "requested" }] });
keeps("a deliverable says where it goes, how to go back and what the customer is left with", engagement.draft, JOB, deliverable({ status: "delivered", place: "The customer's own site", delivered_on: "2026-02-19", rollback: "Put the old page back, any time in the first week", left_with: [{ kind: "guide", what: "How to read the page", where: "artifacts/guide" }] }));
refuses("a deliverable handed over while still only planned is refused", engagement.draft, JOB, deliverable({ delivered_on: "2026-02-19" }));

// Closing the job (5.4.3).
keeps("a rejected deliverable keeps its reason after it is accepted", engagement.draft, JOB, deliverable({ status: "accepted", term: "t1", reviews: [{ on: "2026-02-20", accepted: false, by: "practice-lead", reason: "Two figures wrong" }, { on: "2026-02-24", accepted: true, by: "practice-lead" }] }));
refuses("a rejection with no reason is refused", engagement.draft, JOB, deliverable({ reviews: [{ on: "2026-02-20", accepted: false, by: "practice-lead" }] }));
keeps("a closed job says when, by whom, what is still open and whether each objective was met", engagement.draft, JOB, { status: "closed", end: "2026-02-20", closed_on: "2026-02-27", closed_by: "practice-person", open_items: [{ id: "o1", item: "Send the last invoice", owner: "practice-person", due: "2026-03-01" }, { id: "o2", item: "Hand back the key", owner: "practice-person", done_on: "2026-02-26" }], objectives: [{ id: "faster", statement: "Answer sooner", result: "too-early" }] });
refuses("a job closed on a day while it is still only proposed is refused", engagement.draft, JOB, { closed_on: "2026-02-27", closed_by: "practice-person" });
refuses("a closing day with nobody named is refused", engagement.draft, JOB, { status: "closed", closed_on: "2026-02-27" });
keeps("a place on the job is given back on a day of its own", engagement.draft, JOB, { assignments: [{ id: "writer", role: "analyst", holder: { kind: "supplier", id: "practice-supplier" }, ends: "2026-02-20", released_on: "2026-02-18", requisition: "practice-help" }] });
refuses("a place nobody held cannot be given back", engagement.draft, JOB, { assignments: [{ id: "writer", role: "analyst", released_on: "2026-02-18" }] });

// What is sold (5.1.2), and what it takes (5.2).
const OFFER = { name: "Practice review", outcome: "The customer has a report", includes: ["One report"], price_model: "fixed" };
keeps("an offer says who answers for it, when it is read again and which procedure it follows", offer.draft, OFFER, { owner: "practice-person", review_due: "2026-12-01", process: "practice-review" });
keeps("an offer says which skills one sale takes, at what level and for how many hours", offer.draft, OFFER, { skills: [{ skill: "writing", level: 2, hours: 30 }] });
keeps("an offer names every limit on it", offer.draft, OFFER, { constraints: [{ kind: "volume", limit: "Eight people in a session" }, { kind: "technology", limit: "Mail over IMAP only" }] });
refuses("a limit of no known kind is refused", offer.draft, OFFER, { constraints: [{ kind: "mood", limit: "None" }] });
keeps("an offer says what places and equipment the work needs", offer.draft, OFFER, { places: [{ used_for: "Talking to the customer", people: 2, private: true, near: "Close to the customer's office" }], equipment: [{ what: "A laptop", quantity: 1 }] });

// What is promised (5.1.2.1), read back (5.1.1.2, 5.3.4).
const LEVEL = { name: "Practice promise" };
const TARGET = { id: "answer", measures: "Time to first answer" };
keeps("a target can be compared by code, points at the metric that reads it and says what a miss is worth", level.draft, LEVEL, { targets: [{ ...TARGET, metric: "first-answer-hours", threshold: { comparison: "at-most", value: 4, unit: "working hours" }, remedy: { kind: "credit", value: 10, unit: "percent of the month's fee" } }] });
refuses("a line with no way to compare it is refused", level.draft, LEVEL, { targets: [{ ...TARGET, threshold: { value: 4, unit: "working hours" } }] });
refuses("one line written both in words and as figures is refused", level.draft, LEVEL, { targets: [{ ...TARGET, target: "4 working hours", threshold: { comparison: "at-most", value: 4, unit: "working hours" } }] });
refuses("a target with no line at all is refused", level.draft, LEVEL, { targets: [TARGET] });
refuses("a remedy of ten with no unit is refused", level.draft, LEVEL, { targets: [{ ...TARGET, target: "4 working hours", remedy: { kind: "credit", value: 10 } }] });

// A promise about a service that IT runs (8.1.5.4 and 8.1.5.6), written by IT.
keeps("a promise about an IT service says which service, what its users must do and who agreed for each side", level.draft, LEVEL, {
  kind: "internal", targets: [{ ...TARGET, target: "4 working hours" }], service: "practice-mail", user_duties: ["Report a fault on the help page"],
  agreed: [{ side: "gives", by: "practice-it-lead", on: "2026-02-01" }, { side: "gets", by: "practice-lead", on: "2026-02-02" }],
});
refuses("a yes with no day is refused", level.draft, LEVEL, { targets: [{ ...TARGET, target: "4 working hours" }], agreed: [{ side: "gets", by: "practice-lead" }] });

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
