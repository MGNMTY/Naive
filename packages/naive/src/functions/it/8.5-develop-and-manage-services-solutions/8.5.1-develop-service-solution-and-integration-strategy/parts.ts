// What 8.5.1's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Rec } from "../../../../engine/program/program.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_5_1_1, E8_5_1_3, E8_5_1_4 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { counts, isLimit, openOr } from "../picking.ts";
import { writing } from "./what-it-writes.ts";

const rules = (read: Read): Item["from"][number] => [ArchitecturePrinciple, read(ArchitecturePrinciple).filter(counts)];
/** The needs that systems have to meet. A limit a solution has to live within is written down as a need too, and nobody builds or buys a limit. */
const needs = (read: Read): readonly Rec[] => read(Requirement).filter((r) => counts(r) && openOr(r, "constrains", "it") && !isLimit(r));

export const buildOrBuy: readonly [Writing, How] = [specOf(writing, E8_5_1_1), {
  title: "Determine IT service/solution development",
  parts: {
    [DecisionRecord.id]: {
      named: ["build-or-buy-"],
      prompt: "The business has a need that software could meet. Set building it, buying it and doing without it for now side by side. Hold each way against the limits of the business and what it already pays for. Do not choose one.",
      items: (read) => needs(read).map((r) => ({ about: `build-or-buy-${r.id}`, from: [[Requirement, [r]], [Constraints, read(Constraints)], [SpendRegister, read(SpendRegister).filter(counts)]] })),
      question: "Should we build this, buy it, or do without it for now? What decided it for you, in cost, time or worth to the business?",
      yes: () => ({ status: "decided" }),
    },
  },
}];

/** The jobs in making software that each need a tool or an agreed way of working. */
export const JOBS = ["keeping-the-code", "testing", "putting-into-use"] as const;
/** The parts of a business that make its software, so what they pay for may be a tool for making it. */
const MAKERS = ["it", "products", "service-delivery"] as const;

export const toolsForTheWork: readonly [Writing, How] = [specOf(writing, E8_5_1_3), {
  title: "Identify, deploy, and support development methodologies and tools",
  parts: {
    [DecisionRecord.id]: {
      named: ["tool-for-keeping-", "tool-for-testing-", "tool-for-putting-"],
      prompt: "The product in the inputs has to be made. The record's id names one job in making it, such as testing. Set a few tools or ways of working for that one job side by side. Where nobody has tried a tool, say so, and do not choose one.",
      // A product that says it is no software needs no tools for making software.
      items: (read) => read(Product).filter((p) => counts(p) && openOr(p, "software", "true")).flatMap((p) => JOBS.map((job) => ({ about: `tool-for-${job}-of-${p.id}`, from: [[Product, [p]], [SpendRegister, read(SpendRegister).filter((c) => counts(c) && openOr(c, "function", ...MAKERS))], rules(read)] }))),
      question: "Which tool or way of working do we use for this job? What decided it, what should be better once it is in use, and on which day do we look whether it was worth it?",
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
