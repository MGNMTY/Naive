// 6.5.2.3: how many of last month's complaints share a reason, and the question about each reason that at least as many
// share as the measure asks for. A complaint with no reason is not put under one by guessing.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { held, pathOf } from "../../../activity-tasks.ts";
import { grouped, lastFullMonth, measureOf, question, taken, within } from "../../monthly-measures.ts";

export const BY_REASON = "complaints-by-reason";

const byReason = (f: Facts) => {
  const month = lastFullMonth(f.today), all = new Map(grouped(held(f, SupportCase).filter((c) => c.kind === "complaint" && within(c.opened, month)), (c) => c.reason));
  return taken(f, BY_REASON, [...all].map(([entity, cases]) => ({ entity, value: cases.length, count: cases.length })))
    .map((t) => { const reason = t.figure.entity ?? ""; return { ...t, reason, cites: (all.get(reason) ?? []).map((c) => pathOf(SupportCase, c.id)) }; });
};
export const reasonReadings = (f: Facts): readonly Rec[] => byReason(f).map((t) => t.reading);

/**
 * One question for each reason that is common. The month's first question carries the month alone in its id and is about
 * the most common reason. Once it is asked it follows the complaints it cites, so it stays the same question when their
 * reason is corrected and never turns into a question about other complaints. Every other question carries its reason too.
 */
export const commonComplaints = (f: Facts): readonly Rec[] => {
  const { name } = lastFullMonth(f.today), id = `common-complaint-${name}`, least = measureOf(f, BY_REASON)?.min_count;
  if (least === undefined) return [];
  const common = byReason(f).filter((t) => t.asRead && t.figure.count >= least), asked = held(f, DecisionRecord).find((d) => d.id === id);
  const cited = new Set((asked?.reasons ?? []).flatMap((r) => (r.citations ?? []).map((c) => c.ref)));
  const weight = (t: (typeof common)[number]): number => (asked ? t.cites.filter((c) => cited.has(c)).length : t.figure.count);
  const first = common.filter((t) => weight(t) > 0).toSorted((a, b) => weight(b) - weight(a))[0];
  return common.map((t) => question(t === first ? id : `${id}-${t.reason}`, `What do we do about ${t.reason}, which ${t.figure.count} complaints were about in ${name}?`, ["correct the cause", "leave it"],
    `${t.figure.count} complaints of ${name} share the reason ${t.reason}`, t.cites));
};
