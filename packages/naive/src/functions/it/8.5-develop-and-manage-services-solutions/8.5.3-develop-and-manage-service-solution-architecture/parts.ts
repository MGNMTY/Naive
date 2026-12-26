// What 8.5.3's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import type { How, Item } from "../../as-specified.ts";
import { E8_5_3_1, E8_5_3_2, E8_5_3_4, E8_5_3_5 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { at, counts, isLimit, leftBehind, LIMIT, limitId, mayShare, openOr, planOfMoney } from "../picking.ts";
import { writing } from "./what-it-writes.ts";

/** What takes only so much: a program, a place where programs run or data is kept, an account and a network. A part inside a program, a name and a machine on a desk do not. */
const CARRIES = ["application", "environment", "data-store", "account", "network"] as const;
/** A system the business goes on with: it is in use, and no day is set to switch it off. */
const staying = (c: Rec): boolean => counts(c) && !at(c, "planned_retirement.on").length;

export const limitsOfSystems: readonly [Writing, How] = [specOf(writing, E8_5_3_1), {
  title: "Assess IT application and infrastructure architecture constraints",
  parts: {
    [ConfigurationItem.id]: {
      prompt: "Say the most the system in the inputs can take before it refuses work or gets slower than was promised. Read it from the plan that is paid for or from the promise. Where neither says a figure, leave the limit out.",
      items: (read) => read(ConfigurationItem).filter((c) => staying(c) && openOr(c, "kind", ...CARRIES)).map((c) => ({ about: c.id, from: [
        [ConfigurationItem, [c]],
        [SpendRegister, read(SpendRegister).filter((x) => counts(x) && mayShare(c, x, "connection"))],
        // A promise still being written binds nobody.
        [ServiceLevel, read(ServiceLevel).filter((x) => openOr(x, "status", "approved"))],
      ] })),
    },
  },
}];

type Line = Readonly<Record<string, unknown>>;
/** A record once for each line of one of its lists, holding that line alone, so that what is written from a line sees no other. */
const byLine = (r: Rec, list: string): readonly (readonly [Line, Rec])[] => (Array.isArray(r.value[list]) ? r.value[list] as readonly Line[] : []).map((line) => [line, { ...r, value: { ...r.value, [list]: [line] } }] as const);

export const limitsOfTheBusiness: readonly [Writing, How] = [specOf(writing, E8_5_3_2), {
  title: "Assess business constraints on IT service/solution",
  parts: {
    [Requirement.id]: {
      named: ["limit-"],
      prompt: "The inputs hold one limit of the business: a thing it will not do, or the money it has set aside. Write it as one sentence that must be true of any software the business builds or buys, with the figure where there is one. Name the goals it protects. Do not add a limit of your own. Where the inputs hold no limit, the one that stands has lost its ground: repeat it, and say that nothing sets it any more and its owner can drop it.",
      items: (read, f: Facts) => {
        const goals: Item["from"][number] = [Goal, read(Goal).filter(counts)], money = planOfMoney(read(Budget), f.today);
        const refused = read(Constraints).flatMap((r) => byLine(r, "must_not")).map(([line, one]): Item => ({ about: limitId(String(line["id"])), from: [goals, [Constraints, [one]]] }));
        const called = [...refused, ...(money.length ? [{ about: limitId("on-money"), from: [goals, [Budget, money]] } satisfies Item] : [])];
        return [...called, ...leftBehind(f, Requirement, LIMIT, called).map((r): Item => ({ about: r.id, from: [goals] }))];
      },
      question: "Who may loosen this limit, and by which phase of the business does the software have to keep to it?",
    },
  },
}];

/** Whether one of the ways a question lists rests on a part the business has. */
const usesAPart = (d: Rec, parts: ReadonlySet<string>): boolean => at(d, "candidates[].evidence").some((e) => parts.has(e));
/** Whether an open question is about getting software: it names no other thing it settles, and it lists at most one way so far, or a way to build and a way to buy. */
const getsSoftware = (d: Rec): boolean => {
  const ways = [...at(d, "candidates[].id"), ...at(d, "candidates[].label")], lists = (way: RegExp): boolean => ways.some((w) => way.test(w));
  const few = !at(d, "options").length && at(d, "candidates[].label").length < 2;
  return openOr(d, "decides.record", ConfigurationItem.id) && (few || d.id.startsWith("build-or-buy-") || (lists(/^\s*build\b/i) && lists(/^\s*buy\b/i)));
};
/** The parts a question was held against. */
const offeredIn = (item: Item): ReadonlySet<string> => new Set(item.from.flatMap(([r, rs]) => r.id === ConfigurationItem.id ? rs.map((c) => c.id) : []));

export const partsToUseAgain: readonly [Writing, How] = [specOf(writing, E8_5_3_4), {
  title: "Identify opportunities for IT component reuse",
  parts: {
    [DecisionRecord.id]: {
      prompt: "The question in the inputs asks how to get a piece of software. Add one way to the ones that are there: use a part again that the business already has. Pick the part that covers most of the need, and say what is missing. Where a way rests on a part that is no longer in use, say there that the part is gone and the way can be withdrawn. Do not change the other ways, and do not choose one.",
      items: (read) => {
        const all = read(ConfigurationItem);
        // A question that was answered takes no more ways.
        return read(DecisionRecord).filter((d) => at(d, "status").includes("open") && getsSoftware(d)).flatMap((d): readonly Item[] => {
          // A part that a way rests on and that is going since is shown too, so that the way can say so.
          const parts = all.filter((c) => staying(c) || at(d, "candidates[].evidence").includes(c.id));
          if (!parts.length) return [];
          const needs = read(Requirement).filter((r) => counts(r) && !isLimit(r)), named = needs.filter((r) => d.id === `build-or-buy-${r.id}` || at(d, "requirements[].id").includes(r.id));
          return [{ about: d.id, from: [[DecisionRecord, [d]], [ConfigurationItem, parts], [Requirement, named.length ? named : needs]] }];
        });
      },
      none: "no open question asks how to get software that a part the business has could do",
      // Building and buying stand there before this work begins, so only a way that rests on a part of ours is its own.
      written: (d, item) => usesAPart(d, offeredIn(item)),
      refuse: (d, item) => usesAPart({ id: item.about, value: d }, offeredIn(item)) ? null : `no way names the part to use again; it is one of ${[...offeredIn(item)].join(", ")}`,
    },
  },
}];

const BUILDS = "builds-on-our-systems-";
/** An id made of the words of a role. */
const slug = (words: string): string => words.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const peopleWhoBuild: readonly [Writing, How] = [specOf(writing, E8_5_3_5), {
  title: "Promote adoption of existing service/solution architecture",
  parts: {
    [ProjectStakeholderRegister.id]: {
      // What they stand to gain or lose is for the founder to say, and nobody is on the list without it.
      first: true,
      prompt: "The person in the inputs works beside the founder and builds on the business's systems. Say what they build, change or buy that has to fit the design rules. Pick the two or three rules that touch their work, each with its reason. Where the inputs hold no role for them, say that the plan of the team no longer has them.",
      // A role an agent holds, one nobody holds yet and the founder's own get no entry.
      items: (read, f: Facts) => {
        const rules: Item["from"][number] = [ArchitecturePrinciple, read(ArchitecturePrinciple).filter(counts)];
        const here = read(TeamPlan).flatMap((r) => byLine(r, "roles")).filter(([role]) => role["occupant"] === "person" && role["status"] === "filled" && role["id"] !== "founder").map(([role, one]): Item => ({ about: `${BUILDS}${slug(String(role["id"]))}`, from: [
          [TeamPlan, [one]], rules,
          // A leave that does not say who asked for it is not held against anybody.
          [PolicyException, read(PolicyException).filter((x) => !at(x, "status").includes("cancelled") && at(x, "requested_by").some((who) => who === role["id"] || who === role["name"]))],
        ] }));
        return [...here, ...leftBehind(f, ProjectStakeholderRegister, BUILDS, here).map((r): Item => ({ about: r.id, from: [rules] }))];
      },
      question: "What do you call this person, and what does building to our shared design save or cost them? Do they build to it now, how much say should they have in it, how often do they hear about it, and who talks it over with them?",
    },
  },
}];
