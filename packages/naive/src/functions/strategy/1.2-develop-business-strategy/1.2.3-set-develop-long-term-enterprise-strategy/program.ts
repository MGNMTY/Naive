// strategy 1.2.3 "Set/Develop long-term enterprise strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e1_2_3 } from "./element.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { developInnovationStrategyRule } from "./1.2.3.4-develop-innovation-strategy/develop-innovation-strategy.ts";
import { developSharedServicesStrategyRule } from "./1.2.3.6-develop-shared-services-strategy/runs-several-lines.ts";
import { activity, asWhen, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { REGISTERED_FIRST } from "../../registered-first.ts";

export const program = process(e1_2_3, {
  title: "Set/Develop long-term enterprise strategy",
  activities: {
    "1.2.3.1": activity({
      title: "Develop partner/alliance strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.3.2": activity({
      title: "Develop sustainability strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.3.3": activity({
      title: "Develop merger/demerger/acquisition/exit strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.3.4": activity({
      title: "Develop innovation strategy",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(developInnovationStrategyRule)],
      tasks: {},
    }),
    "1.2.3.5": activity({
      title: "Develop global support strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "1.2.3.6": activity({
      title: "Develop shared services strategy",
      entry: unwritten,
      exit: unchecked,
      when: [asWhen(developSharedServicesStrategyRule)],
      tasks: {},
    }),
    "1.2.3.7": activity({
      title: "Develop lean/continuous improvement strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { records: [PreRegistration], because: REGISTERED_FIRST },
  writes: [DecisionRecord],
});
