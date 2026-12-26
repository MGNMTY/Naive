// human-capital 7.7.5 "Develop and manage employee measures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_7_5 } from "./element.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { E7_1_1, E7_7_5 } from "../../handles.ts";
import { asksFor } from "../../asks.ts";
import { goalInForce } from "../../good-enough.ts";
import { helps, needs } from "../../writes-one-record.ts";

const measureInUse = { says: "a measure in use", good: (m: Metric): boolean => m.status === "active" };

export const program = process(e7_7_5, {
  title: "Develop and manage employee measures",
  activities: {
    "7.7.5.N1": asksFor(E7_7_5, {
      title: "Develop and manage employee measures", wants: Metric, which: "figure-on-people",
      from: [needs(Goal, goalInForce), helps(Metric, measureInUse)],
      told: "Ask for one figure about the people who work here. In `about`, name the goal it serves in the goal's own words, the question about the people that the figure answers, what would be counted and in which unit. Say what the business would do differently if the figure were high or low. Look through the measures already in use: name the ones that come near by their names, say what they do not answer, and ask for none of them again. Ask for a figure about the people as a group and never about one person. State no value and no target.",
    }),
  },
  triggers: [{ kind: "request" }, changed(Goal, ["statement", "status"]), changed(Metric, ["name", "status"])],
  requires: { meetings: [E7_1_1] },
});
