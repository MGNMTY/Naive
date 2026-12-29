// `naive process` as a founder uses it: every question in words, one answer at a time, by flags or at the terminal, on a
// business that finds no competitor and so is asked whether its searches (1.1.1) were enough, with saved answers standing
// in for a model.
//   node packages/naive/src/interfaces/tests/process-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { runPromise } from "../../core/effect/run.ts";
import { goesOnLines } from "../../engine/program/open-runs.ts";
import { fillOf, type Asked } from "../../engine/program/questions.ts";
import type { RunTrace } from "../../engine/program/run.ts";
import { allPrograms } from "../../functions/programs.ts";
import { NONE_FOUND } from "../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program.ts";
import { LEAVE_IT, outcomeText, processCommand, processForAssistant } from "../cli/process.ts";
import { handle } from "../mcp/server.ts";

const NAIVE = fileURLToPath(new URL("../cli/naive.ts", import.meta.url)), DUE = fileURLToPath(new URL("../../engine/due.ts", import.meta.url));
const saved = (answers: Readonly<Record<string, readonly unknown[]>>): string => {
  const at = join(mkdtempSync(join(tmpdir(), "naive-saved-")), "answers.json");
  writeFileSync(at, JSON.stringify({ answers: Object.fromEntries(Object.entries(answers).map(([k, v]) => [k, v.map((x) => JSON.stringify(x))])) }));
  return at;
};
/** What a model would answer when it finds nobody: no competitor, and the searches that show it. */
const NOBODY = saved({ identifyCompetitors: [[]], noneFound: [[{
  id: NONE_FOUND, status: "in-review", question: "Who sells this customer something that could replace our bag?",
  searches: [{ query: "hand made canvas laptop bag", where: "https://duckduckgo.com", on: "2026-12-16", results: 0 }],
  findings: [{ id: "none", statement: "Nobody sells a mended canvas bag here", confidence: "low" }],
  conclusion: "No competitor found", limitations: "Makers who publish no prices are not ruled out",
}]] });

const business = (more: Readonly<Record<string, unknown>> = {}): string => {
  const dir = mkdtempSync(join(tmpdir(), "naive-door-"));
  for (const [rel, v] of Object.entries({
    "venture.json": { id: "bags", name: "Rosa's bags", parent: null, phase: "discovery", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } },
    "people/people.json": { venture: "bags", mode: "solo", people: [{ id: "rosa-marin", name: "Rosa Marin", role: "founder" }], updated: "2026-12-23" },
    ...more,
  })) { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); }
  return dir;
};
/** The two records Strategy's first process starts from. */
const KNOWN = { "strategy/problem.json": { id: "problem", statement: "A bag that tears cannot be mended" }, "strategy/icp/commuters.json": { id: "commuters", who: "People who carry a laptop to work" } };
/** An environment in which no agent acts, no person is named and no model is configured. */
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_MODEL)/.test(k)));
const naive = (dir: string, args: readonly string[], env: Readonly<Record<string, string>> = {}) => {
  const r = spawnSync(process.execPath, [NAIVE, "process", ...args, "--venture", dir], { encoding: "utf8", env: { ...ENV, ...env } });
  return { code: r.status, text: r.stdout + r.stderr };
};
/** The command in this process, which is faster than a new one, with what it said or was refused with, and lines typed at a stand-in terminal. */
const here = async (dir: string, args: readonly string[], typed?: (string | null)[]): Promise<{ readonly refused: boolean; readonly text: string }> => {
  const heard: string[] = [], was = console.log;
  console.log = (...said: unknown[]) => { heard.push(said.join(" ")); };
  const prompt = typed ? (line: string) => Effect.sync(() => { heard.push(line); return typed.shift() ?? null; }) : null;
  const refused = await runPromise(processCommand(dir, args, prompt).pipe(Effect.as(false), Effect.catchTags({ CannotRun: (e) => { heard.push(e.message); return Effect.succeed(true); } }))).finally(() => { console.log = was; });
  return { refused, text: heard.join("\n") };
};
for (const k of Object.keys(process.env)) if (!(k in ENV)) delete process.env[k];
type Listed = { readonly questions: readonly { readonly code: string; readonly asks: { readonly record: { readonly id: string; readonly value: { readonly targets: readonly { readonly id: string; readonly at_least?: number }[] } } } }[] };
const asked = async (dir: string): Promise<Listed["questions"]> => (JSON.parse((await here(dir, ["--json"])).text) as Listed).questions;
const codeFor = async (dir: string, id: string): Promise<string> => (await asked(dir)).find((q) => q.asks.record.id === id)!.code;

test("a founder starts a process, reads its question in words and answers it, by flags alone", async () => {
  const dir = business(KNOWN), rosa = ["--by", "Rosa Marin"];
  assert.match(naive(dir, []).text, /No process asks you anything now/);
  const none = naive(dir, ["1.1.1"]);
  assert.equal(none.code, 5); assert.match(none.text, /AI model.*Not chosen: no model is configured/);
  const ended = await asked(dir);
  assert.equal(naive(dir, ["end", ended[0]!.code, ...rosa]).code, 1, "a founder may end it there and start again once a model is named");

  const begun = naive(dir, ["1.1.1", "--fixtures", NOBODY]);
  assert.equal(begun.code, 5, begun.text);
  assert.match(begun.text, /No competitor was found for this customer/); assert.match(begun.text, /naive process yes \w+ --by <you>/);
  assert.doesNotMatch(begun.text, /confirm\/|1\.1\.1\.\d|N\d|[0-9a-f]{8}-[0-9a-f]{4}/, "no wait name, task id or run id");
  assert.match(spawnSync(process.execPath, [DUE, dir], { encoding: "utf8", env: ENV }).stdout, /1 question waits on you: naive process/);

  const code = await codeFor(dir, NONE_FOUND), yes = ["yes", code, "--fixtures", NOBODY];
  const refused = async (args: readonly string[], why: RegExp) => { const r = await here(dir, args); assert.ok(r.refused, r.text); assert.match(r.text, why); };
  const agent = naive(dir, [...yes, ...rosa], { MENTURA_ACTOR: "agent" });
  assert.equal(agent.code, 2); assert.match(agent.text, /^Not answered: only a person.*\.\n$/);
  await refused(yes, /say who is answering/);
  await refused([...yes, "--by", "Ana"], /Ana is nobody this business knows/);
  await refused([...yes, ...rosa, "--set", "colour=red"], /Nothing is to be filled in here, so colour is not taken/);
  await refused(["retry", code, ...rosa], /answered yes or no/);
  await refused(["yes"], /named by its code/);
  await refused(["1.1.1", "--colour"], /has no --colour/);
  await refused(["9.9.9"], /there is no process 9\.9\.9/i);
  assert.equal(await codeFor(dir, NONE_FOUND), code, "a refused answer leaves the question as it was");

  const took = naive(dir, [...yes, ...rosa]);
  assert.match(took.text, /Your yes is recorded, Rosa Marin/, took.text);
  await refused([...yes, ...rosa], /was answered already/);
});

test("a person who changes what a waiting process read hears which process to carry on", async () => {
  const dir = business(KNOWN);
  await here(dir, ["1.1.1", "--fixtures", NOBODY]);
  assert.deepEqual(await runPromise(goesOnLines(dir)), []);
  writeFileSync(join(dir, "strategy/problem.json"), JSON.stringify({ id: "problem", statement: "A bag that tears is thrown away" }));
  assert.deepEqual(await runPromise(goesOnLines(dir)), ["1.1.1 waited on a question this changed. Carry it on: naive process 1.1.1"]);
});

test("a no is recorded, and a process can be ended at any question it asks", async () => {
  const dir = business(KNOWN);
  await here(dir, ["1.1.1", "--fixtures", NOBODY]);
  const ended = naive(dir, ["end", await codeFor(dir, NONE_FOUND), "--by", "Rosa Marin"]);
  assert.equal(ended.code, 1); assert.match(ended.text, /^Ended: .*Start it again with naive process 1\.1\.1/);
  assert.deepEqual(await asked(dir), []);
  const other = business(KNOWN);
  await here(other, ["1.1.1", "--fixtures", NOBODY]);
  assert.match(naive(other, ["no", await codeFor(other, NONE_FOUND), "--by", "Rosa Marin", "--why", "I know of one", "--fixtures", NOBODY]).text, /^Your no is recorded, Rosa Marin\./);
});

test("a person runs an ended process again from one of its steps, and what still passes is not done again", async () => {
  const dir = business(KNOWN), rosa = ["--by", "Rosa Marin"], given = ["--fixtures", NOBODY];
  await here(dir, ["1.1.1", ...given]);
  await here(dir, ["yes", await codeFor(dir, NONE_FOUND), ...rosa, ...given]);
  const left = await asked(dir);
  const ended = naive(dir, ["end", left[0]!.code, ...rosa]), run = /naive process rerun ([\w-]+)/.exec(ended.text)?.[1] ?? "";
  assert.ok(run, ended.text);
  const refused = async (args: readonly string[], why: RegExp) => { const r = await here(dir, args); assert.ok(r.refused, r.text); assert.match(r.text, why); };
  const steps = await here(dir, ["rerun", run]);
  assert.match(steps.text, /1\.1\.1\.1 {2}Identify competitors\n/); assert.match(steps.text, /1\.1\.1\.4 {2}Identify economic trends, which that run did not finish/);
  await refused(["rerun"], /named by its id/);
  await refused(["rerun", "nobody"], /no finished run nobody/);
  await refused(["rerun", run, "--from", "1.1.1.4"], /say who asks/);
  await refused(["rerun", run, "--from", "1.1.1.4", "--by", "Ana"], /Ana is nobody this business knows/);
  await refused(["rerun", run, "--from", "1.1.1.99", ...rosa], /1\.1\.1 has no step 1\.1\.1\.99/);
  await refused(["rerun", run, "--from", "1.1.1.4", "--for", "x", ...rosa], /takes one finished run/);
  await refused(["1.1.1", "--from", "1.1.1.4"], /--from goes with rerun/);
  const agent = naive(dir, ["rerun", run, "--from", "1.1.1.4", ...rosa], { MENTURA_ACTOR: "agent" });
  assert.equal(agent.code, 2); assert.match(agent.text, /^Not run again: only a person runs one again/);
  await assert.rejects(runPromise(processForAssistant(dir, { process: `rerun ${run}` })), /there is no process/, "an assistant has no way to it");
  const again = naive(dir, ["rerun", run, "--from", "1.1.1.4", ...rosa, ...given]);
  assert.match(again.text, /^Running it again from "Identify economic trends", Rosa Marin\. Taken over as they stand: "Identify competitors"/, again.text);
  await refused(["rerun", run, "--from", "1.1.1.4", ...rosa], /under way already/);
});

test("a process that is done says how to run it again from one of its steps", () => {
  const p = allPrograms.find((x) => x.id === "1.1.1")!, trace = { program: "1.1.1", outcome: "done", lines: [], run: "run-7" } as unknown as RunTrace;
  assert.equal(outcomeText(p, { kind: "ran", trace, recorded: null }, ""), `Done: ${p.title} (1.1.1). To run it again from one of its steps: naive process rerun run-7`);
});

test("a question Naive asked under an older version of the process can only be ended, and says so", async () => {
  const dir = business(KNOWN);
  await here(dir, ["1.1.1", "--fixtures", NOBODY]);
  const runs = join(dir, ".naive/durable-runs");
  for (const f of readdirSync(runs).filter((n) => n.endsWith(".json"))) writeFileSync(join(runs, f), JSON.stringify({ ...(JSON.parse(readFileSync(join(runs, f), "utf8")) as object), version: "older" }));
  const code = await codeFor(dir, NONE_FOUND), rosa = ["--by", "Rosa Marin", "--fixtures", NOBODY];
  const r = naive(dir, ["yes", code, ...rosa]);
  assert.match(r.text, /Naive has changed .*your answer was not taken.*End it/); assert.doesNotMatch(r.text, /is recorded/);
  assert.match(naive(dir, ["end", code, ...rosa]).text, /^Ended/);
});

test("a process that stops part way says so in a sentence, not a stack, and starts again from what it wrote", async () => {
  const dir = business(KNOWN), r = naive(dir, ["1.1.1", "--fixtures", saved({})]);
  assert.equal(r.code, 2); assert.match(r.text, /^1\.1\.1 stopped part way: .*starting it again goes on from there\.\n$/);
  assert.equal(naive(dir, ["1.1.1", "--fixtures", NOBODY]).code, 5);
});

test("at a terminal a slip is asked again, and Enter leaves the question for later", async () => {
  const dir = business(KNOWN);
  await here(dir, ["1.1.1", "--fixtures", NOBODY]);
  const code = await codeFor(dir, NONE_FOUND), later = await here(dir, ["--fixtures", NOBODY], ["maybe", "", null]);
  assert.match(later.text, /Type one of: yes, no, end/); assert.match(later.text, new RegExp(`Question ${code}`));
  assert.equal(await codeFor(dir, NONE_FOUND), code, "the one left for later still waits");
  const { text } = await here(dir, ["--fixtures", NOBODY], ["yes", "Ana", "Rosa Marin", null]);
  assert.match(text, /Ana is nobody this business knows/); assert.match(text, /Your yes is recorded, Rosa Marin/);
});

test("an assistant reads the same question through its connection, prints nothing of its own and cannot answer it", async () => {
  const dir = business(KNOWN); await here(dir, ["1.1.1", "--fixtures", NOBODY]);
  const code = await codeFor(dir, NONE_FOUND), printed: string[] = [], was = console.log;
  console.log = (...said: unknown[]) => { printed.push(said.join(" ")); };
  const ask = (args: Parameters<typeof processForAssistant>[1]) => runPromise(processForAssistant(dir, args).pipe(Effect.catchTag("CannotRun", (e) => Effect.succeed(`refused: ${e.message}`))));
  try {
    assert.match(await ask({}), new RegExp(`naive process yes ${code} --by <you>`));
    assert.match(await ask({ process: "1.1.1" }), new RegExp(`Question ${code}`), "a process already under way shows what it asks");
    for (const process of ["yes", `yes ${code}`, `1.1.1 yes ${code}`, "answers", "--by"]) assert.match(await ask({ process, for: process === "yes" ? code : undefined }), /^refused: there is no process/);
    assert.match(await ask({ for: "bag" }), /^refused: name the process too/);
    assert.match(await ask({ process: "9.9.9" }), /^refused: there is no process 9\.9\.9/);
    const said = (await handle({ id: 1, method: "tools/call", params: { name: "mentura_process", arguments: { venture: "nowhere" } } }))!.result as { isError: boolean };
    assert.equal(said.isError, true);
  } finally { console.log = was; }
  assert.deepEqual(printed, [], "a line of its own would break the connection");
  assert.equal(await codeFor(dir, NONE_FOUND), code, "the question still waits");
  assert.match(LEAVE_IT, /Only they answer/);
});

test("a process that lacks its first records asks for each, says what waits on it and names no file to write by hand", async () => {
  const said = naive(business(), ["1.1.1", "--fixtures", saved({})]);
  assert.equal(said.code, 5);
  assert.match(said.text, /The problem is not written down yet/); assert.match(said.text, /The customer is not written down yet/);
  assert.match(said.text, /Waiting for it: Identify competitors/);
  assert.match(said.text, /What it needs:\n +statement \(needed\): /);
  assert.doesNotMatch(said.text, /--input|1\.1\.1\.|N1/, "no file to write and no activity id");
});

test("words a person types become what the record wants", () => {
  const q: Extract<Asked, { kind: "confirm" }> = { kind: "confirm", text: "", type: "case", schema: null, why: false, fill: ["owner", "targets", "tags"], record: { id: "r", value: { targets: [{ id: "a", n: 1 }, { n: 2 }] } } };
  const fill = (...changes: (readonly [string, string])[]) => fillOf(q, changes);
  assert.deepEqual(fill(["owner", "Rosa"]), { fill: { owner: "Rosa" } });
  assert.deepEqual(fill(["targets.a.n", "4"]), { fill: { targets: [{ id: "a", n: 4 }, { n: 2 }] } });
  assert.deepEqual(fill(["targets.2.n", "5"]), { fill: { targets: [{ id: "a", n: 1 }, { n: 5 }] } });
  assert.deepEqual(fill(["targets.a", ""]), { fill: { targets: [{ n: 2 }] } });
  assert.deepEqual(fill(["tags", "x"], ["tags", "y"]), { fill: { tags: ["x", "y"] } });
  assert.ok("why" in fill(["owner", ""])); assert.ok("why" in fill(["targets.9.n", "1"])); assert.ok("why" in fill(["name", "x"]));
});

test("nothing after the = takes back a field they gave before, and no other whole field", () => {
  const q: Extract<Asked, { kind: "confirm" }> = { kind: "confirm", text: "", type: "case", schema: null, why: false, fill: ["owner", "tags"], record: { id: "r", value: { owner: "Rosa", tags: ["x"] }, gave: ["owner"] } };
  assert.deepEqual(fillOf(q, [["owner", ""], ["tags", "y"]]), { fill: { owner: null, tags: "y" } });
  assert.ok("why" in fillOf(q, [["tags", ""]]));
});

test("a field given twice is a list where the record wants one, and the last one given where it does not", () => {
  const q: Extract<Asked, { kind: "confirm" }> = { kind: "confirm", text: "", type: "support-case", schema: "support-case.schema.json", why: false, fill: ["severity"], record: { id: "r", value: {} } };
  const twice = fillOf(q, [["severity", "P1"], ["severity", "P3"]]);
  assert.deepEqual(twice, { fill: { severity: "P3" } });
  const bad = fillOf(q, [["severity", "P3"], ["severity", "P9"]]);
  assert.ok("why" in bad && /^severity cannot be P9/.test(bad.why), JSON.stringify(bad));
});
