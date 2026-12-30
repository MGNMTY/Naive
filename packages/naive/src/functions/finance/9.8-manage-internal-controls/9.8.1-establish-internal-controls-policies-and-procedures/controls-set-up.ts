// What the business still has to set up to hold its own work in check (9.8.1), worked out from the records: the seats and
// the committee a duty calls for, the dangers and the measure of each process, and a limit for each part of the business.
import type { Facts } from "../../../../engine/program/program.ts";
import { Board } from "../../../../records/types/board.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import type { Want } from "../../asks-for-records.ts";
import { leftOut, rounded, says } from "../../figures-and-words.ts";
import { asking, type Findings } from "../../findings.ts";
import { todayOf, valuesOf } from "../../records-of-a-run.ts";

const nothing: Findings = { wants: [], lacks: [], figures: {} };

// 9.8.1.1

type Boards = Board["boards"];
const seatsOf = (boards: Boards): Boards[number]["seats"] => boards.flatMap((b) => b.seats);
const wordsOf = (o: Obligation): string => `${o.title} ${o.basis}`;
/** A duty that says who must watch over the business. */
const callsForOversight = (o: Obligation): boolean => o.status !== "not-applicable" && /\b(boards?|committees?|directors?|independent)\b/i.test(wordsOf(o));
const callsForCommittee = (o: Obligation): boolean => /\bcommittees?\b/i.test(wordsOf(o));
/** A committee that watches over the accounts, by its name or what it is for. */
const isAuditCommittee = (u: OrgUnit): boolean => u.status !== "retired" && u.classification === "committee" && /audit|account/i.test(`${u.name} ${u.purpose ?? ""}`);
const isComplete = (u: OrgUnit): boolean => !!u.purpose && !!u.posts?.some((p) => p.person);

const oversight = (f: Facts): Findings => {
  const duties = valuesOf(f, Obligation).filter(callsForOversight), late = duties.filter((o) => o.status === "upcoming" && o.due_date < todayOf(f));
  const formal = valuesOf(f, Board).flatMap((b) => b.boards).filter((b) => b.kind === "formal"), unclear = seatsOf(formal).filter((s) => s.person === undefined);
  const lacks = [...late.map((o) => `whether the obligation ${o.id}, due on ${o.due_date}, was met and still stands`), ...unclear.map((s) => `who sits in the board seat ${s.id}, or that it is empty`)];
  if (lacks.length) return { ...nothing, lacks };
  const people = valuesOf(f, People).flatMap((p) => p.people).map(({ id, name, role, skills = [] }) => ({ id, name, role, skills }));
  const shows = { boards: formal, people, duties: duties.map(({ id, title, authority, basis, due_date }) => ({ id, title, authority, basis, due_date })), units: valuesOf(f, OrgUnit).filter((u) => u.status !== "retired").map(({ name, classification, purpose, posts }) => ({ name, classification, purpose, posts })) };
  const dutyRefs = duties.map((o) => `obligation/${o.id}`);
  const seats = formal.flatMap((b): readonly Want[] => {
    const empty = b.seats.filter((s) => s.person === null).map((s) => s.id);
    return empty.length ? [{
      type: Board, subject: { type: Board, id: b.id }, of: `board/${b.id}`, basis: [`board/${b.id}`, ...dutyRefs],
      about: { shows: { ...shows, board: b.id, empty_seats: empty }, must: empty, never: b.seats.filter((s) => s.person).map((s) => s.id) },
      // An answer stands while a seat it was about is still being filled.
      news: (r) => empty.some((id) => says(r.about, id)) ? undefined : empty[0],
    }] : [];
  });
  const first = duties[0], noBoard: readonly Want[] = !formal.length && first ? [{ type: Board, subject: { type: Obligation, id: first.id }, of: `obligation/${first.id}`, basis: dutyRefs, about: { shows, must: [first.title] } }] : [];
  const calls = duties.filter(callsForCommittee), committees = valuesOf(f, OrgUnit).filter(isAuditCommittee), found = committees[0], [watching] = formal;
  const committee: readonly Want[] = watching && calls.length && !committees.some(isComplete) ? [{
    type: OrgUnit, subject: { type: Board, id: watching.id }, of: calls.map((o) => `obligation/${o.id}`)[0] ?? "", basis: [...formal.map((b) => `board/${b.id}`), ...dutyRefs],
    about: { shows: { ...shows, committee: found ? { name: found.name, has_a_purpose: !!found.purpose, has_a_member: !!found.posts?.some((p) => p.person) } : "there is none" }, must: found ? [found.name] : calls.map((o) => o.title), reread: true },
    news: (r) => found && !says(r.about, found.name) ? "members" : undefined,
  }] : [];
  return {
    lacks: [], wants: [...seats, ...noBoard, ...committee],
    figures: formal.length ? { "Which seats on the board are empty, and who its independent members are": { empty: seatsOf(formal).filter((s) => s.person === null).map((s) => s.id), independent: seatsOf(formal).flatMap((s) => s.type === "independent" && s.person ? [s.person] : []) } } : {},
  };
};
export const overseers = asking({ from: "9.8.1.1", types: [Board, OrgUnit], reads: [Board, OrgUnit, People, Obligation], find: oversight });

// 9.8.1.4

type Written = Process & { readonly steps: NonNullable<Process["steps"]> };
const isWritten = (p: Process): p is Written => !!p.steps?.length;
const isAbout = (r: Risk, p: Process): boolean => !!r.related?.some((x) => x.split("/").at(-1) === p.id);
const isMeasuring = (m: Metric): boolean => m.status === "active" && m.target !== undefined && m.bands?.breach !== undefined;
/** How the process does today, in the words a reader uses. */
const doesToday = ({ measures: m }: Process): Readonly<Record<string, string>> => ({
  ...(m?.cycle_time_days != null ? { takes: `${m.cycle_time_days} days` } : {}), ...(m?.rework_rate != null ? { done_again: `${rounded(m.rework_rate * 100)} in 100` } : {}),
});
const processWants = (f: Facts, p: Written): readonly Want[] => {
  const process = { name: p.name, purpose: p.purpose, steps: p.steps, measures: p.measures }, own = valuesOf(f, Metric).filter((m) => m.entity === p.id && m.status !== "retired");
  const risks = valuesOf(f, Risk).filter((r) => r.status !== "closed"), controls = valuesOf(f, Control).filter((c) => c.status === "active");
  const ref = `process/${p.id}`, about = { of: ref, basis: [ref], subject: { type: Process, id: p.id } };
  return [
    { ...about, type: Risk, about: {
      shows: { process, listed_risks: valuesOf(f, Risk).length ? risks.map(({ title, cause, related = [] }) => ({ title, cause, about: related })) : "nobody has made a list of risks", controls_in_use: controls.map((c) => ({ name: c.name, objective: c.objective, holds_down: (c.risks ?? []).map((id) => risks.find((r) => r.id === id)?.title ?? id) })) },
      must: [p.name], reread: true, another: "another-danger",
    } },
    ...(own.some(isMeasuring) ? [] : [{ ...about, type: Metric, about: { shows: { process, today: doesToday(p), measures_without_a_figure_to_meet: own.map((m) => m.name) }, must: [p.name] } }]),
  ];
};
const dangers = (f: Facts): Findings => {
  const active = valuesOf(f, Process).filter((p) => p.status === "active"), written = active.filter(isWritten), all = valuesOf(f, Risk).filter((r) => r.status !== "closed");
  const lacks = active.filter((p) => !isWritten(p)).map((p) => `the steps of process ${p.id}`);
  if (!written.length) return { ...nothing, lacks };
  const listed = all.filter((r) => written.some((p) => isAbout(r, p))), held = new Set(valuesOf(f, Control).filter((c) => c.status === "active").flatMap((c) => c.risks ?? [])), cost: Record<string, { low: number; high: number }> = {};
  for (const { likelihood, impact } of listed) { const was = cost[impact.currency] ?? { low: 0, high: 0 }; cost[impact.currency] = { low: rounded(was.low + likelihood.low * impact.low), high: rounded(was.high + likelihood.high * impact.high) }; }
  // A risk that names no process may be about this one, so neither figure is known until it does.
  const known = valuesOf(f, Risk).length > 0 && all.every((r) => r.related?.length);
  return {
    lacks, wants: written.flatMap((p) => processWants(f, p)),
    figures: known ? { "Which dangers in the process have nothing in use to hold them down": listed.filter((r) => !held.has(r.id)).map((r) => r.id), "What the listed risks of the process could cost in a year": cost } : {},
  };
};
export const processDangers = asking({ from: "9.8.1.4", types: [Risk, Metric], about: { [Metric.id]: [Process] }, reads: [Process, Metric], mayRead: [Risk, Control], find: dangers });

// 9.8.1.5

type Limit = NonNullable<Policy["limits"]>[number];
type Amount = NonNullable<Limit["amount"]>;
/** The most the whole business may lose: the limit named so, or the only one in money. */
const wholeLimit = (limits: readonly Limit[]): Amount | undefined => {
  const named = limits.find((l) => /\b(whole|entire|total|register)\b/i.test(`${l.id.replaceAll("-", " ")} ${l.name}`)), money = limits.flatMap((l) => l.amount ? [l.amount] : []);
  return named ? named.amount : money.length === 1 ? money[0] : undefined;
};
/** A part of the business that can be given a limit: not the whole, and not a body that only watches. */
const isPart = (u: OrgUnit): boolean => u.status === "active" && u.classification !== undefined && !["company", "board", "committee"].includes(u.classification);
const limits = (f: Facts): Findings => {
  const policy = valuesOf(f, Policy).filter((p) => p.topic === "risk" && p.status === "approved").toSorted((a, b) => b.effective_from.localeCompare(a.effective_from))[0];
  if (!policy) return { ...nothing, lacks: ["an approved policy on risk"] };
  const all = policy.limits ?? [], whole = wholeLimit(all);
  if (!whole) return { ...nothing, lacks: [`in the policy ${policy.id}, an amount for the most the whole business may lose`] };
  const open = valuesOf(f, Risk).filter((r) => r.status !== "closed"), priced = open.filter((r) => r.impact.high > 0), risks = priced.filter((r) => r.impact.currency === whole.currency).toSorted((a, b) => a.id.localeCompare(b.id));
  const units = valuesOf(f, OrgUnit), parts = units.filter(isPart), unlimited = parts.filter((u) => !all.some((l) => l.id.includes(u.id) || l.name.toLowerCase().includes(u.name.toLowerCase())));
  const kinds: Record<string, number> = {};
  for (const r of risks) kinds[r.category] = rounded((kinds[r.category] ?? 0) + r.likelihood.high * r.impact.high);
  const amount = `${whole.value} ${whole.currency}`, elsewhere = priced.filter((r) => r.impact.currency !== whole.currency).map((r) => r.id);
  const want: Want = {
    type: Policy, subject: { type: Policy, id: policy.id }, of: `policy/${policy.id}`, basis: [`policy/${policy.id}`, ...risks.map((r) => `risk/${r.id}`), ...unlimited.map((u) => `org-unit/${u.id}`)],
    about: {
      shows: {
        policy: { rules: policy.rules, limits: all }, whole_business: amount, parts: unlimited.map((u) => ({ name: u.name, kind: u.classification, purpose: u.purpose })),
        parts_left_out: units.filter((u) => !parts.includes(u)).map((u) => ({ name: u.name, status: u.status, kind: u.classification ?? "not said" })), parts_were_looked_at: units.length > 0,
        risks: risks.map((r) => ({ title: r.title, category: r.category })), risks_with_no_cost: open.length - priced.length, risks_in_another_currency: elsewhere.length,
      },
      must: [amount, ...unlimited.map((u) => u.name)], proposes: whole.value,
    },
    news: (r) => unlimited.find((u) => !r.basis?.includes(`org-unit/${u.id}`))?.id,
  };
  return {
    lacks: [], wants: parts.length && !unlimited.length ? [] : [want], notes: leftOut(elsewhere, `the limit is in ${whole.currency} and this risk is not`),
    figures: { "How much risk each kind carries today": kinds, "How much of the limit for the whole business is left": { [whole.currency]: rounded(whole.value - Object.values(kinds).reduce((a, b) => a + b, 0)) } },
  };
};
export const partLimits = asking({ from: "9.8.1.5", types: [Policy], about: { [Policy.id]: [Policy] }, reads: [Policy, Risk], mayRead: [OrgUnit], find: limits });
