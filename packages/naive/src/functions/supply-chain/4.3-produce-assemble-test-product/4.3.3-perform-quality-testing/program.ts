// supply-chain 4.3.3 "Perform quality testing". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e4_3_3 } from "./element.ts";
import { performRootCauseAnalysisRule } from "./4.3.3.6-perform-root-cause-analysis/perform-root-cause-analysis.ts";
import { create } from "../../../../engine/program/acts.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { raises } from "../../raise.ts";
import { Inspection } from "../../../../records/types/inspection.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e4_3_3, {
  title: "Perform quality testing",
  activities: {
    "4.3.3.1": activity({
      title: "Calibrate test equipment",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.3.2": activity({
      title: "Perform testing using the standard testing procedure",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.3.3": activity({
      title: "Manage quality samples",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.3.4": activity({
      title: "Record test results",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.3.5": activity({
      title: "Track and analyze non-conformance trends",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "4.3.3.6": activity({
      title: "Perform root cause analysis",
      ...raises("4.3.3.6", "Ask for corrective action on each failed inspection", create(Request, "id", { ids: ["wants-corrective-action--inspection--"] }), [Inspection], performRootCauseAnalysisRule),
    }),
  },
  triggers: [{ kind: "request" }],
});
