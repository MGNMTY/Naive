// 3.3.7.4 "Refine packaging": the question whether to change a package customers have used, with the cases behind it. A
// worker says which cases speak of the package and what would answer them. Code holds every option and reason against the
// cases that are there, and lets nobody put a change forward while no cause is on record. Everything here is pure, and the
// program (../program.ts) names it.
import type { Brief, Facts, Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { AGENT, citedIn, madeUpNumber, refusedIn, unanswered, valuesOf, wrongReason } from "../../what-a-worker-may-say.ts";
import { CHANGE, FIND_CAUSE, KEEP, chosenIn, packagesInUse, productOf, type Candidate } from "../packaging-decisions.ts";

const refOf = (c: SupportCase): string => `support-case/${c.id}`;
/** The cases in which a customer met trouble. A question asks for something and reports none. */
const troubles = (f: Facts): readonly SupportCase[] => valuesOf(f, SupportCase).filter((c) => c.kind !== "question");
/** The questions put about changing one product's package, latest first. */
const changesOf = (f: Facts, product: string): readonly DecisionRecord[] => valuesOf(f, DecisionRecord).filter((d) => d.id.startsWith(`${CHANGE}${product}-`) && productOf(d) === product).toSorted((a, b) => (a.id < b.id ? 1 : -1));
/** The cases a question rests on. */
const behind = (d: DecisionRecord): readonly string[] => [...new Set([...citedIn(d.reasons), ...(d.candidates ?? []).flatMap((c) => c.evidence ?? [])])];

type InUse = { readonly product: string; readonly chosen: DecisionRecord; readonly changes: readonly DecisionRecord[]; readonly open: DecisionRecord | undefined };
export const inUse = (f: Facts): readonly InUse[] => packagesInUse(f).flatMap((chosen) => {
  const product = productOf(chosen), changes = product === null ? [] : changesOf(f, product);
  return product === null ? [] : [{ product, chosen, changes, open: changes.find(unanswered) }];
});
/** The cases a new question may rest on: those that came in once the package was chosen, less those an earlier question was already answered on. */
const unheard = (f: Facts, u: InUse): readonly SupportCase[] => {
  const heard = new Set(u.changes.filter((d) => !unanswered(d)).flatMap(behind));
  return troubles(f).filter((c) => !heard.has(refOf(c)) && c.opened.slice(0, 10) >= (u.chosen.decided_at ?? "").slice(0, 10));
};
/** Whether a package is in use and a customer has met trouble. */
export const someTrouble = (f: Facts): boolean => inUse(f).length > 0 && troubles(f).length > 0;

const shownFor = (u: InUse, cases: readonly SupportCase[]) => ({ package_in_use: { product: u.product, label: chosenIn(u.chosen) }, cases: cases.map((c) => ({ ref: refOf(c), id: c.id, kind: c.kind, summary: c.summary, root_cause: c.root_cause?.trim() ? c.root_cause : null })) });
const briefFor = (f: Facts, u: InUse, id: string, now?: DecisionRecord): Brief => ({
  about: id, inputs: { ...shownFor(u, unheard(f, u)), ...(now ? { question_now: { candidates: now.candidates ?? [], reasons: now.reasons ?? [], outcomes: now.outcomes ?? [] } } : {}) },
  fixed: { id, question: `Should the package of ${u.product} be changed, now that customers have used it?`, class: "public-commitment", status: now?.status ?? "open", decides: u.chosen.decides },
});
/** The questions nobody has answered whose package still has trouble on record, to be written again from both as they are now. */
export const toAskAgain = (f: Facts): readonly Brief[] => inUse(f).flatMap((u) => (u.open && unheard(f, u).length ? [briefFor(f, u, u.open.id, u.open)] : []));
const idToday = (f: Facts, u: InUse): string => `${CHANGE}${u.product}-${f.today}`;
/** The products with new trouble and no question that waits. */
export const toAsk = (f: Facts): readonly Brief[] => inUse(f).flatMap((u) => (!u.open && !u.changes.some((d) => d.id === idToday(f, u)) && unheard(f, u).length ? [briefFor(f, u, idToday(f, u))] : []));

/** What is wrong with one option that is not to keep the package, or null: it rests on cases that are there, and a change on one whose cause is known. */
const wrongOption = (c: Candidate, cases: readonly SupportCase[]): string | null => {
  const rests = c.evidence ?? [], strange = rests.find((ref) => !cases.some((x) => refOf(x) === ref));
  if (!rests.length) return `${c.id} names no case as its evidence`;
  if (strange !== undefined) return `${c.id} rests on ${strange}, which is no case you were shown`;
  return c.id === FIND_CAUSE || cases.some((x) => rests.includes(refOf(x)) && x.root_cause?.trim()) ? null : `${c.id} is a change, and no case it rests on says why the trouble happened, so it would be a guess. Put forward ${FIND_CAUSE} instead`;
};
/** What is wrong with the options of one question, or null. */
const wrongOptions = (options: readonly Candidate[], cases: readonly SupportCase[], shown: unknown): string | null => {
  if (options[0]?.id !== KEEP) return `the first option is the package as it is, with the id ${KEEP}`;
  if (options.length < 2) return "there is no option beside keeping the package";
  if (new Set(options.map((c) => c.id)).size < options.length) return "two options have the same id";
  return options.map((c) => (c.why?.trim() ? madeUpNumber(`${c.label} ${c.why}`, shown) : `${c.id} does not say why`)).find((x) => x !== null) ?? options.slice(1).map((c) => wrongOption(c, cases)).find((x) => x !== null) ?? null;
};
const usedIn = (f: Facts, d: DecisionRecord): InUse | undefined => inUse(f).find((u) => u.product === productOf(d));
/** What is wrong with one drafted question, or null. */
export const wrongQuestion = (draft: Rec, f: Facts): string | null => {
  const d = draft.value as DecisionRecord, u = usedIn(f, d);
  if (!u) return `${draft.id} is about no package in use`;
  const cases = unheard(f, u), shown = shownFor(u, cases);
  const wrong = wrongOptions(d.candidates ?? [], cases, shown) ?? wrongReason(d.reasons, shown, cases.map(refOf));
  if (wrong !== null) return wrong;
  const bare = d.reasons?.find((r) => !r.citations?.length);
  if (bare) return `"${bare.claim}" names no case it comes from`;
  if (!d.outcomes?.length) return "it does not say what should be better afterwards";
  const unchecked = d.outcomes.find((o) => !o.measure?.trim());
  return unchecked ? `${unchecked.id} does not say how it is checked` : d.outcomes.map((o) => madeUpNumber(`${o.projected} ${o.measure ?? ""}`, shown)).find((x) => x !== null) ?? null;
};
const option = (c: Candidate): Candidate => ({ id: c.id, label: c.label, ...(c.why ? { why: c.why } : {}), ...(c.evidence?.length ? { evidence: c.evidence } : {}), proposed_by: AGENT });
/** The question as it is kept: who drafted its options, and no result, because nothing has been in use yet. */
export const settled = (draft: Rec): Rec => {
  const d = draft.value as DecisionRecord;
  return { id: draft.id, value: { ...d, candidates: (d.candidates ?? []).map(option), outcomes: (d.outcomes ?? []).map((o) => ({ id: o.id, projected: o.projected, ...(o.measure ? { measure: o.measure } : {}), ...(o.by ? { by: o.by } : {}) })) } };
};

/** The last question about each product, when it is answered, with the cases it rests on as they are now. */
const answered = (f: Facts): readonly { readonly u: InUse; readonly d: DecisionRecord; readonly cases: readonly SupportCase[] }[] => inUse(f).flatMap((u) => {
  const d = u.open ? undefined : u.changes[0], cases = d ? troubles(f).filter((c) => behind(d).includes(refOf(c))) : [];
  return d?.status === "decided" && cases.length ? [{ u, d, cases }] : [];
});
/** Those, for the worker to say whether another change answers the cases now. */
export const toQuestionAnswer = (f: Facts): readonly Brief[] => answered(f).map(({ u, d, cases }) => ({
  about: d.id, inputs: { cases: shownFor(u, cases).cases, options: (d.candidates ?? []).map((c) => ({ id: c.id, label: c.label, why: c.why ?? null })), answer: d.answer ?? null, reasons_then: d.reasons ?? [], waiting_answer: d.proposed?.answer ?? null }, fixed: { id: d.id },
}));
const fresh = (draft: Rec, d: DecisionRecord): readonly Candidate[] => ((draft.value as DecisionRecord).candidates ?? []).filter((c) => !d.candidates?.some((x) => x.id === c.id));
/** What is wrong with an answer put beside the one a person gave, or null. */
export const wrongProposal = (draft: Rec, f: Facts): string | null => {
  const at = answered(f).find((x) => x.d.id === draft.id), to = (draft.value as DecisionRecord).proposed?.answer;
  if (!at) return `${draft.id} is no answered question whose cases are there`;
  const added = fresh(draft, at.d), known = [...(at.d.candidates ?? []), ...added];
  if (to === undefined || !known.some((c) => c.id === to)) return "the proposed answer is the id of one of the options";
  if (to === at.d.answer) return "the proposed answer is the one the person gave already, so leave the record out";
  if (added.some((c) => c.id !== to)) return "add no option but the one you propose";
  const shown = shownFor(at.u, at.cases);
  return added.map((c) => (c.why?.trim() ? madeUpNumber(`${c.label} ${c.why}`, shown) ?? wrongOption(c, at.cases) : `${c.id} does not say why`)).find((x) => x !== null) ?? null;
};
/** The answer that waits, and its option added to the ones there, which are not touched. */
export const proposal = (draft: Rec, f: Facts): Rec => {
  const d = answered(f).find((x) => x.d.id === draft.id)?.d;
  return d ? { id: d.id, value: { ...d, candidates: [...(d.candidates ?? []), ...fresh(draft, d).map(option)], proposed: { answer: (draft.value as DecisionRecord).proposed?.answer, drafted_by: AGENT } } } : draft;
};

/** What is still wrong once the tasks have run. A product with trouble and no question is none: the worker found no case that speaks of the package. */
export const changeWrong = (...tasks: readonly string[]) => (f: Facts): readonly string[] => [...refusedIn(f, ...tasks), ...inUse(f).flatMap((u) => {
  const wrong = u.open && unheard(f, u).length ? wrongQuestion({ id: u.open.id, value: u.open }, f) : null;
  return wrong === null ? [] : [`${u.open?.id}: ${wrong}`];
})];
