#!/usr/bin/env node
// A document a person approved keeps the words they approved, through the router (EE-312, EE-300). An artifact record
// has no status: `approved_by` and `published` say where it stands. An agent or a program drafts one freely. Its change
// to one a person approved is held as a draft, so are its own approval and its taking an approval away, and it may not
// publish at all. A person's writes are not asked.
//
//   node --test packages/naive/src/interfaces/tests/approved-artifact-test.ts

import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { call, type CallArgs } from "../../router/router.ts";

const src = new URL("../../", import.meta.url).pathname;
const unmark = (): void => { for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k); };
const ws = mkdtempSync(join(tmpdir(), "approved-artifact-"));
const dir = join(ws, "v");
const FILE = "artifacts/one-pager.json";

type Row = Record<string, unknown>;
type Result = { ok: boolean; error?: string; gate_rule?: string; result?: { draft?: boolean; note?: string } };
type Who = Pick<CallArgs, "actor" | "actor_id" | "provenance" | "via">;
const put = (path: string, value: unknown): void => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), JSON.stringify(value, null, 2)); };
const live = (): Row => JSON.parse(readFileSync(join(dir, FILE), "utf8")) as Row;
const write = (input: Row, who: Who): Promise<Result> =>
  call({ venture: "v", workspace: ws, route: "interface/artifact/one-pager", action: "write", input, ...who }) as Promise<Result>;

const drafted = (more: Row = {}): Row => ({ id: "one-pager", kind: "document", title: "The one-pager", built_from: [{ record: "venture.json" }], built_at: "2026-12-01T00:00:00Z", ...more });
const approved = (more: Row = {}): Row => drafted({ approved_by: "torian", ...more });
const TORIAN: Who = { actor: "person", provenance: { agent: { id: "torian" } } };
const WRITERS: readonly [string, Who][] = [
  ["an agent", { actor: "agent" }],
  ["a named agent", { actor: "agent", actor_id: "claude" }],
  ["a program", { actor: "agent", via: "program" }],
];

before(() => {
  unmark();
  const init = spawnSync(process.execPath, [join(src, "engine/init-venture.ts"), dir, "v"], { encoding: "utf8" });
  assert.equal(init.status, 0, init.stderr);
  put("people/people.json", { venture: "v", mode: "solo", people: [{ id: "torian", name: "Torian", role: "founder" }] });
});
beforeEach(() => { unmark(); rmSync(join(dir, "_drafts"), { recursive: true, force: true }); });
after(() => { unmark(); rmSync(ws, { recursive: true, force: true }); });

/** One write by each writer, from a stored record: held, with the stored record untouched. */
const held = async (was: Row, input: Row, says: RegExp): Promise<void> => {
  for (const [name, who] of WRITERS) {
    put(FILE, was);
    const got = await write(input, who);
    assert.ok(got.ok && got.result?.draft === true, `${name}: ${JSON.stringify(got)}`);
    assert.match(got.result?.note ?? "", says, name);
    assert.deepEqual(live(), was, `${name}: the stored record is untouched`);
  }
};

test("an agent's or a program's change to an approved document is held", () =>
  held(approved(), approved({ title: "Another title" }), /change to title waits for a person/));

test("an agent's change to a published document is held, and so is taking it back", async () => {
  await held(approved({ published: true }), approved({ published: true, title: "Another title" }), /change to title waits for a person/);
  await held(approved({ published: true }), approved({ published: false }), /change to published waits for a person/);
});

test("an agent's approval in a person's name is held, on a new document too", async () => {
  await held(drafted(), approved(), /./);
  for (const [name, who] of WRITERS) {
    rmSync(join(dir, FILE), { force: true });
    const got = await write(approved(), who);
    assert.ok(got.ok && got.result?.draft === true, `${name}: ${JSON.stringify(got)}`);
    assert.throws(live, name);
  }
});

test("an agent's taking an approval away is held", () =>
  held(approved(), drafted(), /change to approved_by waits for a person/));

test("an agent may not publish, approved or not", async () => {
  for (const was of [drafted(), approved()]) for (const [name, who] of WRITERS) {
    put(FILE, was);
    const got = await write({ ...was, published: true }, who);
    assert.equal(got.ok, false, `${name}: ${JSON.stringify(got)}`);
    assert.match(got.error ?? "", /a person publishes it/, name);
    assert.deepEqual(live(), was);
  }
});

test("an agent drafts and redrafts a document nobody approved, and writes the same bytes again", async () => {
  for (const [name, who] of WRITERS) {
    rmSync(join(dir, FILE), { force: true });
    for (const input of [drafted(), drafted({ title: "Reworded" })]) {
      const got = await write(input, who);
      assert.ok(got.ok && got.result?.draft === false, `${name}: ${JSON.stringify(got)}`);
      assert.equal(live()["title"], input["title"]);
    }
    put(FILE, approved());
    const same = await write(approved(), who);
    assert.ok(same.ok && same.result?.draft === false, `${name}: ${JSON.stringify(same)}`);
  }
});

test("a person approves, rewords, publishes and takes an approval away", async () => {
  put(FILE, drafted());
  for (const input of [approved(), approved({ title: "Reworded" }), approved({ published: true }), drafted()]) {
    const got = await write(input, TORIAN);
    assert.ok(got.ok && got.result?.draft === false, JSON.stringify(got));
    assert.equal(live()["approved_by"], input["approved_by"]);
    assert.equal(live()["title"], input["title"]);
  }
});
