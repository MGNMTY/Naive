#!/usr/bin/env node
// When an agent's change to a product or a product capability waits for a person (EE-660), through the router on a
// business made with init-venture. It waits when it marks the record live (EE-610), marks it retired, or edits it once
// it is live or retired. A draft, a move to building and an edit before the record is live are written at once. A
// person's own act goes through, and Naive's own code is held where an agent is. Each record moves only in the order the
// Products view states: a product is an idea, building, live, retired; a capability is proposed, building, live, retired.
// A migration a person agreed writes as an agent, so a record it brings in as live is a draft until a person accepts it.
//
//   node packages/naive/src/interfaces/tests/product-status-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { approve } from "../../engine/decisions.ts";
import { apply, PLAN, proposeDecisions, type MigratePlan } from "../../router/orchestration/migrate-venture.ts";
import { call } from "../../router/router.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 600)}`}`); if (!ok) failed++; };
const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "product-status-"));
const dir = join(ws, "magnanimity");

const env = (): NodeJS.ProcessEnv => {
  const e: NodeJS.ProcessEnv = { ...process.env };
  for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(e, k);
  return e;
};

type Result = { ok: boolean; error?: string; gate_rule?: string; result?: { draft?: boolean; note?: string } };
const AGENT = "products-agent";
const write = (route: string, input: unknown, agent?: string): Promise<Result> =>
  call({ venture: "magnanimity", workspace: ws, route, action: "write", ...(agent ? { actor_id: agent } : { actor: "person" as const }), input }) as Promise<Result>;
const program = (route: string, input: unknown): Promise<Result> =>
  call({ venture: "magnanimity", workspace: ws, route, action: "write", actor: "agent", actor_id: AGENT, via: "program", input }) as Promise<Result>;
const held = (r: Result): boolean => r.ok === true && r.result?.draft === true;
const landed = (r: Result): boolean => r.ok === true && r.result?.draft !== true;

const product = (id: string, status?: string): Record<string, unknown> => ({ id, name: `Test product ${id}`, description: "A product made up for this test.", ...(status ? { status } : {}) });
const capability = (id: string, status: string): Record<string, unknown> => ({ id, name: `Test capability ${id}`, product: "made-up", kind: "category", parent: null, owner: "products-agent", status });

try {
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "magnanimity"], { encoding: "utf8", env: env() });
  expect("init-venture makes the business", init.status === 0, init.stderr);
  writeFileSync(join(dir, "people/people.json"), JSON.stringify({ venture: "magnanimity", mode: "solo", people: [{ id: "founder", name: "Test founder", role: "founder" }] }, null, 2));
  // An agent's product card waits on this question (product-lock-test.ts), so a person settles it first.
  const exists = approve(dir, "product-exists", { by: "Test founder", answer: "Yes: one or more products exist" });
  expect("a person says a product exists", exists.ok, exists);

  for (const { what, route, folder, make, first, changes } of [
    { what: "product", route: "product", folder: "product", make: product, first: "idea", changes: { name: "Test name, by an agent", description: "Another made-up text.", job: "A made-up job." } },
    { what: "capability", route: "product/capabilities", folder: "product/capabilities", make: capability, first: "proposed", changes: { name: "Test name, by an agent", summary: "Another made-up text.", owner: "another-agent" } },
  ]) {
    const file = (id: string): string => join(dir, folder, `${id}.json`);
    const stored = (id: string): Record<string, unknown> => (existsSync(file(id)) ? JSON.parse(readFileSync(file(id), "utf8")) as Record<string, unknown> : {});
    const status = (id: string): unknown => stored(id).status;
    const at = (id: string, s: string, agent?: string): Promise<Result> => write(`${route}/${id}`, make(id, s), agent);

    const edit = (id: string, change: Record<string, unknown>, agent?: string): Promise<Result> => write(`${route}/${id}`, { ...stored(id), ...change }, agent);

    const byAgent = await at("one", first, AGENT);
    expect(`an agent's new ${what} is written as ${first} without waiting`, landed(byAgent) && status("one") === first, byAgent);
    const started = await program(`${route}/coded`, make("coded", first));
    expect(`Naive's own code writes a ${what} first as ${first}`, landed(started) && status("coded") === first, started);
    const byPerson = await at("own", first);
    expect(`a person writes a ${what} first as ${first}`, landed(byPerson) && status("own") === first, byPerson);
    const personBuilds = await at("own", "building");
    expect(`a person moves a ${what} to building`, landed(personBuilds) && status("own") === "building", personBuilds);
    const drafts = await edit("one", { name: "Test name, first draft" }, AGENT);
    expect(`an agent edits a ${what} that is ${first} without waiting`, landed(drafts) && stored("one").name === "Test name, first draft", drafts);
    const skips = await at("one", "live");
    expect(`a ${what} does not go from ${first} to live, for a person either`, skips.ok === false && skips.gate_rule === "record-lifecycle" && status("one") === first, skips);
    const builds = await program(`${route}/coded`, make("coded", "building"));
    expect(`Naive's own code moves a ${what} to building`, landed(builds) && status("coded") === "building", builds);
    const agentBuilds = await at("one", "building", AGENT);
    expect(`an agent moves a ${what} to building without waiting`, landed(agentBuilds) && status("one") === "building", agentBuilds);
    const wholeBuilding = await at("new-building", "building", AGENT);
    expect(`an agent writes a new ${what} that is already building without waiting`, landed(wholeBuilding) && status("new-building") === "building", wholeBuilding);
    const reworks = await edit("one", { name: "Test name, second draft" }, AGENT);
    expect(`an agent edits a ${what} that is building without waiting`, landed(reworks) && stored("one").name === "Test name, second draft", reworks);

    const agentLaunches = await at("one", "live", AGENT);
    expect(`an agent marking a ${what} live is held for a person`, held(agentLaunches) && status("one") === "building", agentLaunches);
    const codeLaunches = await program(`${route}/one`, make("one", "live"));
    expect(`Naive's own code marking a ${what} live is held too`, held(codeLaunches) && status("one") === "building", codeLaunches);
    const launches = await at("one", "live");
    expect(`a person marks a ${what} live`, landed(launches) && status("one") === "live", launches);
    const back = await at("one", "building");
    expect(`a live ${what} does not go back to building`, back.ok === false && back.gate_rule === "record-lifecycle" && status("one") === "live", back);

    for (const [field, change] of Object.entries(changes)) {
      const was = stored("one")[field];
      const agentEdits = await edit("one", { [field]: change }, AGENT);
      expect(`an agent's edit of the ${field} of a live ${what} is held for a person`, held(agentEdits) && JSON.stringify(stored("one")[field]) === JSON.stringify(was), agentEdits);
    }
    const codeEdits = await program(`${route}/one`, { ...stored("one"), name: "Test name, by code" });
    expect(`Naive's own code editing a live ${what} is held too`, held(codeEdits) && stored("one").name !== "Test name, by code", codeEdits);
    const edits = await edit("one", { name: "Test name, by a person" });
    expect(`a person edits a live ${what}`, landed(edits) && stored("one").name === "Test name, by a person", edits);

    const agentRetires = await at("one", "retired", AGENT);
    expect(`an agent marking a ${what} retired is held for a person`, held(agentRetires) && status("one") === "live", agentRetires);
    const retires = await at("one", "retired");
    expect(`a person marks a ${what} retired`, landed(retires) && status("one") === "retired", retires);
    const agentEditsRetired = await edit("one", { name: "Test name, after the end" }, AGENT);
    expect(`an agent's edit of a retired ${what} is held for a person`, held(agentEditsRetired) && stored("one").name !== "Test name, after the end", agentEditsRetired);
    const editsRetired = await edit("one", { name: "Test name, set right" });
    expect(`a person edits a retired ${what}`, landed(editsRetired) && stored("one").name === "Test name, set right", editsRetired);
    const revives = await at("one", "live");
    expect(`a retired ${what} stays retired`, revives.ok === false && revives.gate_rule === "record-lifecycle" && status("one") === "retired", revives);

    for (const s of ["live", "retired"]) {
      const whole = await at(`new-${s}`, s, AGENT);
      expect(`an agent writing a new ${what} that is already ${s} is held`, held(whole) && !existsSync(join(dir, folder, `new-${s}.json`)), whole);
    }
    const already = await at("already", "live");
    expect(`a person writes down a ${what} that is already live`, landed(already) && status("already") === "live", already);
  }

  const bare = await program("product/bare", product("bare"));
  expect("a product with no status is written, and stands as an idea", landed(bare), bare);
  const bareLive = await write("product/bare", product("bare", "live"), AGENT);
  expect("an agent cannot make a product with no status live", !landed(bareLive) && (JSON.parse(readFileSync(join(dir, "product/bare.json"), "utf8")) as { status?: unknown }).status === undefined, bareLive);

  // What a person agreed to bring in from another project: the yes covers the bringing in, not what the agent says is live.
  const old = join(ws, "old-project");
  mkdirSync(old);
  writeFileSync(join(old, "products.md"), "# Test products\n");
  const item = (id: string, status: string): MigratePlan["items"][number] =>
    ({ id: `m-${id}`, from: ["products.md"], route: `product/${id}`, record: product(id, status), reshaping: "made up for this test", confidence: 1, status: "planned" });
  const [decided] = proposeDecisions(dir, { from: old, venture: "magnanimity", at: "2026-12-27T00:00:00Z", left_behind: [], items: [item("brought-idea", "idea"), item("brought-building", "building"), item("brought-live", "live")] });
  const yes = approve(dir, "migrate-product", { by: "Test founder", answer: "bring in" });
  expect("a person says to bring the products in", yes.ok, { decided, yes });
  const moved = await apply(dir);
  const became = (JSON.parse(readFileSync(join(dir, PLAN), "utf8")) as MigratePlan).items.map((i) => i.status);
  const there = (id: string): boolean => existsSync(join(dir, "product", `${id}.json`));
  expect("a migration writes an idea and a building product at once", became[0] === "brought" && became[1] === "brought" && there("brought-idea") && there("brought-building"), { moved, became });
  expect("a migrated product that is already live is held for a person", became[2] === "drafted" && !there("brought-live") && moved.drafted === 1, { moved, became });
} finally {
  rmSync(ws, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exitCode = failed ? 1 : 0;
