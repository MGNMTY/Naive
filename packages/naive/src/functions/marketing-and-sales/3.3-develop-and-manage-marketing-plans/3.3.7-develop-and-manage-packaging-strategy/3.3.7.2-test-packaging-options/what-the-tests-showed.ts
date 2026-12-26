// 3.3.7.2 "Test packaging options": what the tests showed for and against each option, written as the reasons of the
// decision 3.3.7.1 drafted. The decision is opened to a person in the same write, so a deferred one that has reasons can
// only be one a person put off. Everything here is pure, and the program (../program.ts) names it.
import type { Brief, Facts, Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { PreRegistration } from "../../../../../records/types/pre-registration.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { refusedIn, valuesOf, wrongReason } from "../../what-a-worker-may-say.ts";
import { FIRST, productCalled, productOf } from "../packaging-decisions.ts";

type Tried = PreRegistration & { readonly results: NonNullable<PreRegistration["results"]> };
/** The tests that were planned for one decision and have a result. A withdrawn or replaced test shows nothing. */
const testsOf = (f: Facts, d: DecisionRecord): readonly Tried[] => valuesOf(f, PreRegistration).filter((t): t is Tried => t.decision === d.id && t.status !== "withdrawn" && t.status !== "superseded" && (t.results?.length ?? 0) > 0);
/** The decisions a test may still speak to: as 3.3.7.1 left them, or open and not answered, with a real choice in them, about a product that is not retired. */
export const toWeigh = (f: Facts): readonly DecisionRecord[] => valuesOf(f, DecisionRecord).filter((d) => d.id.startsWith(FIRST) && (d.status === "open" || (d.status === "deferred" && !d.reasons?.length))
  && (d.candidates?.length ?? 0) >= 2 && productCalled(f, productOf(d))?.status !== "retired" && testsOf(f, d).length > 0);

const testRef = (t: Tried): string => `pre-registration/${t.id}`;
/** The groups the options are meant for: the ones they name, else every group the business still has. */
const groupsOf = (f: Facts, d: DecisionRecord): readonly Segment[] => {
  const all = valuesOf(f, Segment).filter((s) => s.status !== "retired"), named = JSON.stringify((d.candidates ?? []).map((c) => c.patch ?? []));
  const aimed = all.filter((s) => named.includes(`"segment":${JSON.stringify(s.id)}`));
  return aimed.length ? aimed : all;
};
const shownFor = (f: Facts, d: DecisionRecord) => ({
  question: d.question,
  options: (d.candidates ?? []).map((c) => ({ id: c.id, label: c.label })),
  tests: testsOf(f, d).map((t) => ({
    ref: testRef(t), who: t.method?.who ?? null, how: t.method?.asked_or_observed ?? null,
    measures: (t.measures ?? []).map((m) => ({ id: m.id, statement: m.statement })),
    results: t.results.map((r) => ({ locator: `results/${r.measure}`, measure: r.measure, verdict: r.verdict, note: r.note ?? null })),
  })),
  segments: groupsOf(f, d).map((s) => ({ ref: `segment/${s.id}`, name: s.name, definition: s.definition })),
});
/** Each decision to write the reasons of, opened by the same write. */
export const toOpen = (f: Facts): readonly Brief[] => toWeigh(f).map((d) => ({ about: d.id, inputs: { ...shownFor(f, d), ...(d.reasons ? { reasons_now: d.reasons } : {}) }, fixed: { id: d.id, status: "open" } }));

/** What is wrong with the reasons of one decision, or null: every result is spoken for, and none is said to have gone the other way. */
export const wrongFinding = (draft: Rec, f: Facts): string | null => {
  const d = draft.value as DecisionRecord, reasons = d.reasons ?? [], shown = shownFor(f, d);
  const wrong = wrongReason(reasons, shown, [...shown.tests, ...shown.segments].map((x) => x.ref));
  if (wrong !== null) return wrong;
  const bare = reasons.find((r) => !r.citations?.length);
  if (bare) return `"${bare.claim}" names no record it rests on`;
  const results = shown.tests.flatMap((t) => t.results.map((r) => ({ ...r, ref: t.ref }))), cites = reasons.flatMap((r) => (r.citations ?? []).map((c) => ({ ...c, reason: r })));
  const strange = cites.find((c) => c.locator?.startsWith("results/") && !results.some((r) => r.ref === c.ref && r.locator === c.locator));
  if (strange) return `${strange.ref} has no ${strange.locator}`;
  const turned = cites.find((c) => c.reason.kind === "for" && results.some((r) => r.ref === c.ref && r.locator === c.locator && r.verdict === "fail"));
  if (turned) return `"${turned.reason.claim}" speaks for an option on ${turned.locator}, which failed`;
  const silent = results.find((r) => !cites.some((c) => c.ref === r.ref && c.locator === r.locator));
  return silent ? `no reason rests on ${silent.locator} of ${silent.ref}` : null;
};
/** What is still wrong once the task has run: a decision with results nobody put to a person, or reasons that do not hold up against them. */
export const untold = (task: string) => (f: Facts): readonly string[] => [...refusedIn(f, task), ...toWeigh(f).flatMap((d) => {
  const wrong = d.status === "open" ? wrongFinding({ id: d.id, value: d }, f) : "its results are in and it is not put to a person";
  return wrong === null ? [] : [`${d.id}: ${wrong}`];
})];
