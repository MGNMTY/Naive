// Works out the two figures of the compliance scorecard, the legal duties met and the controls that work, as today's metric readings.

import { Effect } from "effect";
import { Control } from "../../../../../records/types/control.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { E11_2_2_7 } from "../../../handles.ts";
import type { Facts } from "../../../../../engine/program/program.ts";
import { writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";
import { firstDayOfQuarter, held } from "../../../what-the-rules-share.ts";

/** The two metrics the scorecard reads, by id. Capabilities owns metrics, so a person defines them there first. */
export const DUTIES_MET = "legal-duties-met", CONTROLS_WORKING = "controls-that-work";

/** What one figure counts: how many are good, of how many, and what the share does not show. */
type Counted = { readonly metric: string; readonly good: number; readonly of: number; readonly note: string };

/** The duties that came up between the first day of the quarter and today. One whose due day is in the quarter and that is missed or late now is not met, even if it was met earlier in the quarter. */
const dutiesMet = Effect.fnUntraced(function* (facts: Facts, since: string) {
  const inQuarter = (day: string): boolean => day >= since && day <= facts.today;
  const owed = (yield* held(facts, Obligation)).filter((o) => o.status !== "not-applicable");
  const broken = owed.filter((o) => inQuarter(o.due_date) && (o.status === "missed" || (o.status === "upcoming" && o.due_date < facts.today)));
  const kept = owed.filter((o) => !broken.includes(o) && ((o.status === "met" && inQuarter(o.due_date)) || (o.last_met && inQuarter(o.last_met))));
  const of = kept.length + broken.length;
  return { metric: DUTIES_MET, good: kept.length, of, note: `Legal duties missed or late this quarter: ${broken.length} of ${of}.` } satisfies Counted;
});

/** The active controls by their latest test. A test that reached no result is no test, and of two on one day the worse one counts. */
const controlsWorking = Effect.fnUntraced(function* (facts: Facts) {
  const tests = (yield* held(facts, ControlTest)).filter((t) => t.result !== "not-tested" && t.tested_on <= facts.today);
  const active = (yield* held(facts, Control)).filter((c) => c.status === "active");
  const latest = active.map((c) => tests.filter((t) => t.control === c.id))
    .map((own) => own.filter((t) => own.every((x) => x.tested_on <= t.tested_on)));
  const tried = latest.filter((own) => own.length > 0);
  return {
    metric: CONTROLS_WORKING, good: tried.filter((own) => own.every((t) => t.result === "effective")).length, of: tried.length,
    note: `Active controls never tested, and left out of the share: ${active.length - tried.length}. A latest test can be from before this quarter.`,
  } satisfies Counted;
});

export const readTheComplianceScorecard: WhatItWrites = {
  element: E11_2_2_7,
  does: "Writes this quarter's readings of two metrics: the share of legal duties met, and the share of tested controls that work.",
  writes: [writing(MetricReading, "id", "metric", "as_of", "period_start", "value", "unit", "count", "definition_version", "note")],
  reads: [Metric, Obligation, Control, ControlTest, MetricReading],
  inputs: {
    missing: "A metric nobody has defined and made active gets no reading, and the scorecard waits on it. The other one is still written.",
    poor: "With nothing due or nothing tested there is no share to give, so no reading is written and none is made up. A control never tested is left out of the share and counted in the note.",
    changed: "A figure that changes later the same day changes nothing written. The next day has a reading of its own.",
    taken_back: "A duty that no longer applies and a retired control are left out of the count.",
  },
  work: Effect.fnUntraced(function* (facts) {
    const since = yield* firstDayOfQuarter(facts.today);
    const active = new Map((yield* held(facts, Metric)).filter((m) => m.status === "active").map((m) => [m.id, m]));
    const had = new Set((yield* held(facts, MetricReading)).map((r) => r.id));
    const figures: readonly Counted[] = [yield* dutiesMet(facts, since), yield* controlsWorking(facts)];
    const records = figures.flatMap(({ metric, good, of, note }) => {
      const m = active.get(metric), id = `${metric}-${facts.today}`;
      if (!m || of === 0 || had.has(id)) return [];
      const value = { id, metric, as_of: facts.today, period_start: since, value: Math.round((good / of) * 1000) / 10, unit: "percent", count: of, note };
      return [{ id, value: m.defined_on ? { ...value, definition_version: m.defined_on } : value }];
    });
    const waits = figures.filter((x) => !active.has(x.metric)).map((x) => ({ type: Metric.id, why: `${x.metric} is not an active metric, so it gets no reading` }));
    return { records, waits, why: `${records.length} new readings, from ${figures.map((x) => `${x.good} of ${x.of} for ${x.metric}`).join(" and ")}` };
  }),
};
