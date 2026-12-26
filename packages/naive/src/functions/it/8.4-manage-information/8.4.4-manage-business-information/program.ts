// it 8.4.4 "Manage business information". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_4_4 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { usageRounds } from "./parts.ts";

export const program = process(e8_4_4, {
  title: "Manage business information",
  behind: true,
  activities: {
    "8.4.4.1": activity({
      title: "Monitor and control business information",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.4.2": activity({
      title: "Maintain business information feeds and repositories",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.4.4.3": asSpecified(...usageRounds),
    "8.4.4.4": activity({
      title: "Implement and administer business information access",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  // 8.4.4.2 is to change connections and asks a person first, so Connection is written here once that task is.
});
