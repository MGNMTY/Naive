// What 8.5.1's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Rec } from "../../../../engine/program/program.ts";
import { onlyIdOf } from "../../../../engine/program/records.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../records/types/instruction-file.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_5_1_1, E8_5_1_4, E8_5_1_7 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { counts, openOr } from "../picking.ts";
import { writing } from "./what-it-writes.ts";

const RIGHTS = onlyIdOf(placeOf(DecisionRights)) ?? "decision-rights";
const rules = (read: Read): Item["from"][number] => [ArchitecturePrinciple, read(ArchitecturePrinciple).filter(counts)];
/** The needs that systems have to meet. */
const needs = (read: Read): readonly Rec[] => read(Requirement).filter((r) => counts(r) && openOr(r, "constrains", "it"));

export const buildOrBuy: readonly [Writing, How] = [specOf(writing, E8_5_1_1), {
  title: "Determine IT service/solution development",
  parts: {
    [DecisionRecord.id]: {
      prompt: "The business has a need that software could meet. Set building it, buying it and doing without it for now side by side. Hold each way against the limits of the business and what it already pays for. Do not choose one.",
      items: (read) => needs(read).map((r) => ({ about: `build-or-buy-${r.id}`, from: [[Requirement, [r]], [Constraints, read(Constraints)], [SpendRegister, read(SpendRegister).filter(counts)]] })),
      question: "Should we build this, buy it, or do without it for now? What decided it for you, in cost, time or worth to the business?",
      yes: () => ({ status: "decided" }),
    },
  },
}];

export const testsForReadyMadeParts: readonly [Writing, How] = [specOf(writing, E8_5_1_4), {
  title: "Establish service component criteria",
  parts: {
    [Policy.id]: {
      prompt: "Ask for one set of rules on what a ready-made software part must show before the business uses it. Draw each test from a need, a building rule or a limit in the inputs, and name which one. Tests such as an allowed license and no known security hole hold for every business. Do not set any figure.",
      items: (read) => [{ about: "ready-made-software-parts", from: [[Requirement, needs(read)], rules(read), [Constraints, read(Constraints)]] }],
    },
  },
}];

export const leaveToDepart: readonly [Writing, How] = [specOf(writing, E8_5_1_7), {
  title: "Establish development standards exception governance",
  parts: {
    [Policy.id]: {
      prompt: "Ask for one set of rules on how somebody gets leave to build something outside the building standards in the inputs. Begin with the rule that everything built keeps to the standards unless leave was given. Do not set how long leave may last.",
      items: (read) => [{ about: "leave-to-depart-from-building-standards", from: [[InstructionFile, read(InstructionFile).filter(counts)], rules(read)] }],
    },
    [DecisionRights.id]: {
      prompt: "The business keeps one list of who may decide what. Add one kind of decision to it: giving leave to build something outside a building standard. Do not change any kind that is there.",
      items: (read) => [{ about: RIGHTS, from: [rules(read), [DecisionRights, read(DecisionRights)]] }],
      question: "Who may allow something to be built outside our building standards, may they say yes alone, and which standards may never be set aside?",
    },
  },
}];
