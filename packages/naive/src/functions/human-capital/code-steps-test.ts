// Tests the human-capital function's code steps (each in the folder of the element it serves): each test is run over a business
// in memory (MemoryFs), once where it holds and once where it does not, and once more over the coaching example
// venture on disk, which is the business these rules will meet. It also holds CODE_STEPS to the functions the file
// exports.
//
//   node packages/naive/src/functions/human-capital/code-steps-test.ts

import { Effect } from "effect";
import { fileURLToPath } from "node:url";
import { MemoryFs, NodeFs } from "../../core/effect/fs.ts";
import type { StepContext } from "../../engine/program/code.ts";
import { CODE_STEPS } from "./code-steps.ts";
import * as f0 from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.1-develop-human-resources-strategy/7.1.1.7-communicate-hr-strategies/someone-besides-the-founders.ts";
import * as f1 from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.15-manage-job-families/more-than-two-people.ts";
import * as f2 from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.4-develop-high-performers-leadership-programs/someone-to-lead.ts";
import * as f3 from "./7.1-develop-and-manage-human-resources-hr-planning-policies-and-strategies/7.1.2-develop-and-implement-workforce-planning-policies-and-strategies/7.1.2.8-design-talent-development-program/design-talent-development-program.ts";

const own = { ...f0, ...f1, ...f2, ...f3 };
import { keyOf } from "../../engine/program/code.ts";

const { designTalentDevelopmentProgram, moreThanTwoPeople, someoneBesidesTheFounders, someoneToLead } = own;

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
const on = <A>(files: Record<string, unknown>, e: Effect.Effect<A, unknown, "kernel/Files">): A =>
  Effect.runSync(e.pipe(Effect.provide(MemoryFs(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]))))));
const onDisk = <A>(e: Effect.Effect<A, unknown, "kernel/Files">): A => Effect.runSync(e.pipe(Effect.provide(NodeFs)));
const ctx = (step: string, dir = "/v"): StepContext => ({ dir, workflow: "human-capital/x", run: "r2", step });
const coaching = fileURLToPath(new URL("../../records/examples/coaching/ventures/steadfast", import.meta.url));

const venture = { "/v/venture.json": { id: "v", name: "V", phase: "beachhead", departments: ["strategy", "human-capital"] } };
const people = (...entries: [string, string][]) => ({ "/v/people/people.json": { venture: "v", mode: "team", people: entries.map(([id, role]) => ({ id, name: id, role })) } });
const founder = (id: string) => ({ [`/v/people/founders/${id}.json`]: { id, name: id } });

// ---- 7-1-1 communicate-hr-strategies and 7-1-2 design-talent-development-program share one rule.
const aloneByRecord = on({ ...venture, ...people(["p-1", "founder"]), ...founder("p-1") }, someoneBesidesTheFounders(ctx("communicate-hr-strategies")));
expect("nobody to tell while the only person has a founder record", aloneByRecord.holds === false && /every one of them is a founder/.test(aloneByRecord.why), aloneByRecord);
const aloneByFile = on({ ...venture, "/v/people/people.json": { venture: "v", mode: "solo", people: [{ id: "p-1", name: "F", role: "founder", founder_file: "people/founders/p-1.json" }] } }, someoneBesidesTheFounders(ctx("communicate-hr-strategies")));
expect("a person's founder file marks them a founder too", aloneByFile.holds === false, aloneByFile);
const withStaff = on({ ...venture, ...people(["p-1", "founder"], ["p-2", "coach"]), ...founder("p-1") }, someoneBesidesTheFounders(ctx("communicate-hr-strategies")));
expect("somebody with no founder record is somebody to tell", withStaff.holds && /p-2 \(coach\)/.test(withStaff.why) && !/p-1/.test(withStaff.why), withStaff);
const coachingStaff = onDisk(someoneBesidesTheFounders(ctx("communicate-hr-strategies", coaching)));
expect("the coaching example has somebody besides its founder", coachingStaff.holds && /p-daniel/.test(coachingStaff.why), coachingStaff);
const toDevelop = on({ ...venture, ...people(["p-1", "founder"], ["p-2", "coach"]), ...founder("p-1") }, designTalentDevelopmentProgram(ctx("design-talent-development-program")));
const nobodyToDevelop = on({ ...venture, ...people(["p-1", "founder"]), ...founder("p-1") }, designTalentDevelopmentProgram(ctx("design-talent-development-program")));
expect("design-talent-development-program holds with somebody besides the founders and not while every person is a founder",
  toDevelop.holds && /p-2 \(coach\)/.test(toDevelop.why) && !nobodyToDevelop.holds && /every one of them is a founder/.test(nobodyToDevelop.why), [toDevelop, nobodyToDevelop]);

// ---- 7-1-2 develop-leadership-programs.
const oneOther = { ...venture, ...people(["p-1", "founder"], ["p-2", "coach"]), ...founder("p-1") };
const notYet = on(oneOther, someoneToLead(ctx("develop-leadership-programs")));
expect("one person besides the founders is not two, and no plan holds a lead", notYet.holds === false && /no lead role in the team plan/.test(notYet.why), notYet);
const twoOthers = on({ ...venture, ...people(["p-1", "founder"], ["p-2", "coach"], ["p-3", "coach"]), ...founder("p-1") }, someoneToLead(ctx("develop-leadership-programs")));
expect("two people besides the founders are enough to lead", twoOthers.holds && /2 people besides the founders/.test(twoOthers.why), twoOthers);
const plannedLead = on({ ...oneOther, "/v/people/team-plan.json": { venture: "v", roles: [{ id: "finance-lead", occupant: null, needed_by: "2027-06-01", status: "planned" }, { id: "coach", occupant: null, needed_by: "2027-06-01", status: "planned" }] } }, someoneToLead(ctx("develop-leadership-programs")));
expect("a lead role in the team plan is enough on its own", plannedLead.holds && /finance-lead \(planned\)/.test(plannedLead.why) && !/\bcoach \(/.test(plannedLead.why), plannedLead);
const planElsewhere = on({ ...oneOther, "/v/operations/team-plan.json": { venture: "v", roles: [{ id: "strategy-lead", occupant: null, needed_by: "2027-06-01", status: "planned" }] } }, someoneToLead(ctx("develop-leadership-programs")));
expect("the team plan is read from either place the route serves it", planElsewhere.holds && /strategy-lead/.test(planElsewhere.why), planElsewhere);

// ---- 7-1-2 manage-job-families.
const twoPeople = on({ ...venture, ...people(["p-1", "founder"], ["p-2", "coach"]) }, moreThanTwoPeople(ctx("manage-job-families")));
expect("two people are not a job family", twoPeople.holds === false && /records 2 people/.test(twoPeople.why), twoPeople);
const threePeople = on({ ...venture, ...people(["p-1", "founder"], ["p-2", "coach"], ["p-3", "coach"]) }, moreThanTwoPeople(ctx("manage-job-families")));
expect("three people can be a job family", threePeople.holds && /records 3 people/.test(threePeople.why), threePeople);

// ---- CODE_STEPS runs functions this file exports, each from a human-capital step, and names no step and kind twice.
const exported = new Set<unknown>(Object.values(own).filter((v) => typeof v === "function"));
const keys = CODE_STEPS.map(keyOf);
expect("CODE_STEPS runs only functions human-capital.ts exports, each from a human-capital step, with no step and kind named twice",
  CODE_STEPS.length > 0 && CODE_STEPS.every((c) => exported.has(c.run) && c.from.startsWith("human-capital/")) && new Set(keys).size === keys.length, keys);

console.log(failed ? `${failed} failing` : "all passing");
if (failed) process.exit(1);
