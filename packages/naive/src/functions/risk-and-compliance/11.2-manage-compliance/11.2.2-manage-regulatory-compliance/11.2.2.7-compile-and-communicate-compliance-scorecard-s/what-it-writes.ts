// What activity 11.2.2.7 writes. The specification waits for a person to agree it. Not built: the body refuses.

import { Effect } from "effect";
import { Control } from "../../../../../records/types/control.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { E11_2_2_7 } from "../../../handles.ts";
import { notBuilt, writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";

/** The two metrics the scorecard reads, by id. Capabilities owns metrics, so a person defines them there first. */
export const DUTIES_MET = "legal-duties-met", CONTROLS_WORKING = "controls-that-work";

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
  work: () => Effect.fail(notBuilt(E11_2_2_7)),
};
