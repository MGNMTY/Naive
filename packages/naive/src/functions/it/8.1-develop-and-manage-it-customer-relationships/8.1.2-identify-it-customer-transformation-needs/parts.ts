// What 8.1.2's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Rec } from "../../../../engine/program/program.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Vision } from "../../../../records/types/vision.record.ts";
import type { How, Item } from "../../as-specified.ts";
import { E8_1_2_1, E8_1_2_3 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { AIM, every, inUse, isNeedOfIt, letsIn, said, stands } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

export const needsOfTheBusiness: readonly [Writing, How] = [specOf(writing, E8_1_2_1), {
  title: "Understand business requirements for IT capabilities",
  parts: {
    [Requirement.id]: {
      named: ["systems-for-goal-", "systems-for-capability-"],
      prompt: "Work out the one thing the business most needs its systems to let it do, for the goal in the inputs or to keep the part of the product in the inputs running. Say what must be possible, and never which system to buy. If a service in the inputs already does part of it, ask only for what is still missing. In constrains, IT is written as it, and any other function by its own id.",
      items: (read, f) => {
        // The goals of one function are asked about by the activity that talks to that function's people (8.1.6.2).
        const goals = read(Goal).filter((g) => stands(g) && !said(g, "kind").includes("function")), services = read(Service).filter(inUse);
        // A category only groups what the product does, and a capability with no description says nothing to work from.
        const does = read(ProductCapability).filter((c) => stands(c) && !said(c, "kind").includes("category") && said(c, "summary").length > 0);
        return [
          ...goals.map((g): Item => ({ about: `systems-for-goal-${g.id}`, from: [[Goal, [g]], [Service, services]] })),
          ...does.flatMap((c): readonly Item[] => {
            const serves = goals.filter((g) => letsIn(said(c, "goals[]"), g, every(f, Goal)));
            return serves.length ? [{ about: `systems-for-capability-${c.id}`, from: [[ProductCapability, [c]], [Goal, serves], [Service, services]] }] : [];
          }),
        ];
      },
      question: "Is this what your systems have to let the business do? Put it in your own words, and name the one person who answers for it and may change or drop it.",
    },
  },
}];

/** The business sets one or two lasting aims for its systems, so the two goals with the most needs behind them get one each. */
const MOST_AIMS = 2;
/** The goals a need goes back to, by id. A need may name one measure of a goal, as `goal/measure`. */
const goalsBehind = (need: Rec): readonly string[] => [...new Set(said(need, "derives_from[]").map((x) => x.split("/")[0]!).filter((x) => /^[a-z0-9-]+$/.test(x)))];

export const aimsForSystems: readonly [Writing, How] = [specOf(writing, E8_1_2_3), {
  title: "Develop IT visioning",
  parts: {
    [Goal.id]: {
      named: ["systems-aim"],
      prompt: "Write one lasting aim for the systems of the business: what they should be like years from now, so that the needs in the inputs are met and the vision comes closer. Do not name a product to buy or a project to start. Give two or three signs that would show the aim coming closer, and leave how far each has to move to a person.",
      items: (read) => {
        const needs = read(Requirement).filter(isNeedOfIt), rest: Item["from"] = [[Vision, read(Vision)], [ConfigurationItem, read(ConfigurationItem).filter(inUse)]];
        const goals = [...new Set(needs.flatMap(goalsBehind))].map((id) => [id, needs.filter((r) => goalsBehind(r).includes(id))] as const)
          .toSorted(([a, x], [b, y]) => y.length - x.length || (a < b ? -1 : 1)).slice(0, MOST_AIMS);
        if (goals.length) return goals.map(([id, behind]): Item => ({ about: `${AIM}-for-${id}`, from: [[Requirement, behind], ...rest], settled: { kind: "function", parent: id } }));
        return needs.length ? [{ about: AIM, from: [[Requirement, needs], ...rest], settled: { kind: "function" } }] : [];
      },
      question: "What should your systems be like in the end, by which year, and how far does each sign have to move before you would call it reached? Who answers for getting there?",
    },
  },
}];
