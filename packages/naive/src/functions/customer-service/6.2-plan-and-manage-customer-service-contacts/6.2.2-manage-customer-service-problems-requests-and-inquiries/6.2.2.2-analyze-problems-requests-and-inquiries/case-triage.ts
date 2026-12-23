// 6.2.2.2 "Analyze problems, requests, and inquiries": triage of each new support case (EE-258). One request per case
// through the judge seam (EE-252), with its questions in case-triage.questions.json beside this module (EE-253):
//
//   severity        a Score on the bug scale, lowest first: P3, P2, P1, P0
//   reason          a Choice over the policy's reasons, or DEFAULT_REASONS when the business keeps none
//   concerns        a Choice over the business's live and building capabilities, its open bugs, and none
//   earlier-case    a same, related or different Choice per candidate case; code draws the candidates first, at most
//                   MAX_CANDIDATES, from the other cases that are open or from the same customer, by shared terms
//   escalate        one Noul per entry of the policy's escalate_when list
//   route           a Choice: defect, buying interest or neither
//
//   caseRequest(c, context)            pure: the judge request
//   decideCase(c, answers, context)    pure: the labels, the proposed case record, the route, the escalations
//   contextOf(facts, id)               pure: what a case is judged against, from the records the program read
//   triage, takeOn, triaged            the activity's two tasks and its exit check, which the program names
//
// Everything here is pure: the program's runner reads, asks the judge and writes. A label sets a field only when its
// confidence is at or above the yes line; anything less is left for a person. An escalation rule at or above the no
// line, or one the judge did not answer, sends the case to a person, who decides the escalation. With no judge or no
// consent nothing is set and every case goes to a person.

import type { JudgeAnswer, JudgeQuestion } from "../../../../../core/judge-protocol.ts";
import { lineOf, question, questionsBeside } from "../../../../../core/judge-questions.ts";
import { task, type Check, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { terms } from "../../../../../engine/workspace.ts";
import type { Bug, ProductCapability, SupportCase, SupportPolicy } from "../../../../../records/types/records.d.ts";
import { isOpenCase } from "../../../support-records.ts";

const QUESTIONS = questionsBeside(import.meta.url, "case-triage");
export const LINE = { yes: lineOf(QUESTIONS).yes, no: lineOf(QUESTIONS).no ?? 1 - lineOf(QUESTIONS).yes };
export const MAX_CANDIDATES = 3;
/** The Score's levels, lowest first, as the bug scale names them. */
export const SEVERITIES = ["P3", "P2", "P1", "P0"] as const;
export const ROUTES = ["defect", "buying interest", "neither"] as const;
export const NONE = "none";
/**
 * The contact reasons asked when the venture's support policy lists none: an unvalidated default, which the policy's
 * own reasons replace whole.
 */
export const DEFAULT_REASONS: Readonly<Record<string, string>> = {
  "how-to": "How to do something with the product",
  "account-access": "Signing in, passwords, seats and account settings",
  "billing": "Charges, invoices, plans, refunds and payment",
  "defect": "Something does not work as it should",
  "feature-request": "Asking for something the product does not do",
  "cancellation": "Leaving, pausing or downgrading",
  "other": "None of the above",
};

/** What a case is judged against. */
export type CaseContext = {
  reasons: Readonly<Record<string, string>>;
  /** Whether the reasons are the policy's own (else DEFAULT_REASONS). */
  reasons_from: "policy" | "default";
  capabilities: readonly Pick<ProductCapability, "id" | "name" | "summary">[];
  bugs: readonly Pick<Bug, "id" | "title" | "capability">[];
  /** The other cases duplicate candidates are drawn from. */
  cases: readonly Pick<SupportCase, "id" | "summary" | "customer" | "status">[];
  escalate_when: readonly string[];
};
export type Request = { state: Record<string, unknown>; questions: Record<string, JudgeQuestion> };
export type CaseLabel = { key: string; kind: JudgeQuestion["type"]; value: string | number | null; p: number | null; sure: boolean };
export type CaseTriage = {
  case: string;
  labels: CaseLabel[];
  /** The case record with every sure label written in.  */
  proposed: SupportCase;
  /** The fields the proposal changed. */
  changed: (keyof SupportCase)[];
  route: (typeof ROUTES)[number] | null;
  /** The escalation rules at or above the no line, or not answered. A person decides each one. */
  escalate: string[];
  toPerson: boolean;
  /** The keys below the line, left for a person. */
  left: string[];
};

const OPEN_BUG = new Set<Bug["status"]>(["open", "in-progress"]);
const words = (id: string): string => id.replace(/-/g, " ");

/** The other cases most likely to be the same issue: the same customer's first, then the most shared terms, none that share nothing. Pure. */
export function candidates(c: Pick<SupportCase, "id" | "summary" | "customer">, cases: CaseContext["cases"]): CaseContext["cases"] {
  const mine = terms(c.summary);
  return cases.filter((x) => x.id !== c.id && (isOpenCase(x) || (!!c.customer && x.customer === c.customer)))
    .map((x) => ({ x, same: !!c.customer && x.customer === c.customer, n: [...terms(x.summary)].filter((w) => mine.has(w)).length }))
    .filter((y) => y.same || y.n > 0)
    .sort((a, b) => Number(b.same) - Number(a.same) || b.n - a.n || a.x.id.localeCompare(b.x.id))
    .slice(0, MAX_CANDIDATES).map((y) => y.x);
}

/** The options of the concerns Choice: each capability and open bug by a prefixed id, and none. Pure. */
export function concerns(ctx: Pick<CaseContext, "capabilities" | "bugs">): Record<string, string> {
  return {
    ...Object.fromEntries(ctx.capabilities.map((c) => [`capability:${c.id}`, c.summary ? `${c.name}: ${c.summary}` : c.name])),
    ...Object.fromEntries(ctx.bugs.map((b) => [`bug:${b.id}`, b.title])),
    [NONE]: "None of these capabilities or bugs",
  };
}

/** The judge request for one case. The customer's id is used to draw candidates and never sent. Pure. */
export function caseRequest(c: SupportCase, ctx: CaseContext): Request {
  const cands = candidates(c, ctx.cases);
  const opts = concerns(ctx);
  const questions: Record<string, JudgeQuestion> = {
    severity: question(QUESTIONS, "severity"),
    reason: question(QUESTIONS, "reason", { reasons: ctx.reasons }),
    concerns: question(QUESTIONS, "concerns", { concerns: opts }),
    route: question(QUESTIONS, "route"),
  };
  for (const x of cands) questions[`earlier-case:${x.id}`] = question(QUESTIONS, "earlier-case", { case: x.id });
  for (const rule of ctx.escalate_when) questions[`escalate:${rule}`] = question(QUESTIONS, "escalate", { rule: words(rule) });
  const state = {
    case: { kind: c.kind, channel: c.channel, summary: c.summary, ...(c.note ? { note: c.note } : {}) },
    reasons: ctx.reasons,
    concerns: opts,
    cases: Object.fromEntries(cands.map((x) => [x.id, x.summary])),
  };
  return { state, questions };
}

const confidence = (a: JudgeAnswer | undefined): number | null => (!a ? null : a.type === "noul" ? a.noul : "confidence" in a ? a.confidence : null);

/** What the answers decide for one case. Pure: no I/O and no model. */
export function decideCase(c: SupportCase, answers: Readonly<Record<string, JudgeAnswer>>, ctx: CaseContext, line = LINE): CaseTriage {
  const cands = candidates(c, ctx.cases);
  const keys = ["severity", "reason", "concerns", "route", ...cands.map((x) => `earlier-case:${x.id}`), ...ctx.escalate_when.map((r) => `escalate:${r}`)];
  const labels: CaseLabel[] = keys.map((key) => {
    const a = answers[key];
    const kind: JudgeQuestion["type"] = key.startsWith("escalate:") ? "noul" : key === "severity" ? "score" : "choice";
    const p = confidence(a);
    const value = !a ? null : a.type === "choice" ? a.choice : a.type === "score" ? (SEVERITIES[a.score] ?? null) : a.type === "noul" ? a.noul : null;
    // An escalation Noul is sure only as a clear no; anything else is a person's to look at.
    const sure = p !== null && value !== null && (kind === "noul" ? p <= line.no : p >= line.yes);
    return { key, kind, value, p, sure };
  });
  const sure = (key: string): string | null => { const l = labels.find((x) => x.key === key); return l?.sure && typeof l.value === "string" ? l.value : null; };
  const proposed: SupportCase = { ...c };
  const set = <K extends keyof SupportCase>(k: K, v: SupportCase[K] | null) => { if (v !== null && v !== undefined && proposed[k] !== v) proposed[k] = v; };
  const reason = sure("reason");
  if (reason && reason in ctx.reasons) set("reason", reason);
  const severity = sure("severity");
  if (severity) set("severity", severity as SupportCase["severity"]);
  const about = sure("concerns");
  if (about?.startsWith("bug:")) set("bug", about.slice(4));
  else if (about?.startsWith("capability:")) set("capability", about.slice(11));
  const repeat = labels.filter((l) => l.key.startsWith("earlier-case:") && l.sure && l.value === "same issue").sort((a, b) => (b.p ?? 0) - (a.p ?? 0))[0];
  if (repeat) set("repeat_of", repeat.key.slice("earlier-case:".length));
  const route = sure("route") as CaseTriage["route"];
  const escalate = labels.filter((l) => l.kind === "noul" && !l.sure).map((l) => l.key.slice("escalate:".length));
  const changed = (Object.keys(proposed) as (keyof SupportCase)[]).filter((k) => proposed[k] !== c[k]);
  return { case: c.id, labels, proposed, changed, route, escalate, toPerson: escalate.length > 0, left: labels.filter((l) => l.kind !== "noul" && !l.sure).map((l) => l.key) };
}

const CASES = "support/cases", POLICY = "support/policy", CAPABILITIES = "product/capabilities", BUGS = "product/bugs";
const all = <T>(f: Facts, place: string): readonly T[] => (f.records.get(place) ?? []).map((r) => r.value as T);
const caseOf = (r: Rec): SupportCase => r.value as SupportCase;

/** What a case is judged against, from the records the program read: the reasons, capabilities, open bugs, the other cases and the escalation rules. Pure. */
export const contextOf = (f: Facts, id: string): CaseContext => {
  const policy = all<SupportPolicy>(f, POLICY)[0];
  const own = policy?.reasons?.length ? Object.fromEntries(policy.reasons.map((r) => [r, words(r)])) : null;
  return {
    reasons: own ?? DEFAULT_REASONS,
    reasons_from: own ? "policy" : "default",
    capabilities: all<ProductCapability>(f, CAPABILITIES).filter((x) => x.status !== "retired"),
    bugs: all<Bug>(f, BUGS).filter((b) => OPEN_BUG.has(b.status)),
    cases: all<SupportCase>(f, CASES).filter((x) => x.id !== id),
    escalate_when: policy?.escalate_when ?? [],
  };
};

/** One case's triage as a sentence in the run's trace. Pure. */
export const triageLine = (t: CaseTriage): string => [
  t.changed.length ? `set ${t.changed.map((k) => `${k} ${String(t.proposed[k])}`).join(", ")}` : "set nothing",
  `route ${t.route ?? "unsure"}`,
  ...(t.left.length ? [`left for a person: ${t.left.join(", ")}`] : []),
  ...(t.escalate.length ? [`may match an escalation rule: ${t.escalate.join(", ")}`] : []),
].join("; ");

/** Labels each new case. A case someone has already taken on is theirs, so it is not asked again. */
export const triage = task.worker.label({
  title: "Triage each new case",
  reads: [CASES, POLICY, CAPABILITIES, BUGS],
  writes: CASES,
  site: QUESTIONS,
  only: (r) => caseOf(r).status === "new",
  ask: (r, f) => caseRequest(caseOf(r), contextOf(f, r.id)),
  decide: (r, answers, f) => {
    const t = decideCase(caseOf(r), answers, contextOf(f, r.id));
    return { value: t.proposed, verdict: t.toPerson || !t.proposed.reason || !t.proposed.severity ? "person" : "settled", why: triageLine(t) };
  },
  owns: ["reason", "severity", "bug", "capability", "repeat_of"],
});

/** The task a person settles: the cases that may match an escalation rule, or whose reason or severity the judge was not sure of. */
export const takeOn = (after: string) => task.person({
  title: "Take on a case that needs a person",
  reads: [CASES],
  writes: CASES,
  asks: { id: "take-on-case", text: "These cases may match an escalation rule in your support policy, or have no sure reason or severity. Read each one, fill in what is missing, and confirm that you are taking it on." },
  confirm: { status: "open" },
  only: (r, f) => caseOf(r).status === "new" && f.verdicts.get(after)?.get(r.id) === "person",
});

/** The activity's exit check: every case still new, and every case this run triaged, has a reason and a severity, and none waits on a person. */
export const triaged = (by: string): Check => ({
  says: "every new case has a reason and a severity, and a person has taken on each one that needs them",
  reads: [CASES],
  check: (f) => {
    const verdicts = f.verdicts.get(by);
    const mine = all<SupportCase>(f, CASES).filter((c) => c.status === "new" || (isOpenCase(c) && verdicts?.has(c.id)));
    const wrong = mine.flatMap((c) => {
      const lacks = [...(c.reason ? [] : ["reason"]), ...(c.severity ? [] : ["severity"])];
      return lacks.length ? [`${c.id} has no ${lacks.join(" and no ")}`] : c.status === "new" && verdicts?.get(c.id) === "person" ? [`${c.id} waits on a person to take it on`] : [];
    });
    return wrong.length ? { ok: false, why: wrong.join("; ") } : { ok: true, why: mine.length ? `${mine.length} case${mine.length === 1 ? "" : "s"} triaged` : "no case is new" };
  },
});
