#!/usr/bin/env node
// Who marks a product or a product capability live or retired (EE-610), through the router on a business made with
// init-venture. An agent's attempt is held as a draft for a person, a person's own act goes through, Naive's own code
// writes the record first and moves it to building and no further, and each record moves only in the order the Products view states: a product is an idea, building, live, retired; a capability is
// proposed, building, live, retired.
//
//   node packages/naive/src/interfaces/tests/product-status-test.ts

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { approve } from "../../engine/decisions.ts";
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

  for (const { what, route, folder, make, first } of [
    { what: "product", route: "product", folder: "product", make: product, first: "idea" },
    { what: "capability", route: "product/capabilities", folder: "product/capabilities", make: capability, first: "proposed" },
  ]) {
    const status = (id: string): unknown => (JSON.parse(readFileSync(join(dir, folder, `${id}.json`), "utf8")) as { status?: unknown }).status;
    const at = (id: string, s: string, agent?: string): Promise<Result> => write(`${route}/${id}`, make(id, s), agent);

    const byAgent = await at("one", first, AGENT);
    expect(`an agent's new ${what} is held for a person`, held(byAgent) && !existsSync(join(dir, folder, "one.json")), byAgent);
    const started = await program(`${route}/one`, make("one", first));
    expect(`Naive's own code writes a ${what} first as ${first}`, landed(started) && status("one") === first, started);
    const skips = await at("one", "live");
    expect(`a ${what} does not go from ${first} to live, for a person either`, skips.ok === false && skips.gate_rule === "record-lifecycle" && status("one") === first, skips);
    const builds = await program(`${route}/one`, make("one", "building"));
    expect(`Naive's own code moves a ${what} to building`, landed(builds) && status("one") === "building", builds);

    const agentLaunches = await at("one", "live", AGENT);
    expect(`an agent marking a ${what} live is held for a person`, held(agentLaunches) && status("one") === "building", agentLaunches);
    const codeLaunches = await program(`${route}/one`, make("one", "live"));
    expect(`Naive's own code marking a ${what} live is held too`, held(codeLaunches) && status("one") === "building", codeLaunches);
    const launches = await at("one", "live");
    expect(`a person marks a ${what} live`, landed(launches) && status("one") === "live", launches);
    const back = await at("one", "building");
    expect(`a live ${what} does not go back to building`, back.ok === false && back.gate_rule === "record-lifecycle" && status("one") === "live", back);

    const agentRetires = await at("one", "retired", AGENT);
    expect(`an agent marking a ${what} retired is held for a person`, held(agentRetires) && status("one") === "live", agentRetires);
    const retires = await at("one", "retired");
    expect(`a person marks a ${what} retired`, landed(retires) && status("one") === "retired", retires);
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
} finally {
  rmSync(ws, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exitCode = failed ? 1 : 0;
