#!/usr/bin/env node
// An approved document stays in force while its new version waits (EE-543). `naive render` on a document a person
// approved writes the new copy beside the approved one and holds its record as a draft. The approved words, their record
// and the person's name stay as they are until a person takes the new version, which then carries that person's name.
// The real render, router and accept command, on a copy of the coaching example.
//
//   node --test packages/naive/src/interfaces/tests/new-version-waits-test.ts

import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { render, type Rendered } from "../../engine/render-document.ts";
import { runPromise } from "../../core/effect/run.ts";

const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "new-version-"));
const dir = join(ws, "ventures/steadfast");
const RECORD = "artifacts/one-pager-reading-copy.json", COPY = "artifacts/one-pager-reading-copy.md";
const DRAFT = "_drafts/artifacts__one-pager-reading-copy.json.draft";

interface Artifact { approved_by?: string; built_at: string; output?: { path: string; sha256: string } }
const text = (rel: string): string => readFileSync(join(dir, rel), "utf8");
const artifact = (rel: string): Artifact => JSON.parse(text(rel)) as Artifact;
const sha = (s: string): string => createHash("sha256").update(s).digest("hex");
const draw = (day: number): Promise<Rendered> => runPromise(render(dir, "one-pager", "md", { now: `2026-12-${day}T00:00:00Z` }));
const accept = (...more: string[]) => {
  const r = spawnSync(process.execPath, [join(src, "interfaces/cli/mentura.ts"), "accept", "interface/artifact/one-pager-reading-copy", "--venture", "steadfast", ...more], { cwd: ws, encoding: "utf8" });
  return { status: r.status, out: r.stdout + r.stderr };
};
/** The business changes what the document is made of. */
const reword = (statement: string): void => {
  const problem = JSON.parse(text("strategy/problem.json")) as Record<string, unknown>;
  writeFileSync(join(dir, "strategy/problem.json"), JSON.stringify({ ...problem, statement }, null, 2));
};
const copies = (): string[] => readdirSync(join(dir, "artifacts")).filter((f) => f.startsWith("one-pager-reading-copy") && f.endsWith(".md")).sort();

before(() => { for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k); });
beforeEach(async () => {
  rmSync(ws, { recursive: true, force: true });
  cpSync(join(src, "records/examples/coaching"), ws, { recursive: true });
  rmSync(join(dir, RECORD), { force: true });
  await draw(10);
  writeFileSync(join(dir, RECORD), JSON.stringify({ ...artifact(RECORD), approved_by: "Maya Okafor" }, null, 2));
});
after(() => rmSync(ws, { recursive: true, force: true }));

test("drawing an approved document again leaves the approved words and the person's name, and the new version waits", async () => {
  const words = text(COPY), record = text(RECORD);
  reword("Parents stop training within a year of the birth.");
  const drawn = await draw(20);
  assert.equal(text(COPY), words);
  assert.equal(text(RECORD), record);
  const waits = artifact(DRAFT);
  assert.equal(waits.approved_by, undefined);
  assert.notEqual(waits.output?.path, COPY);
  assert.match(text(waits.output?.path ?? ""), /Parents stop training within a year/);
  assert.equal(sha(text(waits.output?.path ?? "")), waits.output?.sha256);
  assert.match(drawn.instructions.join("\n"), /Maya Okafor approved.*accept interface\/artifact\/one-pager-reading-copy/s);
});

test("a person takes the new version, and it carries that person's name", async () => {
  const words = text(COPY);
  reword("Parents stop training within a year of the birth.");
  await draw(20);
  const said = accept("--by", "Maya Okafor");
  assert.equal(said.status, 0, said.out);
  const live = artifact(RECORD);
  assert.equal(live.approved_by, "Maya Okafor");
  assert.match(text(live.output?.path ?? ""), /Parents stop training within a year/);
  assert.equal(text(COPY), words, "the words approved before are kept");
  assert.equal(existsSync(join(dir, DRAFT)), false);
});

test("a yes with no name does not approve a document", async () => {
  reword("Parents stop training within a year of the birth.");
  await draw(20);
  const record = text(RECORD), said = accept();
  assert.equal(said.status, 1, said.out);
  assert.match(said.out, /--by/);
  assert.equal(text(RECORD), record);
  assert.ok(existsSync(join(dir, DRAFT)));
});

test("a version drawn while one waits takes its place, and one copy waits", async () => {
  reword("Parents stop training within a year of the birth.");
  await draw(20);
  reword("Parents stop training within six months of the birth.");
  await draw(21);
  assert.match(text(artifact(DRAFT).output?.path ?? ""), /six months/);
  assert.equal(copies().length, 2, copies().join(", "));
  assert.equal(accept("--by", "Maya Okafor").status, 0);
  assert.match(text(artifact(RECORD).output?.path ?? ""), /six months/);
});

test("drawing the third version leaves the second, now approved, in force", async () => {
  reword("Parents stop training within a year of the birth.");
  await draw(20);
  assert.equal(accept("--by", "Maya Okafor").status, 0);
  const second = artifact(RECORD), words = text(second.output?.path ?? "");
  reword("Parents stop training within six months of the birth.");
  await draw(21);
  assert.deepEqual(artifact(RECORD), second);
  assert.equal(text(second.output?.path ?? ""), words);
});

test("when nothing the document is made of changed, nothing waits and nobody is asked", async () => {
  const drawn = await draw(20);
  assert.equal(existsSync(join(dir, DRAFT)), false);
  assert.deepEqual(copies(), ["one-pager-reading-copy.md"]);
  assert.match(drawn.instructions.join("\n"), /says the same/);
});

test("a document nobody approved is drawn again in place, as before", async () => {
  const { approved_by, ...plain } = artifact(RECORD);
  assert.ok(approved_by);
  writeFileSync(join(dir, RECORD), JSON.stringify(plain, null, 2));
  reword("Parents stop training within a year of the birth.");
  await draw(20);
  assert.equal(existsSync(join(dir, DRAFT)), false);
  assert.match(text(COPY), /within a year/);
  assert.equal(artifact(RECORD).output?.path, COPY);
});
