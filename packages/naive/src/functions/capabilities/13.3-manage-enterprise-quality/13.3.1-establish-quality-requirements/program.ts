// capabilities 13.3.1 "Establish quality requirements". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its activities are written here by pull request.
//
// 13.3.1.1, 13.3.1.2, 13.3.1.4 and 13.3.1.5 do what ./writes.ts says of them, each in a file of its own beside this one.
// 13.3.1.3 is not written yet.

import { defineCharacteristics } from "./13.3.1.1.ts";
import { preventFailures } from "./13.3.1.2.ts";
import { proveTheCheck } from "./13.3.1.4.ts";
import { agreeThePlan } from "./13.3.1.5.ts";
import { e13_3_1 } from "./element.ts";
import { activity, changed, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

export const program = process(e13_3_1, {
  title: "Establish quality requirements",
  activities: {
    "13.3.1.1": defineCharacteristics,
    "13.3.1.2": preventFailures,
    "13.3.1.3": activity({
      title: "Develop quality controls",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "13.3.1.3.1": task.hole("Define process steps for controls (or integration points)", "not written yet"),
        "13.3.1.3.2": task.hole("Define sampling plan", "not written yet"),
        "13.3.1.3.3": task.hole("Identify measurement methods", "not written yet"),
        "13.3.1.3.4": task.hole("Define required competencies", "not written yet"),
      },
    }),
    "13.3.1.4": proveTheCheck,
    "13.3.1.5": agreeThePlan,
  },
  triggers: [
    { kind: "request" },
    changed(SupportCase, ["kind", "summary", "reason", "root_cause", "capability"]),
    changed(ProductCapability, ["product", "status"]),
    changed(Requirement, ["statement", "weight", "verified_by", "status"]),
    changed(Obligation, ["title", "kind", "authority", "status"]),
    changed(Metric, ["collection_method", "target"]),
    changed(MetricReading, ["value"]),
    changed(TeamPlan, ["roles"]),
  ],
});
