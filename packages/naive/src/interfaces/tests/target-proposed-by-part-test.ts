#!/usr/bin/env node
// An agent proposes a target by its parts and never as a whole (EE-266, EE-211), on a venture made with init-venture.
// A candidate whose body is a whole target replaces every part when it is merged, so an agent's is refused at each
// door that puts one on a decision: propose, mentura option add and a decision record written through the router. A
// person's own whole target, a part proposed with naive target propose, another record's body and the two versions the
// unattributed watch files are as they were.
//
//   node --test packages/naive/src/interfaces/tests/target-proposed-by-part-test.ts

import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runSync } from "../../core/effect/run.ts";
import { addCandidate, approve, merge, propose, type ProposeInput } from "../../engine/decisions.ts";
import { watchOnce } from "../../engine/unattributed.ts";
import { call, type CallArgs } from "../../router/router.ts";

const src = new URL("../../", import.meta.url).pathname;
const unmark = (): void => { for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k); };
const ws = mkdtempSync(join(tmpdir(), "target-by-part-"));
const dir = join(ws, "v");
const BUSINESS = "strategy/target/business.json";
const PRODUCT = "strategy/target/products/shop.json";
const FILE = "decisions/aim.decision.json";

type Row = Record<string, unknown>;
type Who = Pick<CallArgs, "actor" | "actor_id" | "provenance" | "via">;
const part = (id: string, value: string) => ({ id, slot: { anatomy: "customer", cell: "segment" }, value, origin: { kind: "original" } });
const accepted = (id: string, value: string) => ({ ...part(id, value), accepted_by: "Torian", accepted_at: "2026-12-01T00:00:00Z" });
const STORED = { level: "business", parts: [accepted("teams", "Founding teams."), accepted("makers", "Makers.")] };
const WHOLE = { level: "business", parts: [part("banks", "Banks.")] };
const AGENT = { agentId: "strategy-agent" };
const TORIAN: Who = { actor: "person", provenance: { agent: { id: "torian" } } };
const WRITERS: readonly [string, Who][] = [
  ["an agent", { actor: "agent" }],
  ["a named agent", { actor: "agent", actor_id: "claude" }],
  ["a program", { actor: "agent", via: "program" }],
];

const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
const read = (rel: string): Row => JSON.parse(readFileSync(join(dir, rel), "utf8")) as Row;
const write = (input: unknown, who: Who) => call({ venture: "v", workspace: ws, route: "decisions/aim", action: "write", input, ...who }) as Promise<{ ok: boolean; error?: string }>;

const decides = (path: string) => ({ record: "target-architecture", path });
const whole = (more: Row = {}) => ({ id: "all", label: "Aim at banks", body: WHOLE, ...more });
const bare = (more: Row = {}) => ({ id: "aim", question: "Whom do we serve?", status: "open", decides: decides(BUSINESS), ...more });
const by = (kind: string, id: string) => ({ proposed_by: { kind, id } });
const theirs = (): Row => bare({ candidates: [whole(by("person", "Torian"))] });
const refused = (r: { ok: boolean; error?: string }, name = ""): void => {
  assert.equal(r.ok, false, `${name}: ${JSON.stringify(r)}`);
  assert.match(r.error ?? "", /naive target propose --part <file\.json>/, name);
};

before(() => {
  unmark();
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  assert.equal(init.status, 0, init.stderr);
  put("people/people.json", { venture: "v", mode: "solo", people: [{ id: "torian", name: "Torian", role: "founder" }] });
});
beforeEach(() => { unmark(); rmSync(join(dir, "decisions"), { recursive: true, force: true }); rmSync(join(dir, "strategy/target"), { recursive: true, force: true }); put(BUSINESS, STORED); });
after(() => { unmark(); rmSync(ws, { recursive: true, force: true }); });

test("an agent may not propose a decision that carries a whole target", () => {
  const shapes: [string, Row][] = [
    ["the decision names the target", bare({ candidates: [whole(by("agent", "strategy-agent"))] })],
    ["the candidate names the target", bare({ decides: undefined, candidates: [whole({ file: BUSINESS, ...by("agent", "strategy-agent") })] })],
    ["the candidate says a person proposed it", theirs()],
    ["the decision's own file names the target", bare({ decides: undefined, at: "strategy/target", name: "business", candidates: [whole(by("agent", "strategy-agent"))] })],
  ];
  for (const [name, input] of shapes) {
    refused(propose(dir, input as ProposeInput, AGENT), name);
    assert.ok(!existsSync(join(dir, FILE)) && !existsSync(join(dir, "strategy/target/decisions/business.decision.json")), `${name}: nothing is written`);
  }
});

test("an agent may not add a whole target to an open decision, and a product target's refusal names the product", () => {
  put(FILE, bare());
  refused(addCandidate(dir, "aim", whole(), AGENT));
  const product = addCandidate(dir, "aim", whole({ file: PRODUCT, body: { ...WHOLE, level: "product", product: "shop", parent: "strategy/target" } }), AGENT);
  refused(product);
  assert.match(product.error ?? "", /--product shop/);
  const input = join(ws, "whole.json");
  writeFileSync(input, JSON.stringify(whole()));
  const cli = spawnSync(process.execPath, [join(src, "interfaces/cli/mentura.ts"), "option", "add", "aim", "--venture", "v", "--workspace", ws, "--input", input, "--as", "strategy-agent"], { cwd: ws, encoding: "utf8" });
  assert.equal(cli.status, 1, cli.stdout + cli.stderr);
  assert.match(cli.stderr, /naive target propose --part <file\.json>/);
  assert.deepEqual(read(FILE), bare());
});

test("an agent may not empty a target by setting how many parts it keeps", async () => {
  const cut = { id: "none", label: "Start over", patch: [{ file: BUSINESS, field: "parts.length", value: 0 }] };
  put(FILE, bare());
  refused(addCandidate(dir, "aim", cut, AGENT));
  for (const [name, who] of WRITERS) refused(await write(bare({ candidates: [{ ...cut, ...by("agent", "strategy-agent") }] }), who), name);
  assert.deepEqual(read(FILE), bare());
  const named = addCandidate(dir, "aim", { id: "one", label: "Reword one", patch: [{ file: BUSINESS, field: "parts", value: [part("banks", "Banks.")] }] }, AGENT);
  assert.ok(named.ok, named.error);
});

test("an agent may not write a decision that carries a whole target through the router, new or not", async () => {
  for (const [name, who] of WRITERS) {
    rmSync(join(dir, FILE), { force: true });
    refused(await write(theirs(), who), `${name}, a new decision`);
    assert.ok(!existsSync(join(dir, FILE)), name);
    put(FILE, bare());
    refused(await write(theirs(), who), `${name}, an open decision`);
    assert.deepEqual(read(FILE), bare(), name);
  }
});

test("an agent may not turn what is on a decision into a whole target of its own", async () => {
  const elsewhere = bare({ decides: { path: "strategy/goals/first.json" }, candidates: [whole(by("person", "Torian"))] });
  put(FILE, elsewhere);
  refused(await write({ ...elsewhere, decides: decides(BUSINESS) }, { actor: "agent" }), "the decision pointed at the target");
  put(FILE, theirs());
  refused(await write(bare({ candidates: [whole({ ...by("person", "Torian"), body: { ...WHOLE, parts: [part("banks", "Governments.")] } })] }), { actor: "agent" }), "a person's whole target reworded");
  assert.deepEqual(read(FILE), theirs());
});

test("a person proposes a whole target, decides it and merges it", async () => {
  put(FILE, bare());
  const added = addCandidate(dir, "aim", whole(), { by: "Torian" });
  assert.ok(added.ok, added.error);
  const wrote = await write({ ...read(FILE), note: "The whole of it." }, TORIAN);
  assert.ok(wrote.ok, wrote.error);
  rmSync(join(dir, FILE));
  const fresh = await write(theirs(), TORIAN);
  assert.ok(fresh.ok, fresh.error);
  const decided = approve(dir, "aim", { by: "Torian", answer: "all" });
  assert.ok(decided.ok, decided.error);
  const merged = merge(dir, "aim", { by: "Torian" });
  assert.ok(merged.ok, merged.error);
  assert.deepEqual((read(BUSINESS)["parts"] as Row[]).map((p) => p["id"]), ["banks"]);
});

test("an agent still rewords a decision that carries a person's whole target", async () => {
  put(FILE, theirs());
  const wrote = await write({ ...theirs(), question: "Whom do we serve first?" }, { actor: "agent" });
  assert.ok(wrote.ok, wrote.error);
  const reworded = propose(dir, { id: "aim", question: "Whom do we serve before anyone else?" }, AGENT);
  assert.ok(reworded.ok, reworded.error);
  assert.deepEqual(read(FILE)["candidates"], theirs()["candidates"]);
});

test("an agent still proposes a part of a target, and the whole of another record", () => {
  const input = join(ws, "part.json");
  writeFileSync(input, JSON.stringify(part("banks", "Banks.")));
  const cli = spawnSync(process.execPath, [join(src, "interfaces/cli/naive.ts"), "target", "propose", "--part", input, "--json"], { cwd: dir, encoding: "utf8", env: { ...process.env, MENTURA_ACTOR_ID: "strategy-agent" } });
  assert.equal(cli.status, 0, cli.stdout + cli.stderr);
  assert.equal((JSON.parse(cli.stdout) as Row)["added"], true);
  put(FILE, bare({ decides: { path: "strategy/goals/first.json" } }));
  const other = addCandidate(dir, "aim", whole({ body: { id: "first" } }), AGENT);
  assert.ok(other.ok, other.error);
});

test("the unattributed watch still offers a person both versions of a target changed outside the router", async () => {
  const wrote = await call({ venture: "v", workspace: ws, route: "strategy/target", action: "write", input: STORED, ...TORIAN });
  assert.ok(wrote.ok, wrote.error);
  put(BUSINESS, { ...STORED, parts: [accepted("teams", "Founding teams of two.")] });
  const found = runSync(watchOnce(dir)).unattributed.find((u) => u.file === BUSINESS);
  assert.equal(found?.filed, true, JSON.stringify(found));
  assert.deepEqual((read(`decisions/${found?.decision}.decision.json`)["candidates"] as Row[]).map((c) => c["id"]), ["adopt", "restore"]);
});
