// capabilities 13.5.1 "Develop KM strategy". packages/naive/importers/generate-programs.ts wrote its skeleton from the element
// tree (B15, EE-340). Each activity is in the file named after it, beside this one, and does what ./writes.ts says of it.
// 13.5.1.9 is not written yet.

import { e13_5_1 } from "./element.ts";
import { governance, prompts as governancePrompts } from "./13.5.1.1.ts";
import { coreAndUnits, prompts as coreAndUnitsPrompts } from "./13.5.1.2.ts";
import { funding, prompts as fundingPrompts } from "./13.5.1.3.ts";
import { links, prompts as linksPrompts } from "./13.5.1.4.ts";
import { methods, prompts as methodsPrompts } from "./13.5.1.5.ts";
import { itNeeds, prompts as itNeedsPrompts } from "./13.5.1.6.ts";
import { training, prompts as trainingPrompts } from "./13.5.1.7.ts";
import { change, prompts as changePrompts } from "./13.5.1.8.ts";
import { CAUGHT, GOVERNED } from "./parts.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

/** The prompts this program sends, each kept in the file of the activity that sends it (B15 rule 8). */
export const prompts = { ...governancePrompts, ...coreAndUnitsPrompts, ...fundingPrompts, ...linksPrompts, ...methodsPrompts, ...itNeedsPrompts, ...trainingPrompts, ...changePrompts } as const;

export const program = process(e13_5_1, {
  title: "Develop KM strategy",
  activities: {
    "13.5.1.1": governance,
    "13.5.1.2": coreAndUnits,
    "13.5.1.3": funding,
    "13.5.1.4": links,
    "13.5.1.5": methods,
    "13.5.1.6": itNeeds,
    "13.5.1.7": training,
    "13.5.1.8": change,
    "13.5.1.9": activity({
      title: "Develop strategic measures and indicators",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // What was proposed is judged again when one of these changes: the way chosen, the steps, the people, a duty or a price.
  triggers: [
    { kind: "request" },
    { kind: "record-state", type: DecisionRecord, fields: ["answer"], where: { id: [GOVERNED] } },
    { kind: "record-state", type: Process, fields: ["steps"], where: { id: [CAUGHT] } },
    changed(People, ["people"]),
    changed(Obligation, ["title", "basis", "status"]),
    { kind: "record-state", type: SpendRegister, fields: ["amount", "cadence", "status"], where: { function: ["capabilities"] } },
  ],
});
