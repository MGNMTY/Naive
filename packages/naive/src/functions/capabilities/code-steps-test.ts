// Tests the capabilities function's code steps (each in the folder of the element it serves): each test is run over a business in
// memory (MemoryFs), once where it holds and once where it does not, and once more over the coaching example venture
// on disk, which is the business these rules will meet. No step of this function carries a code body. It also holds
// CODE_STEPS to the functions the file exports.
//
//   node packages/naive/src/functions/capabilities/code-steps-test.ts

import { Effect } from "effect";
import { fileURLToPath } from "node:url";
import { MemoryFs, NodeFs } from "../../core/effect/fs.ts";
import type { StepContext } from "../../engine/program/code.ts";
import { CODE_STEPS } from "./code-steps.ts";
import * as f0 from "./13.3-manage-enterprise-quality/13.3.4-implement-and-maintain-the-enterprise-quality-management-system-eqms/13.3.4.2-plan-and-deploy-the-eqms-scope-targets-and-goals/processes-with-checks.ts";
import * as f1 from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.3-identify-change-champion-s/more-than-one-person.ts";
import * as f2 from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.4-form-design-team/three-or-more-people.ts";
import * as f3 from "./13.4-manage-change/13.4.1-plan-for-change/13.4.1.9-assess-cultural-context/stale-process.ts";
import * as f4 from "./13.4-manage-change/13.4.1-plan-for-change/what-the-rules-read.ts";
import * as f5 from "./13.5-develop-and-manage-enterprise-wide-knowledge-management-km-capability/13.5.1-develop-km-strategy/13.5.1.2-define-roles-and-accountability-of-core-group-versus-operating-units/three-or-more-functions.ts";

const own = { ...f0, ...f1, ...f2, ...f3, ...f4, ...f5 };
import { keyOf } from "../../engine/program/code.ts";

const { moreThanOnePerson, processesWithChecks, staleProcess, threeOrMoreFunctions, threeOrMorePeople } = own;

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
const on = <A>(files: Record<string, unknown>, e: Effect.Effect<A, unknown, "kernel/Files">): A =>
  Effect.runSync(e.pipe(Effect.provide(MemoryFs(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]))))));
const onDisk = <A>(e: Effect.Effect<A, unknown, "kernel/Files">): A => Effect.runSync(e.pipe(Effect.provide(NodeFs)));
const ctx = (step: string, dir = "/v"): StepContext => ({ dir, workflow: "capabilities/x", run: "r2", step });
const coaching = fileURLToPath(new URL("../../records/examples/coaching/ventures/steadfast", import.meta.url));
const day = (offset: number): string => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);

const venture = (over: Record<string, unknown> = {}) => ({ "/v/venture.json": { id: "v", name: "V", phase: "beachhead", departments: ["strategy", "capabilities"], ...over } });
const proc = (id: string, over: Record<string, unknown> = {}) => ({ id, name: id, purpose: "p", owner: "p-1", trigger: "t", status: "active", last_reviewed: day(-10), steps: [{ id: "s-1", do: "d", control_point: true }], ...over });
const checked = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`/v/capabilities/processes/p-${i}.json`, JSON.stringify(proc(`p-${i}`))]));
const people = (...ids: string[]) => ({ "/v/people/people.json": { venture: "v", mode: "team", people: ids.map((id) => ({ id, name: id, role: "founder" })) } });

// ---- 13-3-4: plan-and-deploy-eqms-scope.
const three = on({ ...venture(), ...checked(3) }, processesWithChecks(ctx("plan-and-deploy-eqms-scope")));
expect("three checked processes are not more than three", three.holds === false && /3 active processes carry a check/.test(three.why), three);
const four = on({ ...venture(), ...checked(4) }, processesWithChecks(ctx("plan-and-deploy-eqms-scope")));
expect("four checked processes are more than three", four.holds && /4 active processes/.test(four.why), four);
const uncheckedOrDraft = on({
  ...venture(),
  ...checked(3),
  "/v/capabilities/processes/draft.json": proc("draft", { status: "draft" }),
  "/v/capabilities/processes/plain.json": proc("plain", { steps: [{ id: "s-1", do: "d" }] }),
}, processesWithChecks(ctx("plan-and-deploy-eqms-scope")));
expect("a draft process and one with no control point do not count", uncheckedOrDraft.holds === false, uncheckedOrDraft);

// ---- 13-5-1: define-core-and-unit-roles.
const twoFunctions = on(venture(), threeOrMoreFunctions(ctx("define-core-and-unit-roles")));
expect("two functions are fewer than three", twoFunctions.holds === false && /runs 2 functions/.test(twoFunctions.why), twoFunctions);
const threeFunctions = on(venture({ departments: ["strategy", "capabilities", "finance"] }), threeOrMoreFunctions(ctx("define-core-and-unit-roles")));
expect("three functions are three or more", threeFunctions.holds && /3 functions/.test(threeFunctions.why), threeFunctions);
const coachingFunctions = onDisk(threeOrMoreFunctions(ctx("define-core-and-unit-roles", coaching)));
expect("the coaching example runs three or more functions", coachingFunctions.holds, coachingFunctions);

// ---- 13-4-1: the people tests.
const alone = on({ ...venture(), ...people("p-1") }, moreThanOnePerson(ctx("identify-change-champions")));
expect("one person is not more than one", alone.holds === false && /records 1 person/.test(alone.why), alone);
const two = on({ ...venture(), ...people("p-1", "p-2") }, moreThanOnePerson(ctx("identify-change-champions")));
expect("two people are more than one", two.holds && /records 2 people/.test(two.why), two);
const twoForATeam = on({ ...venture(), ...people("p-1", "p-2") }, threeOrMorePeople(ctx("form-design-team")));
expect("two people cannot be the work of three", twoForATeam.holds === false && /the work of 3/.test(twoForATeam.why), twoForATeam);
const threePeople = on({ ...venture(), ...people("p-1", "p-2", "p-3") }, threeOrMorePeople(ctx("form-design-team")));
expect("three people can be the work of three", threePeople.holds, threePeople);
const noPeopleRecord = on(venture(), moreThanOnePerson(ctx("identify-change-champions")));
expect("a venture with no people record records no people", noPeopleRecord.holds === false && /records 0 people/.test(noPeopleRecord.why), noPeopleRecord);

// ---- 13-4-1: assess-cultural-context.
const fresh = on({ ...venture(), ...checked(2) }, staleProcess(ctx("assess-cultural-context")));
expect("a catalog reviewed inside two quarters is not stale", fresh.holds === false && /reviewed inside two quarters/.test(fresh.why), fresh);
const old = on({ ...venture(), ...checked(2), "/v/capabilities/processes/old.json": proc("old", { last_reviewed: day(-200) }) }, staleProcess(ctx("assess-cultural-context")));
expect("a process unreviewed for more than two quarters is stale", old.holds && /old \(active, reviewed/.test(old.why), old);
const retired = on({ ...venture(), ...checked(2), "/v/capabilities/processes/gone.json": proc("gone", { status: "retired" }) }, staleProcess(ctx("assess-cultural-context")));
expect("a retired process is stale whatever its review date", retired.holds && /gone \(retired/.test(retired.why), retired);
const neverReviewed = on({ ...venture(), "/v/capabilities/processes/new.json": proc("new", { last_reviewed: null }) }, staleProcess(ctx("assess-cultural-context")));
expect("a process nobody has reviewed is stale", neverReviewed.holds && /reviewed never/.test(neverReviewed.why), neverReviewed);

// ---- CODE_STEPS runs functions this file exports, each from a capabilities step, and names no step and kind twice.
const exported = new Set<unknown>(Object.values(own).filter((v) => typeof v === "function"));
const keys = CODE_STEPS.map(keyOf);
expect("CODE_STEPS runs only functions capabilities.ts exports, each from a capabilities step, with no step and kind named twice",
  CODE_STEPS.length > 0 && CODE_STEPS.every((c) => exported.has(c.run) && c.from.startsWith("capabilities/")) && new Set(keys).size === keys.length, keys);

console.log(failed ? `${failed} failing` : "all passing");
if (failed) process.exit(1);
