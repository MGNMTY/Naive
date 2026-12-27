// A person's no is kept with its reason (EE-644), as a founder sees it with `naive process`: they say no and name a day, the
// next run tells them what they said and asks nothing again, and they may ask to be asked. Saved answers stand in for a model.
//   node packages/naive/src/interfaces/tests/no-is-kept-by-command-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect } from "effect";
import { runPromise } from "../../core/effect/run.ts";
import { NONE_FOUND } from "../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program.ts";
import { processCommand } from "../cli/process.ts";

for (const k of Object.keys(process.env)) if (/^(MENTURA_|NAIVE_MODEL|CLAUDECODE)/.test(k)) delete process.env[k];
const dir = mkdtempSync(join(tmpdir(), "naive-no-kept-cli-")), saved = join(dir, "answers.json");
for (const [rel, v] of Object.entries({
  "venture.json": { id: "bags", name: "Rosa's bags", parent: null, phase: "discovery", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } },
  "people/people.json": { venture: "bags", mode: "solo", people: [{ id: "rosa-marin", name: "Rosa Marin", role: "founder" }], updated: "2026-12-23" },
  "strategy/problem.json": { id: "problem", statement: "A bag that tears cannot be mended" }, "strategy/icp/commuters.json": { id: "commuters", who: "People who carry a laptop to work" },
  "answers.json": { answers: { identifyCompetitors: ["[]"], noneFound: [JSON.stringify([{
    id: NONE_FOUND, status: "in-review", question: "Who sells this customer something that could replace our bag?",
    searches: [{ query: "hand made canvas laptop bag", where: "https://duckduckgo.com", on: "2026-12-16", results: 0 }],
    findings: [{ id: "none", statement: "Nobody sells a mended canvas bag here", confidence: "low" }], conclusion: "No competitor found", limitations: "Makers who publish no prices are not ruled out",
  }])] } },
})) { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); }

const says = async (...args: readonly string[]): Promise<string> => {
  const heard: string[] = [], was = console.log;
  console.log = (...said: unknown[]) => { heard.push(said.join(" ")); };
  await runPromise(processCommand(dir, args, null).pipe(Effect.asVoid, Effect.catchTag("CannotRun", (e) => Effect.sync(() => { heard.push(e.message); })))).finally(() => { console.log = was; });
  return heard.join("\n");
};
type Listed = { readonly questions: readonly { readonly code: string; readonly asks: { readonly kind: string; readonly record?: { readonly id: string } } }[] };
const codeOf = async (which: (_q: Listed["questions"][number]["asks"]) => boolean): Promise<string | undefined> => (JSON.parse(await says("--json")) as Listed).questions.find((q) => which(q.asks))?.code;
const aboutNobody = () => codeOf((a) => a.record?.id === NONE_FOUND);
const ROSA = ["--by", "Rosa Marin"], GIVEN = ["--fixtures", saved], WHY = "I know of one; it is in Porto";

test("a founder says no and names a day, and the next run tells them so and does not ask again until they want it to", async () => {
  process.env["NAIVE_NOW"] = "2026-06-01T09:00:00.000Z";
  assert.match(await says("1.1.1", ...GIVEN), /naive process no \w+ --by <you>.*--until/);
  const code = (await aboutNobody())!;
  assert.match(await says("yes", code, ...ROSA, "--until", "2026-06-09"), /--until goes with a no/);
  const said = await says("no", code, ...ROSA, "--why", WHY, "--until", "2026-06-09", ...GIVEN);
  assert.doesNotMatch(said, /No competitor was found for this customer/, "the same question at once");
  await says("end", (await codeOf((a) => a.kind === "retry"))!, ...ROSA, ...GIVEN);
  assert.equal((JSON.parse(await says("--json")) as Listed).questions.length, 0, "the run is over");

  process.env["NAIVE_NOW"] = "2026-06-02T09:00:00.000Z";
  const next = await says("1.1.1", ...GIVEN);
  assert.match(next, /Rosa Marin said no to competitors-none-found on 2026-06-01: I know of one; it is in Porto\. It is asked again when .* or on 2026-06-09\./i);
  assert.equal(await aboutNobody(), undefined, "asked again");

  const open = await codeOf(() => true);
  if (open !== undefined) await says("end", open, ...ROSA, ...GIVEN);
  process.env["NAIVE_NOW"] = "2026-06-09T09:00:00.000Z";
  assert.match(await says("1.1.1", ...GIVEN), /2026-06-09 is the day Rosa Marin named/);
  assert.ok(await aboutNobody(), "not asked on the day");
});
