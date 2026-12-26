// What activity 11.1.3.5 writes. The specification waits for a person to agree it. Not built: the body refuses.

import { Effect } from "effect";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { E11_1_3_5 } from "../../../handles.ts";
import { notBuilt, writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";

export const askWhenASignTurns: WhatItWrites = {
  element: E11_1_3_5,
  does: "Asks for a risk to be assessed again when the latest reading of a sign it is watched by has reached the level a person set as a breach.",
  writes: [writing(Request, "id", "wants", "about", "from", "basis", "raised", "status")],
  reads: [Risk, Metric, MetricReading, Request],
  inputs: {
    missing: "A sign with no metric behind it, or no reading yet, is named as what the watch waits on. The other signs are still read.",
    poor: "A metric with no breach level cannot call for anything, so the watch waits on a person to set one. A budget or a forecast is not a reading of what happened.",
    changed: "Only the latest reading counts, so a sign that came back inside its level asks for nothing. A new breach on a later day asks again.",
    taken_back: "A retired metric and a closed risk are not watched.",
  },
  work: () => Effect.fail(notBuilt(E11_1_3_5)),
};
