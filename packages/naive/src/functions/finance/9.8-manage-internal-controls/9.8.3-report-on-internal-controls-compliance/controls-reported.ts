// What each report on the controls says (9.8.3), worked out from the records alone. The words are code's, because a letter
// an auditor, a regulator or a customer relies on may say only what a record holds.
import { addDays, daysBetween } from "../../../../platform/clock.ts";
import type { Facts } from "../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { Board } from "../../../../records/types/board.record.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Disclosure } from "../../../../records/types/disclosure.record.ts";
import { Filing } from "../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { unsaid, withWord, type News, type Want } from "../../asks-for-records.ts";
import { leftOut } from "../../figures-and-words.ts";
import { addMonths, asking, plain, type Finder, type Findings } from "../../findings.ts";
import { todayOf, valuesOf } from "../../records-of-a-run.ts";

const byId = (a: { readonly id: string }, b: { readonly id: string }): number => a.id.localeCompare(b.id);
const refs = (type: string, rs: readonly { readonly id: string }[]): readonly string[] => rs.toSorted(byId).map((r) => `${type}/${r.id}`);

/** What a test found. One that examined nothing found nothing, whatever result it gives. */
const resultOf = (t: ControlTest): ControlTest["result"] => t.sample === 0 ? "not-tested" : t.result;
const newestFirst = (a: ControlTest, b: ControlTest): number => b.tested_on.localeCompare(a.tested_on) || b.id.localeCompare(a.id);
/** The latest of some tests of each control, by control. */
const latestTests = (tests: readonly ControlTest[]): readonly ControlTest[] =>
  tests.toSorted(newestFirst).filter((t, i, ts) => ts.findIndex((x) => x.control === t.control) === i);

const SERIOUS = "major-nonconformity";
/** A weakness nobody has closed. A finding that all is well is none. */
const isOpen = (x: AuditFinding): boolean => x.status !== "closed" && x.status !== "withdrawn" && x.grade !== "conformity";
/** The findings about the controls: all but one that another audit found and that names no control. */
const findings = (f: Facts, ...audits: readonly Audit[]): readonly AuditFinding[] =>
  valuesOf(f, AuditFinding).filter((x) => x.control !== undefined || x.audit === undefined || audits.some((a) => a.id === x.audit));
const lacksOf = (found: readonly AuditFinding[]): readonly string[] => found.filter((x) => !x.effect).map((x) => `how serious the audit finding ${x.id} is, in its effect`);

/** An audit that can be reported on: it is finished and says for which period, against what and with which conclusion. */
type Concluded = Audit & { readonly period_end: string; readonly conclusion: string };
const isConcluded = (a: Audit): a is Concluded => a.status === "completed" && !!a.period_end && !!a.conclusion;
const latest = (a: Audit, b: Audit): number => (b.period_end ?? "").localeCompare(a.period_end ?? "") || (b.reported_on ?? "").localeCompare(a.reported_on ?? "") || byId(a, b);
/** The business's own checks of its controls that it can stand behind, the latest first. */
const ownChecks = (f: Facts): readonly Concluded[] => valuesOf(f, Audit).filter(isConcluded).filter((a) => a.kind === "internal" && !!a.criteria?.length).toSorted(latest);
const concludes = (a: Concluded): string => `gives this conclusion: ${plain(a.conclusion)}.`;

/** An activity that reports nothing knows nothing, so it says no figure. */
const nothing: Findings = { wants: [], lacks: [], figures: {} };

// 9.8.3.1

/** The letter to one outside auditor, or what it still lacks. */
const letter = (f: Facts, outside: Audit): Findings => {
  const { party, period_end: end } = outside;
  if (!party || !end) return { ...nothing, lacks: [`the firm and the period of audit ${outside.id}`] };
  const own = ownChecks(f).find((a) => a.period_end === end);
  if (!own) return { ...nothing, lacks: [`an audit in which the business checked its own controls to ${end}, finished, with its conclusion and the standard it was judged by`] };
  const about = findings(f, own, outside), found = about.filter(isOpen), lacks = lacksOf(found);
  if (lacks.length) return { ...nothing, lacks };
  const from = own.period_start ?? addMonths(addDays(end, 1), -12);
  const tests = latestTests(valuesOf(f, ControlTest).filter((t) => t.tested_on >= from && t.tested_on <= end)).toSorted((a, b) => a.control.localeCompare(b.control));
  const fixes = valuesOf(f, CorrectiveAction).filter((a) => a.status !== "cancelled" && about.some((x) => x.id === a.finding && x.status !== "closed"));
  const open = found.filter((x) => !fixes.some((a) => a.finding === x.id && a.verified_on)), untested = tests.filter((t) => resultOf(t) === "not-tested").map((t) => t.control);
  const missed = !tests.length ? "It says that no control was tested." : untested.length ? `It says these controls were not tested: ${untested.join(", ")}.` : null;
  const named = open.map((x) => `It names this ${x.grade === SERIOUS ? "serious " : ""}weakness, still open: ${plain(x.condition)}.`);
  const news: readonly News[] = [{ word: "new-conclusion", says: concludes(own) }, ...(missed ? [{ word: "untested", says: missed }] : []), ...named.map((says) => ({ word: "new-weakness", says }))];
  return {
    lacks: [],
    wants: [{
      type: Disclosure, subject: { type: Audit, id: outside.id }, of: `audit/${own.id}`, news: unsaid(news),
      basis: [`audit/${own.id}`, ...refs("control-test", tests), ...refs("audit-finding", found), ...refs("corrective-action", fixes)],
      about: [`Send the signed letter on the controls at ${end} to ${party}. It ${concludes(own)}`, ...(missed ? [missed] : []), ...(named.length ? named : ["It says that no weakness is open."])].join(" "),
    }],
    figures: {
      "Which controls worked, which failed and which were not tested": Object.fromEntries(tests.map((t) => [t.control, resultOf(t)])),
      "Which weaknesses reported before are still open": open.map((x) => x.id),
    },
  };
};
/** The letters as one: every want and every lack, and each figure on its own, or by audit where there are several letters. */
const together = (all: readonly { readonly id: string; readonly found: Findings }[]): Findings => {
  const said = all.filter((x) => Object.keys(x.found.figures).length), [only] = said;
  return {
    wants: all.flatMap((x) => x.found.wants), lacks: [...new Set(all.flatMap((x) => x.found.lacks))],
    figures: said.length < 2 ? only?.found.figures ?? {} : Object.fromEntries(Object.keys(only?.found.figures ?? {}).map((what) => [what, Object.fromEntries(said.map((x) => [x.id, x.found.figures[what]]))])),
  };
};
export const auditorLetters = asking({
  from: "9.8.3.1", types: [Disclosure], reads: [Audit, ControlTest, AuditFinding], mayRead: [CorrectiveAction],
  find: (f) => together(valuesOf(f, Audit).filter((a) => a.kind === "external" && a.status !== "cancelled" && a.status !== "completed").toSorted(latest).map((a) => ({ id: a.id, found: letter(f, a) }))),
});

// 9.8.3.2

const CYCLE = { monthly: { months: 1, word: "month" }, quarterly: { months: 3, word: "quarter" }, annual: { months: 12, word: "year" }, once: null } as const;
/** A duty to report on the controls that is still to come. */
const isOwed = (o: Obligation): boolean => o.status === "upcoming" && (o.kind === "filing" || o.kind === "report") && /\bcontrols?\b/i.test(`${o.title} ${o.basis}`);
/** The report one duty asks for, or what it still lacks. */
const dutyReport = (f: Facts, o: Obligation): { readonly lacks: readonly string[] } | { readonly want: Want; readonly own: Concluded; readonly serious: boolean } => {
  if (o.due_date < todayOf(f)) return { lacks: [`whether the obligation ${o.id}, due on ${o.due_date}, was met, and its next date`] };
  // A yearly report is on the year before it is due, so an older check is no longer the one to report.
  const cycle = CYCLE[o.recurrence], own = ownChecks(f).find((a) => a.period_end <= o.due_date && (!cycle || a.period_end > addMonths(o.due_date, -cycle.months)));
  if (!own) return { lacks: [`an audit in which the business checked its own controls for the obligation ${o.id}, finished, with its conclusion, its period and the standard it was judged by`] };
  const found = findings(f, own).filter(isOpen), lacks = lacksOf(found);
  if (lacks.length) return { lacks };
  const named = found.filter((x) => x.grade === SERIOUS).map((x) => `It names this serious weakness, so it may not say the controls worked: ${plain(x.condition)}.`);
  const covers = `It covers the ${cycle?.word ?? "period"} to ${own.period_end} and ${concludes(own)}`;
  return {
    own, serious: named.length > 0, want: {
      type: o.kind === "filing" ? Filing : Disclosure, subject: { type: Obligation, id: o.id }, due: own.period_end, of: `obligation/${o.id}`,
      basis: [`obligation/${o.id}`, `audit/${own.id}`, ...refs("audit-finding", found)],
      about: [`${plain(o.title)}, for ${o.authority} by ${o.due_date}. ${covers}`, ...named].join(" "),
      news: unsaid([{ word: "new-conclusion", says: concludes(own) }, ...named.map((says) => ({ word: "new-weakness", says })), { word: "new-date", says: `by ${o.due_date}` }]),
    },
  };
};
export const dutyReports = asking({
  from: "9.8.3.2", types: [Disclosure, Filing], dated: true, reads: [Obligation, Audit, AuditFinding, Control],
  find: (f) => {
    const all = valuesOf(f, Obligation).filter(isOwed).map((o) => dutyReport(f, o)), ready = all.flatMap((x) => "want" in x ? [x] : []);
    const lacks = [...new Set(all.flatMap((x) => "lacks" in x ? x.lacks : []))], end = ready.map((x) => x.own.period_end).toSorted().at(-1);
    if (!end) return { ...nothing, lacks };
    const from = addMonths(addDays(end, 1), -3), moved = valuesOf(f, Control).filter((c) => c.status !== "proposed" && c.updated !== undefined && c.updated >= from && c.updated <= end);
    const unsaid = moved.filter((c) => !c.component).map((c) => `whether the change to control ${c.id} matters to the accounts, in its component`);
    if (unsaid.length) return { ...nothing, lacks: [...lacks, ...unsaid] };
    return {
      wants: ready.map((x) => x.want), lacks,
      figures: { "Whether a serious weakness stops the report from saying the controls worked": ready.some((x) => x.serious), "Which controls changed in the last quarter": moved.toSorted(byId).map((c) => c.id) },
    };
  },
});

// 9.8.3.3

const isReliedOn = (s: Service): boolean => s.status === "active" && (s.kind === undefined || s.kind === "customer-facing");
/** Whether an audit says it was of this service, by the service's name or its id. */
const covers = (a: Audit, s: Service): boolean => { const text = `${a.title} ${a.scope} ${a.objective}`.toLowerCase(); return text.includes(s.name.toLowerCase()) || text.includes(s.id.replaceAll("-", " ")); };
const isOutside = (a: Audit): boolean => a.kind === "external" || a.kind === "certification";
const serviceReport = (f: Facts, s: Service): { readonly lacks: readonly string[] } | { readonly none: string } | { readonly want: Want; readonly audit: Concluded } => {
  const audits = valuesOf(f, Audit).filter((a) => a.status !== "cancelled" && (isOutside(a) || a.kind === "internal") && covers(a, s)), done = audits.filter(isConcluded).toSorted(latest), audit = done.find(isOutside) ?? done[0];
  const unknown = [...(s.users ? [] : ["who uses it"]), ...(s.supplier || s.connections?.length ? [] : ["which outside suppliers it relies on"])];
  if (unknown.length) return { lacks: [`for the service ${s.id}, ${unknown.join(" and ")}`] };
  if (!audits.length) return { none: s.id };
  if (!audit) return { lacks: [`the conclusion and the period of audit ${audits.map((a) => a.id).join(" or ")}`] };
  const names = valuesOf(f, Control).filter((c) => c.status === "active").toSorted(byId).map((c) => c.name);
  return {
    audit, want: {
      type: Disclosure, subject: withWord({ type: Service, id: s.id }, audit.id), of: `audit/${audit.id}`, basis: [`audit/${audit.id}`, `service/${s.id}`],
      about: `Send ${isOutside(audit) ? "the report" : "the business's own statement"} on the controls over ${s.name} for the period to ${audit.period_end} to ${plain(s.users ?? "")}. It ${concludes(audit)} ${names.length ? `It describes these controls: ${names.join(", ")}.` : "It describes no control, because none is in use."}`,
      // Readers would go on relying on an old conclusion or an old period. A new name harms nobody.
      news: unsaid([{ word: "new-conclusion", says: concludes(audit) }, { word: "new-period", says: `the period to ${audit.period_end}` }]),
    },
  };
};
export const serviceReports = asking({
  from: "9.8.3.3", types: [Disclosure], reads: [Audit, Control, Service],
  find: (f) => {
    const all = valuesOf(f, Service).filter(isReliedOn).map((s) => serviceReport(f, s)), ready = all.flatMap((x) => "want" in x ? [x] : []);
    return {
      wants: ready.map((x) => x.want), lacks: all.flatMap((x) => "lacks" in x ? x.lacks : []), notes: leftOut(all.flatMap((x) => "none" in x ? [x.none] : []), "nobody has examined the controls over it, so nothing is claimed"),
      figures: ready.length ? { "How many days ago the period the report covers ended": Object.fromEntries(ready.map((x) => [x.audit.id, daysBetween(x.audit.period_end, todayOf(f))])) } : {},
    };
  },
});

// 9.8.3.4

const MONTHS: Readonly<Partial<Record<string, number>>> = { monthly: 1, quarterly: 3, annual: 12 };
const GRADES: readonly AuditFinding["grade"][] = [SERIOUS, "minor-nonconformity", "observation"];
const ownReport = (f: Facts): Findings => {
  const today = todayOf(f), controls = valuesOf(f, Control).filter((c) => c.status === "active").toSorted(byId), found = valuesOf(f, AuditFinding);
  const tests = latestTests(valuesOf(f, ControlTest).filter((t) => resultOf(t) !== "not-tested")), lastOf = (id: string) => tests.find((t) => t.control === id);
  const isLate = (c: Control): boolean => { const months = MONTHS[c.tested_every ?? ""], last = lastOf(c.id); return months !== undefined && (!last || addMonths(last.tested_on, months) < today); };
  const work: Record<string, Record<string, string>> = {};
  for (const c of controls) (work[c.component ?? "not said"] ??= {})[c.id] = lastOf(c.id)?.result ?? "not-tested";
  const late = valuesOf(f, CorrectiveAction).filter((a) => a.status === "active").map((a) => [a.id, a.steps.filter((s) => s.due !== undefined && !s.done && s.due < today).map((s) => s.id)] as const).filter(([, steps]) => steps.length);
  const readers = valuesOf(f, Board).flatMap((b) => b.boards).filter((b) => b.kind === "formal").flatMap((b) => b.seats).flatMap((s) => s.person ? [s.person] : []);
  return {
    ...nothing, figures: {
      "Which tests are overdue": controls.filter(isLate).map((c) => c.id),
      "Whether the controls work, grouped by kind of control": work,
      "Which controls do not say how often they are tested": controls.filter((c) => !c.tested_every).map((c) => c.id),
      // Nobody can say that nothing is wrong where nobody has looked.
      "Which weaknesses are open, the most serious first, and who must answer each": found.length
        ? found.filter(isOpen).toSorted((a, b) => GRADES.indexOf(a.grade) - GRADES.indexOf(b.grade) || byId(a, b)).map((x) => ({ finding: x.id, owner: x.owner ?? null })) : null,
      "Which promised fixes are late": Object.fromEntries(late),
      "Which members of the board the report goes to": [...new Set(readers)],
    },
  };
};
export const managementReport: Finder = { from: "9.8.3.4", reads: [Control], mayRead: [ControlTest, AuditFinding, CorrectiveAction, Board], find: ownReport };
