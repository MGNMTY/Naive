// What a run lacks, and how it reaches a person (docs/master/B8-inputs-import-fail-request/what-a-run-lacks.md, EE-544).
// Every test starts the real process 1.1.1 on a new business with the command a founder types, and the model is asked
// over a real connection: to an address nobody listens on, or to a far side that turns the call down. No answer of a
// model is made up here, because these rules are about failing. Naive's own search comes before the model (EE-547), so a
// far side in this file answers it with one page marked TEST ONLY, and no test here calls a real search service.
//   node packages/naive/src/interfaces/tests/process-lacks-test.ts
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runPromise } from "../../core/effect/run.ts";
import { processForAssistant } from "../cli/process.ts";

const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
const NAIVE = at("../cli/naive.ts"), BLOCKED = at("../../engine/prerequisites.ts"), PERSON = "Test Person";
const ENV = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(MENTURA_|NAIVE_|EXA_)/.test(k)));
for (const k of Object.keys(process.env)) if (!(k in ENV)) delete process.env[k];

/** Magnanimity on its first day: it exists, one test person is in it, and it has no record yet. */
const business = (more: Readonly<Record<string, unknown>> = {}): string => {
  const dir = mkdtempSync(join(tmpdir(), "naive-lacks-"));
  for (const [rel, v] of Object.entries({
    "venture.json": { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: "self", status: "active", departments: ["strategy"], layers: { purpose: true, knowledge: true, operations: true, evidence: true } },
    "people/people.json": { venture: "magnanimity", mode: "solo", people: [{ id: "test-person", name: PERSON, role: "founder" }], updated: "2026-12-25" },
    ...more,
  })) { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); }
  return dir;
};
const STATED = { "strategy/problem.json": { venture: "magnanimity", statement: "TEST ONLY problem", segment: "TEST ONLY segment", evidence: [] }, "strategy/icp/test-only.json": { id: "test-only", who: "TEST ONLY customer" } };

type Ran = { readonly code: number | null; readonly text: string };
const run = (file: string, args: readonly string[], env: Readonly<Record<string, string>> = {}): Promise<Ran> => new Promise((done) => {
  const child = spawn(process.execPath, [file, ...args], { env: { ...ENV, ...env } }), heard: string[] = [];
  for (const s of [child.stdout, child.stderr]) s.setEncoding("utf8").on("data", (x: string) => heard.push(x));
  child.on("close", (code) => { done({ code, text: heard.join("") }); });
});
const naive = (dir: string, args: readonly string[], env: Readonly<Record<string, string>> = {}): Promise<Ran> => run(NAIVE, ["process", ...args, "--venture", dir], env);
/** An address nobody listens on, so a call that should not go out is seen when it does. */
const NOWHERE = { NAIVE_MODEL_BASE_URL: "http://127.0.0.1:9", NAIVE_MODEL: "a-model" };
/** The question about a record or a tool, by its code. */
const codeOf = (text: string, about: RegExp): string => {
  const q = text.split(/(?=Question \w+\. )/).find((part) => part.startsWith("Question ") && about.test(part));
  assert.ok(q, `no question about ${String(about)} in:\n${text}`);
  return /^Question (\w+)\./.exec(q)![1]!;
};
const read = (dir: string, rel: string): Record<string, unknown> => JSON.parse(readFileSync(join(dir, rel), "utf8")) as Record<string, unknown>;
const kept = (dir: string, rel: string): string => { const found = readdirSync(dir, { recursive: true, encoding: "utf8" }).find((f) => f.endsWith(rel) && !f.includes("draft")); assert.ok(found, `${rel} is not in ${dir}`); return found; };

/** A far side that answers every call the same way, and counts them. */
const farSide = async (status: number, body: (_key: string) => string): Promise<{ readonly env: Readonly<Record<string, string>>; readonly calls: () => number; readonly server: Server }> => {
  let calls = 0;
  const server = createServer((req, res) => { calls++; res.writeHead(status, { "content-type": "application/json" }); res.end(body((req.headers.authorization ?? "").replace("Bearer ", ""))); });
  await new Promise<void>((up) => { server.listen(0, "127.0.0.1", up); });
  return { env: { NAIVE_MODEL_BASE_URL: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, NAIVE_MODEL: "a-model" }, calls: () => calls, server };
};

const FOUND = { requestId: "test-only-request", results: [{ url: "http://127.0.0.1:9/test-only-rival", title: "TEST ONLY rival", highlights: ["TEST ONLY words on the page"] }] };
let search: Awaited<ReturnType<typeof farSide>>;
before(async () => { search = await farSide(200, () => JSON.stringify(FOUND)); ENV["NAIVE_SEARCH_BASE_URL"] = search.env["NAIVE_MODEL_BASE_URL"]; });
after(() => { search.server.close(); });

// Each case has its own folder and its own process, so they run side by side.
describe("what a run lacks", { concurrency: 3 }, () => {
  test("RL-1, RL-3, RL-7: an empty business is asked for each record nobody makes, one request is open for each, and the run waits", async () => {
    const dir = business(), r = await naive(dir, ["1.1.1"], NOWHERE);
    assert.equal(r.code, 5, r.text);
    for (const about of [/The problem is not written/, /The customer is not written/, /customer interview is not written/i, /The industry is not written/]) codeOf(r.text, about);
    for (const wants of ["validation-problem", "icp"]) {
      const request = read(dir, kept(dir, `requests/wants-${wants}.json`));
      assert.equal(request["status"], "requested"); assert.equal(request["wants"], wants);
      const named = (request["basis"] as string[]).map((b) => b.split("@")[0]).toSorted();
      assert.deepEqual(named, wants === "icp" ? ["1.1.1.1", "1.1.1.4", "1.1.1.5"] : ["1.1.1.1", "1.1.1.4"], "it names every element that waits");
    }
    assert.doesNotMatch(r.text, /cannot go further|Stopped|--input/, "nobody is told to write a file by hand");
    const again = await naive(dir, ["1.1.1"], NOWHERE);
    assert.equal(codeOf(again.text, /The problem is not written/), codeOf(r.text, /The problem is not written/), "starting it again asks the same question");
    const log = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => /workflow-runs|run-log/.test(f) && f.endsWith("l")).map((f) => readFileSync(join(dir, f), "utf8")).join("");
    assert.doesNotMatch(log, /"outcome":\s*"(failed|done)"/, "a run that waits is not logged as failed or done");
  });

  test("RL-4: the terminal and the harness ask in the same words: what is missing, who waits, and each field in plain words", async () => {
    const dir = business(), r = await naive(dir, ["1.1.1"], NOWHERE);
    assert.match(r.text, /statement \(needed\): The problem in the words of the people who have it/);
    assert.match(r.text, /who \(needed\): Who they are, specifically enough to find ten of them/);
    assert.match(r.text, /Identify competitors/);
    const harness = await runPromise(processForAssistant(dir, {})), problem = (t: string): string => t.split(/(?=Question \w+\. )/).find((q) => /The problem is not written/.test(q))!.trim();
    assert.ok(harness.includes(problem(r.text)), `the harness says:\n${harness}`);
  });

  test("RL-5, RL-6: a person's answer is written as theirs, closes the request and the run goes on; an agent's is refused", async () => {
    const dir = business(), first = await naive(dir, ["1.1.1"], NOWHERE);
    const says = ["yes", codeOf(first.text, /The problem is not written/), "--by", PERSON, "--set", "statement=TEST ONLY problem", "--set", "segment=TEST ONLY segment"];
    const agent = await naive(dir, says, { ...NOWHERE, MENTURA_ACTOR: "agent" });
    assert.equal(agent.code, 2, agent.text); assert.match(agent.text, /only a person/);
    const less = await naive(dir, says.slice(0, 6), NOWHERE);
    assert.match(less.text, /segment/, "what is still needed is said");
    const took = await naive(dir, ["yes", codeOf((await naive(dir, [], NOWHERE)).text, /The problem is not written/), ...says.slice(2)], NOWHERE);
    assert.match(took.text, /Your yes is recorded, Test Person/, took.text);
    assert.equal(read(dir, kept(dir, "problem.json"))["statement"], "TEST ONLY problem");
    assert.equal(read(dir, kept(dir, "requests/wants-validation-problem.json"))["status"], "approved");
    const log = readFileSync(join(dir, kept(dir, "provenance.jsonl")), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Record<string, unknown>);
    const wrote = log.findLast((l) => String(l["route"]).endsWith("strategy/problem"));
    assert.match(JSON.stringify(wrote), /"actor":"person"|Test Person/, "the record is the person's");
    // With the customer too, the first element starts by itself and reaches the model, which nobody answers for here.
    const on = await naive(dir, ["yes", codeOf((await naive(dir, [], NOWHERE)).text, /The customer is not written/), "--by", PERSON, "--set", "who=TEST ONLY customer"], NOWHERE);
    assert.match(on.text, /not answering/i, on.text);
  });

  test("RL-8: naive blocked names the records that are missing", async () => {
    const r = await run(BLOCKED, [business()]);
    const line = r.text.split("\n").find((l) => l.includes("strategy/1.1.1 "));
    assert.ok(line, r.text);
    assert.match(line, /^blocked/); assert.match(line, /strategy\/problem/); assert.match(line, /strategy\/icp/);
  });

  test("RL-13: not yet leaves the question open without putting it again, and the others are still asked", async () => {
    const dir = business(), first = await naive(dir, ["1.1.1"], NOWHERE);
    const later = await naive(dir, ["no", codeOf(first.text, /customer interview is not written/i), "--by", PERSON], NOWHERE);
    assert.equal(later.code, 5, later.text);
    const now = await naive(dir, [], NOWHERE);
    assert.match(now.text, /You said not yet.*customer interview/is, now.text);
    codeOf(now.text, /The problem is not written/);
    const why = await naive(dir, ["yes", codeOf(now.text, /The problem is not written/), "--by", PERSON, "--set", "statement=TEST ONLY problem", "--set", "segment=TEST ONLY segment"], NOWHERE);
    assert.match(why.text, /Your yes is recorded/, why.text);
  });

  test("RL-10: with no model named, the task does not begin and the question says none is chosen", async () => {
    const dir = business(STATED), r = await naive(dir, ["1.1.1"]);
    assert.equal(r.code, 5, r.text);
    const code = codeOf(r.text, /AI model/i);
    assert.match(r.text, /Not chosen/i); assert.match(r.text, /NAIVE_MODEL_BASE_URL/);
    codeOf(r.text, /The industry is not written/);
    const still = await naive(dir, ["yes", code, "--by", PERSON]);
    assert.match(still.text, /Not chosen/i, "saying it is done does not make it so");
  });

  test("RL-10, RL-12, RL-14: a key the far side does not take is a question that gives its words and no part of the key, asked for once", async () => {
    const key = "test-0123456789abcdef-key", far = await farSide(401, (k) => JSON.stringify({ error: { message: `Incorrect API key provided: ${k.slice(0, 9)}****${k.slice(-4)}. It was ${k}` } }));
    try {
      const dir = business(STATED), env = { ...far.env, NAIVE_MODEL_KEY: key }, r = await naive(dir, ["1.1.1"], env);
      assert.equal(r.code, 5, r.text);
      codeOf(r.text, /AI model/i);
      assert.match(r.text, /Not signed in/i); assert.match(r.text, /NAIVE_MODEL_KEY/); assert.match(r.text, /Incorrect API key provided/);
      assert.equal(far.calls(), 1, "the call is not repeated");
      await naive(dir, ["1.1.1"], env); await naive(dir, [], env);
      assert.equal(far.calls(), 1, "looking again calls nobody");
      const all = [r.text, ...readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => existsSync(join(dir, f)) && /\.(jsonl?|md)$/.test(f)).map((f) => readFileSync(join(dir, f), "utf8"))].join("\n");
      for (const part of [key, key.slice(0, 9), key.slice(-4)]) assert.ok(!all.includes(part), `it holds ${part.length} characters of the key`);
      await naive(dir, ["yes", codeOf(r.text, /AI model/i), "--by", PERSON], env);
      assert.equal(far.calls(), 2, "it is called again once a person says it is fixed");
    } finally { far.server.close(); }
  });

  test("a run a person ends says what it asked of a model and never got", async () => {
    const far = await farSide(503, () => JSON.stringify({ error: { message: "overloaded" } }));
    try {
      const dir = business(STATED), r = await naive(dir, ["1.1.1"], far.env);
      assert.doesNotMatch(r.text, /tokens|got no answer/, "a question comes alone");
      const over = await naive(dir, ["end", codeOf(r.text, /AI model/i), "--by", PERSON], far.env);
      assert.match(over.text, new RegExp(`Ended[^]*${far.calls()} requests? got no answer, and what (it|they) used is unknown`));
    } finally { far.server.close(); }
  });

  test("RL-11: the tool is read again right before each call, so one that was taken away since is never called", async () => {
    const far = await farSide(401, () => JSON.stringify({ error: { message: "no" } }));
    try {
      const dir = business(STATED), none = await naive(dir, ["1.1.1"]);
      assert.equal(far.calls(), 0);
      const named = await naive(dir, ["yes", codeOf(none.text, /AI model/i), "--by", PERSON], far.env);
      assert.match(named.text, /Not signed in/i); assert.equal(far.calls(), 1, "it is called once it is named");
      const gone = await naive(dir, ["yes", codeOf(named.text, /AI model/i), "--by", PERSON]);
      assert.match(gone.text, /Not chosen/i, gone.text); assert.equal(far.calls(), 1, "and not once its name is gone");
    } finally { far.server.close(); }
  });

  test("RL-10: a far side that turns the call down, and one that is not there, are told apart", async () => {
    const far = await farSide(403, () => JSON.stringify({ error: { message: "This account may not use this model" } }));
    try {
      const [refused, gone] = await Promise.all([naive(business(STATED), ["1.1.1"], far.env), naive(business(STATED), ["1.1.1"], NOWHERE)]);
      assert.match(refused.text, /Refused/i); assert.match(refused.text, /This account may not use this model/);
      assert.match(gone.text, /Not answering/i, gone.text);
      for (const r of [refused, gone]) { assert.equal(r.code, 5, r.text); assert.doesNotMatch(r.text, /stopped part way/); }
    } finally { far.server.close(); }
  });
});
