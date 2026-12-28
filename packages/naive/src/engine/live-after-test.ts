#!/usr/bin/env node
// Strategy's documents may be drafted at any time, and only going live waits for the test plan, the pre-registration of
// EE-220 (EE-700). Only Strategy's wait, so no process of another function does (EE-714). Played on a business in a folder,
// through the router and the command a founder types. Every value in it is a test value.
//
//   node packages/naive/src/engine/live-after-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call } from "../router/router.ts";
import { allFlows, prerequisitesOf } from "./prerequisites.ts";

let pass = 0, fail = 0;
const expect = (name: string, ok: boolean, saw: unknown = ""): void => {
  if (ok) { pass += 1; console.log(`pass  ${name}`); } else { fail += 1; console.log(`FAIL  ${name}  ${JSON.stringify(saw).slice(0, 400)}`); }
};

const ws = mkdtempSync(join(tmpdir(), "live-after-"));
const CLI = new URL("../interfaces/cli/naive.ts", import.meta.url).pathname;
/** A business in a folder, with the functions it has switched on. */
const business = (id: string, departments: readonly string[]): string => {
  const dir = join(ws, id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id, name: "TEST business", type: "software-startup", parent: null, owner: "self", status: "active", layers: {}, phase: "discovery", departments }));
  return dir;
};
type Written = { ok: boolean; error?: string; gate_rule?: string; result?: { draft?: boolean; written?: string } };
const write = async (venture: string, route: string, input: unknown, by: "person" | "agent", more: Record<string, unknown> = {}): Promise<Written> =>
  await call({ venture, workspace: ws, route, action: "write", ...(by === "person" ? { actor: "person" as const } : { actor_id: "strategy-agent" }), input, ...(Object.keys(more).length ? { provenance: more } : {}) }) as Written;
const naive = (dir: string, ...args: string[]) => { const r = spawnSync(process.execPath, [CLI, ...args], { cwd: dir, encoding: "utf8", env: { ...process.env, MENTURA_WORKSPACE: ws } }); return { status: r.status, out: r.stdout + r.stderr }; };
const lines = (dir: string): { route?: string; override?: { by?: string; why?: string } }[] =>
  readFileSync(join(dir, ".naive/provenance.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));

const plan = {
  id: "first", status: "draft",
  thesis: { statement: "TEST thesis", falsified_if: "TEST result" },
  assumptions: [{ id: "a", statement: "TEST assumption", criticality: "high", uncertainty: "high", measures: ["m"] }],
  method: { who: "TEST people", how_many: 1, recruitment: "TEST", asked_or_observed: "TEST" },
  measures: [{ id: "m", statement: "TEST measure", threshold: { operator: ">=", value: 1, unit: "TEST", set_by: "TEST person" }, judged_by: "2027-01-31" }],
  exclusions: [{ statement: "TEST", why: "TEST" }],
  on_pass: { action: "persevere", what: "TEST" }, on_fail: { action: "pivot", what: "TEST" },
};

try {
  const dir = business("v", ["strategy", "it"]);

  // 1. No process waits for the plan, Strategy's or another function's.
  const shut = [...allFlows().keys()].filter((id) => !prerequisitesOf(dir, id).met);
  expect("every process Naive ships starts without a test plan", shut.length === 0, shut);
  const says = [...allFlows()].filter(([, w]) => (w.requires?.records ?? []).some((r) => r.startsWith("strategy/pre-registration"))).map(([id]) => id);
  expect("and none names the test plan as something the whole process waits for", says.length === 0, says);

  // 2. The list that a folder and Postgres both read.
  const listed = await import("./live-after.ts" as string).then((m: { LIVE_AFTER?: Readonly<Record<string, { after: string; decision: string; says: string }>> }) => m.LIVE_AFTER ?? {}, () => ({}));
  const names = Object.keys(listed).sort();
  expect("the record types that wait are the strategy documents", JSON.stringify(names) === JSON.stringify(["business-model", "mission", "strategic-initiative", "swot", "value-proposition", "values", "vision"]), names);
  expect("and each waits for the pre-registration, by the decision that says so", names.length > 0 && Object.values(listed).every((w) => w.after === "strategy/pre-registration" && w.decision === "EE-700" && w.says.length > 0), listed);

  // 3. A draft may be written at any time; an AI never makes one of these live before the plan.
  const vision = { statement: "TEST vision" };
  const drafted = await write("v", "strategy/vision", vision, "agent");
  expect("an agent drafts the vision before there is a plan", drafted.ok && drafted.result?.draft === true && existsSync(join(dir, "_drafts")), drafted);
  const swot = await write("v", "strategy/swot", { strengths: [] }, "agent", { confidence: 1 });
  expect("a document that no decision class holds waits as a draft too", swot.ok && swot.result?.draft === true && !existsSync(join(dir, "strategy/swot.json")), swot);
  const passed = await write("v", "strategy/value-proposition", { statement: "TEST value" }, "agent", { override: { by: "TEST person", why: "TEST reason" } });
  expect("an agent that names an override still only drafts", passed.ok && passed.result?.draft === true && !existsSync(join(dir, "strategy/value-proposition.json")), passed);

  // 4. The person's yes is what waits, and it says why.
  const early = naive(dir, "accept", "strategy/vision", "--by", "TEST person", "--confirm", "strategy/vision");
  expect("a person's yes is refused until there is a plan, and says that the test plan is missing", early.status !== 0 && /test plan/.test(early.out) && /pre-registration/.test(early.out) && !existsSync(join(dir, "strategy/vision.json")), early.out);
  const typed = await write("v", "strategy/mission", { statement: "TEST mission" }, "person");
  expect("a mission a person types in waits the same way", !typed.ok && /test plan/.test(typed.error ?? "") && !existsSync(join(dir, "strategy/mission.json")), typed);

  // 5. A person may make it live anyway, and says why.
  const silent = naive(dir, "accept", "strategy/vision", "--by", "TEST person", "--confirm", "strategy/vision", "--override");
  expect("an override that gives no reason does not count", silent.status !== 0 && !existsSync(join(dir, "strategy/vision.json")), silent.out);
  const anyway = naive(dir, "accept", "strategy/vision", "--by", "TEST person", "--confirm", "strategy/vision", "--override", "--why", "TEST reason");
  expect("a person makes it live without a plan by saying why", anyway.status === 0 && existsSync(join(dir, "strategy/vision.json")), anyway.out);
  expect("and who and why are kept beside it", existsSync(join(dir, ".naive/provenance.jsonl")) && lines(dir).some((l) => l.route === "strategy/vision" && l.override?.by === "TEST person" && l.override?.why === "TEST reason"));

  // 6. What never waits.
  const never: [string, string, unknown][] = [
    ["a bet", "strategy/bets/b", { id: "b", kind: "premise", statement: "TEST bet" }],
    ["a test plan for the idea", "validation/plan", { venture: "v", assumptions: [] }],
    ["a goal", "strategy/goals/g", { id: "g", statement: "TEST goal", kind: "venture" }],
    ["a requirement", "strategy/requirements/r", { id: "r", statement: "TEST requirement", derives_from: ["g"] }],
    ["feedback", "validation/feedback/f", null],
    ["an interview", "validation/interviews/i", null],
    ["a test of a price", "validation/pricing", null],
    ["a test of a solution", "validation/solution", null],
    ["buying or selling a company", "strategy/corporate-transactions/c", null],
  ];
  for (const [what, route, input] of never) {
    const r = await write("v", route, input ?? { id: route.split("/").at(-1) }, "person");
    expect(`${what} never waits for the plan`, input === null ? !/pre-registration/.test(r.error ?? "") && r.gate_rule !== "prerequisites" : r.ok, r);
  }

  // 7. Work that is only proposed is not live yet.
  const proposed = await write("v", "strategy/initiatives/n", { id: "n", name: "TEST", serves: ["g"], status: "proposed" }, "person");
  expect("an initiative that is only proposed does not wait", proposed.ok, proposed);
  const active = await write("v", "strategy/initiatives/n", { id: "n", name: "TEST", serves: ["g"], status: "active" }, "person");
  expect("and making it active does", !active.ok && /test plan/.test(active.error ?? ""), active);

  // 8. With the plan there, a yes is enough.
  const planned = await write("v", "strategy/pre-registration/first", plan, "person");
  expect("the plan itself is written at any time", planned.ok, planned);
  expect("once it is there a person types the mission in", (await write("v", "strategy/mission", { statement: "TEST mission" }, "person")).ok);
  const later = naive(dir, "accept", "strategy/swot", "--by", "TEST person");
  expect("and accepts the draft that waited, with no override", later.status === 0 && existsSync(join(dir, "strategy/swot.json")), later.out);

  // 9. A person of the business may have taken the wait off in its settings, as they could before (EE-217).
  const loose = business("l", ["strategy"]);
  writeFileSync(join(loose, "naive.config.json"), JSON.stringify({ prerequisites: { set_by: { person: "TEST person", at: "2026-12-28T00:00:00Z" }, workflows: { "strategy/1.1.4": { off: ["strategy/pre-registration"] } } } }));
  expect("a business whose person took the wait off writes its vision at once", (await write("l", "strategy/vision", vision, "person")).ok);
  expect("and nothing else is taken off with it", !(await write("l", "strategy/swot", { strengths: [] }, "person")).ok);
  const checked = spawnSync(process.execPath, [new URL("../checks/check-config.ts", import.meta.url).pathname, loose], { encoding: "utf8" });
  expect("and its settings still check", checked.status === 0, checked.stdout + checked.stderr);

  // 10. A business that has not switched Strategy on has no plan to wait for.
  const other = business("w", ["products"]);
  const free = await write("w", "strategy/vision", vision, "person");
  expect("a business without Strategy switched on writes its vision at once", free.ok && existsSync(join(other, "strategy/vision.json")), free);
} finally { rmSync(ws, { recursive: true, force: true }); }

console.log(`\n${pass} pass, ${fail} fail`);
process.exitCode = fail > 0 ? 1 : 0;
