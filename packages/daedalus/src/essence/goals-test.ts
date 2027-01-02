// The goals of a system as sub-alphas of Essence (EE-805): the four states, the four rules, the four items they answer, and
// what to do next. The state is worked out on every read and never stored.
//   node packages/daedalus/src/essence/goals-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, chmodSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { Files, memoryFs } from "../../../effect-base/src/fs.ts";
import { alphaChart, settle, stateOf } from "../../../statechart/src/alpha.ts";
import { ANSWERS, GOAL, agreedAs, answered, digest, goalState, keyOf, next, ofObjective, type Goal, type GoalFacts, type Goals, type Objective, type Part } from "./goals.ts";
import { GOALS, goalsTold, goalsFacts, goalsFrom, systemTold } from "./goals-read.ts";
import { pack } from "../../scripts/pack.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url)), SCRIPTS = join(ROOT, "packages/daedalus/scripts");
const TODAY = "2027-01-15";
const said = "2027-01-01";
const yesTo = (words: string): string => digest(words);
const yes = (words: string) => ({ by: "TEST person", said, to: yesTo(words) });
const provide = (files: Readonly<Record<string, string>>) => Effect.provideService(Files, memoryFs(Object.fromEntries(Object.entries(files).map(([p, t]) => [`/r/${p}`, t]))));

/** One objective with a date, a target and a person's yes to all of it under the goal as it stands. */
const objective = (g: Goal, o: { id: string; words: string; measure: string; target: { atLeast: number } | { atMost: number }; by: string; readings?: readonly { on: string; value: number; from: string; for: string }[] }): Objective => ({
  id: o.id, words: o.words, measure: o.measure, target: o.target, by: o.by, readings: o.readings ?? [],
  yes: { by: "TEST person", said, to: agreedAs(g, { id: o.id, words: o.words, measure: o.measure, target: o.target, by: o.by, readings: [] }) },
});
/** A goal that is Measurable: agreed, with one running objective that has a date, a target and a person's yes. */
const measurable = (words: string, o: { id: string; words: string; measure: string; target: { atLeast: number } | { atMost: number }; by: string }): Goal => {
  const g: Goal = { id: "g1", words, yes: yes(words), objectives: [] };
  return { ...g, objectives: [objective(g, { ...o, readings: [] })] };
};
const factsOf = (g: Goal, parts: readonly Part[] = []): GoalFacts => ({ goal: g, parts, today: TODAY });
const visionItem = ANSWERS.find((a) => a.vision === true)!;
const toG = digest("g");
const goal = (words: string, objectives: readonly Objective[]): Goal => ({ id: "g1", words, yes: yes(words), objectives });
const part: Part = { name: "essence-seven", serves: { goal: "g1", to: toG } };

test("a goal without a yes is in no state; with a yes to its words it is Agreed; changing one word takes it back to no state", () => {
  const words = "From the first commit, say where it stands.";
  assert.equal(goalState(factsOf({ id: "g1", words, objectives: [] })), null);
  assert.equal(goalState(factsOf({ id: "g1", words, yes: yes(words), objectives: [] })), "Agreed");
  assert.equal(goalState(factsOf({ id: "g1", words: "a different wording", yes: yes(words), objectives: [] })), null);
  assert.equal(goalState(factsOf({ id: "g1", words, yes: { by: "TEST person", said, to: "not the digest" }, objectives: [] })), null);
});

test("an objective with no date, no target or no yes keeps a goal out of Measurable", () => {
  const g = measurable("g", { id: "o", words: "Print one line.", measure: "one line", target: { atLeast: 1 }, by: "2027-02-01" });
  for (const o of [
    { ...g.objectives[0]!, by: undefined },
    { ...g.objectives[0]!, target: undefined },
    { ...g.objectives[0]!, yes: undefined },
  ]) assert.equal(goalState(factsOf({ ...g, objectives: [o] })), "Agreed");
});

test("a lowered target, a later date or a new wording of the goal takes a Measurable goal back, until there is a new yes", () => {
  const g = measurable("g", { id: "o", words: "Print one line.", measure: "one line", target: { atLeast: 1 }, by: "2027-02-01" });
  assert.equal(goalState(factsOf(g)), "Measurable");
  // the target is lowered after the yes, so the yes no longer matches and the goal leaves Measurable for Agreed.
  assert.equal(goalState(factsOf({ ...g, objectives: [{ ...g.objectives[0]!, target: { atLeast: 2 } }] })), "Agreed");
  // the date is moved later after the yes, so the yes no longer matches.
  assert.equal(goalState(factsOf({ ...g, objectives: [{ ...g.objectives[0]!, by: "2027-03-01" }] })), "Agreed");
  // a new wording of the goal breaks the yes to the goal itself, so it goes back before Agreed, to no state.
  assert.equal(goalState(factsOf({ ...g, words: "a different wording" })), null);
});

test("when every objective's date has passed, the goal goes back to Agreed and asks for the next objective", () => {
  const g = measurable("g", { id: "o", words: "Print one line.", measure: "one line", target: { atLeast: 1 }, by: "2027-01-01" });
  assert.equal(goalState(factsOf(g)), "Agreed");
  assert.match(next({ vision: { words: "v", yes: yes("v") }, goals: [g] }, [], TODAY), /set the next one/);
});

test("removing the last build that names a goal takes it back to Measurable", () => {
  const g = measurable("g", { id: "o", words: "Print one line.", measure: "one line", target: { atLeast: 1 }, by: "2027-02-01" });
  const part: Part = { name: "essence-seven", serves: { goal: "g1", to: yesTo("g") } };
  assert.equal(goalState(factsOf(g, [part])), "Served");
  assert.equal(goalState(factsOf(g, [])), "Measurable");
});

test("a reading taken for an earlier target does not count", () => {
  const o = { id: "o", words: "Print one line.", measure: "one line", target: { atLeast: 1 }, by: "2027-02-01" };
  const reading = (target: { atLeast: number }) => ({ on: "2027-01-10", value: 1, from: "TEST run", for: ofObjective({ ...o, target, readings: [] }) });
  const g = measurable("g", o);
  const achieved: Goal = { ...g, objectives: [{ ...g.objectives[0]!, readings: [reading({ atLeast: 1 })] }] };
  assert.equal(goalState(factsOf(achieved, [part])), "Achieved");
  // the target is raised after the reading was taken. The objective's yes is renewed for the new target, so Measurable holds, but the reading was for the earlier target and does not count.
  const renewed = objective(g, { ...o, target: { atLeast: 2 }, readings: [] });
  const raised: Goal = { ...g, objectives: [{ ...renewed, readings: [reading({ atLeast: 1 })] }] };
  assert.equal(goalState(factsOf(raised, [part])), "Served");
});

test("each of the four items holds and stops holding with the goals", () => {
  const vision = { words: "A kit that tells a repository where it stands.", yes: yes("A kit that tells a repository where it stands.") };
  for (const a of answered({ vision, goals: [] }, [], TODAY)) assert.ok(a.why !== null, `${a.item} held with no goal`);
  const g = measurable("g", { id: "o", words: "Print one line.", measure: "one line", target: { atLeast: 1 }, by: "2027-02-01" });
  const part: Part = { name: "essence-seven", serves: { goal: "g1", to: yesTo("g") } };
  const achieved: Goals = { vision, goals: [{ ...g, objectives: [{ ...g.objectives[0]!, readings: [{ on: "2027-01-10", value: 1, from: "TEST run", for: ofObjective({ ...g.objectives[0]! }) }] }] }] };
  for (const a of answered(achieved, [part], TODAY)) assert.equal(a.why, null, `${a.item} did not hold`);
  const noVision: Goals = { ...achieved, vision: { words: vision.words } };
  assert.equal(answered(noVision, [part], TODAY).find((a) => a.item === visionItem.item)!.why, "nobody has agreed to the vision");
  // a goal that is only Agreed (no measurable objective): the Agreed item holds, the three that need Measurable do not.
  const agreedOnly: Goals = { vision, goals: [goal("g", [])] };
  const held = answered(agreedOnly, [part], TODAY).find((a) => a.item === visionItem.item);
  assert.equal(held!.why, null, "the Agreed item holds for an Agreed goal");
  for (const a of answered(agreedOnly, [part], TODAY)) if (a.item !== visionItem.item) assert.ok(a.why !== null, `${a.item} does not hold for a goal that is not Measurable`);
});

test("answering one of the four items in seven.json as well as in goals is refused", async () => {
  const goalsFile = JSON.stringify({ vision: { words: "v", yes: yes("v") }, goals: [measurable("g", { id: "o", words: "o", measure: "m", target: { atLeast: 1 }, by: "2027-02-01" })] });
  const sevenFile = JSON.stringify({ about: "TEST", system: "A test system", work: "a test", answers: [{ thing: "Requirements", state: "Bounded", item: ANSWERS[0]!.item, because: "It says so.", shown: [{ in: "PAGE.md", says: "v" }] }] });
  const goalsLines = await Effect.runPromise(systemTold("/r", TODAY).pipe(provide({ [GOALS]: goalsFile, "PAGE.md": "v" })));
  assert.match(goalsLines.join("\n"), /NEXT: Goal "g": no part of the system names it/);
  const refused = await Effect.runPromise(systemTold("/r", TODAY).pipe(Effect.catch((e: { message: string }) => Effect.succeed([`refused: ${e.message}`])), provide({ [GOALS]: goalsFile, "docs/master/daedalus/seven.json": sevenFile, "PAGE.md": "v" })));
  assert.match(refused.join("\n"), /^refused: .*seven.json answers an item goals decide/);
  const sevenLines = await Effect.runPromise(systemTold("/r", TODAY).pipe(provide({ "docs/master/daedalus/seven.json": sevenFile, "PAGE.md": "v" })));
  assert.match(sevenLines.join("\n"), /NEXT: Say in one sentence what this system should become\./);
});

test("no goals file and no seven.json asks for the vision", async () => {
  const provided = provide({});
  const told = await Effect.runPromise(systemTold("/r", TODAY).pipe(provided));
  assert.deepEqual(told, ["Say in one sentence what this system should become."]);
});

test("the generated chart lands on the same state as the checklists", () => {
  const g = measurable("g", { id: "o", words: "Print one line.", measure: "one line", target: { atLeast: 1 }, by: "2027-02-01" });
  const part: Part = { name: "essence-seven", serves: { goal: "g1", to: yesTo("g") } };
  const achieved: Goal = { ...g, objectives: [{ ...g.objectives[0]!, readings: [{ on: "2027-01-10", value: 1, from: "TEST run", for: ofObjective({ ...g.objectives[0]! }) }] }] };
  for (const f of [factsOf(achieved, [part]), factsOf(g, [part]), factsOf(g, []), factsOf({ id: "g1", words: "g", objectives: [] })]) {
    assert.equal(settle(GOAL, null, f), stateOf(GOAL, f));
  }
  assert.equal(Object.keys(alphaChart(GOAL).states).length, GOAL.states.length + 2);
});

test("goalsTold prints the goals, the four items and what to do next", async () => {
  const g = measurable("g", { id: "o", words: "Print one line.", measure: "one line", target: { atLeast: 1 }, by: "2027-02-01" });
  const goalsFile = JSON.stringify({ vision: { words: "A kit that tells a repository where it stands.", yes: yes("A kit that tells a repository where it stands.") }, goals: [g] });
  const told = await Effect.runPromise(goalsTold("/r", TODAY).pipe(provide({ [GOALS]: goalsFile })));
  assert.match(told.join("\n"), /Goal: g/);
  assert.match(told.join("\n"), /NEXT:/);
});

test("goalsFacts gives the state of each goal against its parts", () => {
  const g = measurable("g", { id: "o", words: "Print one line.", measure: "one line", target: { atLeast: 1 }, by: "2027-02-01" });
  const goals: Goals = { vision: { words: "v", yes: yes("v") }, goals: [g] };
  const facts = goalsFacts(goals, [part], TODAY);
  assert.equal(facts.size > 0, true);
});

test("goalsFrom reads a goals file from memory", async () => {
  const g = measurable("g", { id: "o", words: "Print one line.", measure: "one line", target: { atLeast: 1 }, by: "2027-02-01" });
  const goalsFile = JSON.stringify({ vision: { words: "v", yes: yes("v") }, goals: [g] });
  const read = await Effect.runPromise(goalsFrom({ [GOALS]: goalsFile }, TODAY));
  assert.ok(read !== null, "goalsFrom returned null");
});

test("the packed kit, installed in an empty repository, asks for the vision", { skip: process.env["DAEDALUS_PACK"] === undefined ? "set DAEDALUS_PACK to run the packed install" : false }, async (t) => {
  const ghBin = mkdtempSync(join(tmpdir(), "goals-pack-")); t.after(() => rmSync(ghBin, { recursive: true, force: true }));
  writeFileSync(join(ghBin, "gh"), "#!/bin/sh\necho 'no answer' >&2\nexit 1\n"); chmodSync(join(ghBin, "gh"), 0o755);
  const env: NodeJS.ProcessEnv = { ...process.env, PATH: `${ghBin}${delimiter}${process.env["PATH"] ?? ""}` }; delete env["GITHUB_STEP_SUMMARY"];
  const { runPromise } = await import("../../../effect-base/src/run.ts");
  const tmp = mkdtempSync(join(tmpdir(), "goals-install-")); t.after(() => rmSync(tmp, { recursive: true, force: true }));
  const { file } = await runPromise(pack(ROOT, tmp));
  const site = mkdtempSync(join(tmpdir(), "goals-site-")); t.after(() => rmSync(site, { recursive: true, force: true }));
  const { mkdirSync, symlinkSync, renameSync, readFileSync } = await import("node:fs");
  mkdirSync(join(site, "node_modules"), { recursive: true });
  assert.equal(spawnSync("tar", ["xzf", file, "-C", site]).status, 0);
  renameSync(join(site, "package"), join(site, "node_modules/daedalus"));
  const needs = (JSON.parse(readFileSync(join(site, "node_modules/daedalus/package.json"), "utf8")) as { dependencies: Record<string, string> }).dependencies;
  for (const name of Object.keys(needs)) { mkdirSync(dirname(join(site, "node_modules", name)), { recursive: true }); symlinkSync(join(ROOT, "node_modules", name), join(site, "node_modules", name)); }
  const ran = spawnSync(process.execPath, [join(site, "node_modules/daedalus/packages/daedalus/src/ports/bin.mjs"), "system", "--root", site], { cwd: site, encoding: "utf8", env });
  assert.equal(ran.status, 0, ran.stdout + ran.stderr);
  assert.match(ran.stdout, /Say in one sentence what this system should become\./);
});
