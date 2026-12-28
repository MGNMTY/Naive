// Two processes that lack one record are asked for it once, and either one's question answers it (EE-544). `naive process`
// lists the record once and names every activity that waits. `naive process <id>` shows the same question for its own
// process under a code of its own, and that code is as good as the one in the list. The real 1.1.1 and 1.1.4 on a new
// business, with the command a founder types; no model is reached.
//   node --test packages/naive/src/interfaces/tests/shared-question-test.ts
import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const NAIVE = fileURLToPath(new URL("../cli/naive.ts", import.meta.url)), PERSON = "Test Person", PROBLEM = /The problem is not written down yet/;
/** An address nobody listens on, so an activity that begins says the model is not answering. */
const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_|EXA_)/.test(k))), NAIVE_MODEL_BASE_URL: "http://127.0.0.1:9", NAIVE_MODEL: "a-model" };
const START: Readonly<Record<string, unknown>> = {
  "venture.json": { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } },
  "people/people.json": { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: PERSON, role: "founder" }], updated: "2026-12-25" },
  // What 1.1.4 waits for before it may start: a pre-registration, and a meeting on 1.1.1 that reached its goal.
  "strategy/pre-registration/test-only.json": { id: "test-only", venture: "magnanimity", status: "draft" },
  "operations/meetings/test-only.json": { id: "test-only", workflow: "strategy/1.1.1", status: "closed", outcome: { reached: "yes" } },
};

let dir = "", first = "", second = "";
const naive = (...args: string[]): string => { const r = spawnSync(process.execPath, [NAIVE, "process", ...args, "--venture", dir], { env, encoding: "utf8" }); return r.stdout + r.stderr; };
const questions = (text: string): readonly string[] => text.split(/(?=^Question \w+\. )/m).filter((part) => part.startsWith("Question "));
const codeOf = (text: string, about: RegExp): string => { const q = questions(text).find((part) => about.test(part)); assert.ok(q, `no question about ${String(about)} in:\n${text}`); return /^Question (\w+)\./.exec(q)![1]!; };
const STATED = ["--by", PERSON, "--set", "statement=TEST ONLY problem", "--set", "segment=TEST ONLY segment"];
const problem = (): unknown => {
  const at = readdirSync(dir, { recursive: true, encoding: "utf8" }).find((f) => f.endsWith("problem.json") && !/draft|wants/.test(f));
  return at === undefined ? null : (JSON.parse(readFileSync(join(dir, at), "utf8")) as { statement?: unknown }).statement;
};

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "naive-shared-question-"));
  for (const [rel, v] of Object.entries(START)) { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); }
  first = naive("1.1.1"); second = naive("1.1.4");
});
afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

test("the list asks for the record once and names what waits in both processes", () => {
  const asked = questions(naive()).filter((q) => PROBLEM.test(q));
  assert.equal(asked.length, 1);
  assert.match(asked[0]!, /Identify competitors/); assert.match(asked[0]!, /Define the strategic vision/);
});

for (const [name, shown] of [["the first process", () => first], ["the second process", () => second], ["the list", () => naive()]] as const)
  test(`the code ${name} shows answers it, and neither process asks again`, () => {
    const took = naive("yes", codeOf(shown(), PROBLEM), ...STATED);
    assert.match(took, /Your yes is recorded, Test Person/, took);
    assert.equal(problem(), "TEST ONLY problem");
    for (const after of [naive(), naive("1.1.1"), naive("1.1.4")]) assert.doesNotMatch(after, PROBLEM);
  });

test("an answer given in one process lets the other go on", () => {
  naive("yes", codeOf(second, /The constraints is not written/), "--by", PERSON);
  const took = naive("yes", codeOf(first, PROBLEM), ...STATED);
  assert.match(took, /Your yes is recorded/, took);
  const now = questions(naive()).find((q) => /Establish strategic vision/.test(q) && /AI model/.test(q));
  assert.ok(now, "1.1.4 began its first activity and reached the model, which nobody answers for here");
});

test("not yet, said in the second process, is not put again in the list", () => {
  const later = naive("no", codeOf(second, PROBLEM), "--by", PERSON);
  assert.doesNotMatch(later, /No question/, later);
  assert.match(questions(naive()).find((q) => PROBLEM.test(q)) ?? "", /You said not yet/);
});

test("a code that was answered names nothing afterwards, in either process", () => {
  const codes = [codeOf(first, PROBLEM), codeOf(second, PROBLEM)];
  naive("yes", codes[0]!, ...STATED);
  for (const code of codes) assert.match(naive("yes", code, ...STATED), /No question \w+ waits for an answer/);
});
