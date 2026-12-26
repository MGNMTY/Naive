// it 8.2.4 "Define IT service management strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_2_4 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { helpWithServices, serviceCatalog, serviceFramework, serviceGoals, serviceRequirements, serviceRollout } from "./parts.ts";

export const program = process(e8_2_4, {
  title: "Define IT service management strategy",
  activities: {
    "8.2.4.1": asSpecified(...serviceGoals),
    "8.2.4.2": asSpecified(...serviceRequirements),
    "8.2.4.3": asSpecified(...serviceCatalog),
    "8.2.4.4": asSpecified(...serviceFramework),
    "8.2.4.5": asSpecified(...serviceRollout),
    "8.2.4.6": asSpecified(...helpWithServices),
    "8.2.4.7": activity({
      title: "Monitor and report IT performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  behind: true,
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
});
