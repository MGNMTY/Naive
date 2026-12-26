// human-capital 7.7.8 "Implement workforce analytics". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_7_8 } from "./element.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { E7_1_1, E7_7_8_3 } from "../../handles.ts";
import { needs, writesOneRecord, type Given } from "../../writes-one-record.ts";

const studyApproved = { says: "a study that a person approved", good: (s: ResearchSynthesis): boolean => s.status === "approved" };
const toTheSecond = (at: string): string => at.replace(/\.\d+Z$/, "Z");
const theStudy = (g: Given) => g.of(ResearchSynthesis)[0];

export const program = process(e7_7_8, {
  title: "Implement workforce analytics",
  activities: {
    "7.7.8.1": activity({
      title: "Transform workforce analysis data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.7.8.2": activity({
      title: "Develop insights into workforce analytics outcomes",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.7.8.3": writesOneRecord<Artifact>(E7_7_8_3, {
      title: "Communicate workforce analysis outcomes", writes: Artifact, named: "summary-",
      from: [needs(ResearchSynthesis, studyApproved)],
      settled: (g) => {
        const study = theStudy(g);
        return { id: `summary-${study?.id}`, kind: "document", title: study?.value.question, audience: ["team"], built_at: toTheSecond(g.now), built_from: g.routes.map((record) => ({ record })) };
      },
      renews: ["title", "built_from"], stamps: ["built_at"],
      open: (a) => a.approved_by === undefined && a.published !== true,
    }),
  },
  triggers: [{ kind: "request" }, changed(ResearchSynthesis, ["question", "status"])],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord],
});
