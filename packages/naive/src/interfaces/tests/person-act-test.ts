#!/usr/bin/env node
// No agent's word stands as a person's, through the router. Each field a schema marks as a person's act (x-person-act)
// is held as a draft when an agent fills or changes it, whatever the record type, and a person's yes puts it live. A
// source written in place holds nothing, so there the write is refused.
//
//   node --test packages/naive/src/interfaces/tests/person-act-test.ts

import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { call, type CallArgs } from "../../router/router.ts";

const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "person-act-"));
const dir = join(ws, "v");

type Row = Record<string, unknown>;
type Result = { ok: boolean; error?: string; gate_rule?: string; result?: { draft?: boolean; written?: string; note?: string; gate_rule?: string } };
type Who = Pick<CallArgs, "actor" | "actor_id" | "provenance">;
const TORIAN: Who = { actor: "person", provenance: { agent: { id: "torian" } } };
const put = (path: string, value: unknown): void => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), JSON.stringify(value, null, 2)); };
const live = (path: string): Row | null => (existsSync(join(dir, path)) ? JSON.parse(readFileSync(join(dir, path), "utf8")) as Row : null);
const write = (route: string, input: Row, who: Who): Promise<Result> => call({ venture: "v", workspace: ws, route, action: "write", input, ...who }) as Promise<Result>;

const supplier = (more: Row = {}): Row => ({ id: "acme", name: "Acme", supplies: ["paper"], status: "candidate", ...more });
const count = (more: Row = {}): Row => ({ id: "shelf", item: "cups", counted_at: "2026-12-01T00:00:00Z", quantity: 4, ...more });
const inspected = (more: Row = {}): Row => ({ id: "batch", kind: "final", inspected_at: "2026-12-01T00:00:00Z", verdict: "accept", ...more });
const SUPPLIER = "supply-chain/suppliers/acme", COUNT = "supply-chain/stock-counts/shelf", BUYER: Who = { actor: "agent", actor_id: "supply-chain-agent" };

before(() => {
  for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k);
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), join(ws, "base"), "v"], { encoding: "utf8" });
  assert.equal(init.status, 0, init.stderr);
});
beforeEach(() => {
  rmSync(dir, { recursive: true, force: true });
  cpSync(join(ws, "base"), dir, { recursive: true });
  put("people/people.json", { venture: "v", mode: "solo", people: [{ id: "torian", name: "Torian", role: "founder" }] });
});
after(() => rmSync(ws, { recursive: true, force: true }));

// Who writes the record first: a supplier is put on the list by a person, the others by the agent.
const CLAIMS: readonly [string, string, Row, Row, string, Who][] = [
  ["who approved a supplier", SUPPLIER, supplier(), { approved_by: "Torian", approved_on: "2026-12-01" }, "approved_by", TORIAN],
  ["who counted the stock", COUNT, count(), { counted_by: "Torian" }, "counted_by", BUYER],
  ["who performed an inspection", "supply-chain/inspections/batch", inspected(), { inspected_by: "torian" }, "inspected_by", BUYER],
];
for (const [what, route, plain, claim, field, first_by] of CLAIMS) {
  test(`${what}: an agent's word for it waits, and the record stays as it was`, async () => {
    const first = await write(route, plain, first_by);
    assert.equal(first.result?.draft, false, JSON.stringify(first));
    const said = await write(route, { ...plain, ...claim }, BUYER);
    assert.deepEqual([said.ok, said.result?.draft, said.result?.gate_rule], [true, true, "person-act"], JSON.stringify(said));
    assert.match(said.result?.note ?? "", new RegExp(field));
    assert.equal(live(`${route}.json`)?.[field], undefined);
    assert.equal(live(said.result?.written ?? "none")?.[field], claim[field]);
  });
  test(`${what}: a person says it and it lands`, async () => {
    const said = await write(route, { ...plain, ...claim }, TORIAN);
    assert.equal(said.result?.draft, false, JSON.stringify(said));
    assert.equal(live(`${route}.json`)?.[field], claim[field]);
  });
}

test("an agent still changes the rest of a record a person approved, and may not change who approved it", async () => {
  const stands = supplier({ approved_by: "Dana" });
  put(`${SUPPLIER}.json`, stands);
  const note = await write(SUPPLIER, { ...stands, note: "Ships on Mondays." }, BUYER);
  assert.equal(note.result?.draft, false, JSON.stringify(note));
  assert.equal((await write(SUPPLIER, { ...stands, approved_by: "Torian" }, BUYER)).result?.draft, true);
  assert.deepEqual(live(`${SUPPLIER}.json`), { ...stands, note: "Ships on Mondays." });
});

test("in a source written in place nothing can wait, so an agent's word for it is refused and a person's lands", async () => {
  mkdirSync(join(ws, "shared"), { recursive: true });
  put("knowledge/sources.json", { sources: [{ id: "shared", connector: "filesystem", root: "../shared", writes: "direct" }], records: { "stock-count": "shared" } });
  const there = join(ws, "shared", `${COUNT}.json`);
  const said = await write(COUNT, count({ counted_by: "Torian" }), BUYER);
  assert.deepEqual([said.ok, said.gate_rule], [false, "person-act"], JSON.stringify(said));
  assert.match(said.error ?? "", /shared.*counted_by.*a person writes it there/s);
  assert.equal(existsSync(there), false);
  assert.equal((await write(COUNT, count(), BUYER)).ok, true);
  assert.equal((await write(COUNT, count({ counted_by: "Torian" }), TORIAN)).ok, true);
  assert.equal((JSON.parse(readFileSync(there, "utf8")) as Row)["counted_by"], "Torian");
});
