#!/usr/bin/env node
// A build a person approved stays in force while the next one waits (EE-597, EE-543). `naive publish build` on an
// artifact whose record names the person who approved it writes a build with other words beside the approved one, and
// holds its record as a draft, as `naive render` does for a document. So a person's name never stands over words they
// did not see. The real build, accept command and publish, on a copy of the coaching example.
//
//   node --test packages/naive/src/interfaces/tests/publish-build-waits-test.ts

import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, Exit, Cause, Layer } from "effect";
import { NodeFs } from "../../core/effect/fs.ts";
import { Deployer } from "../../engine/deploy.ts";
import { PublishLock, publish as publishEffect } from "../../engine/publish.ts";

const src = new URL("../../", import.meta.url).pathname;
const ws = mkdtempSync(join(tmpdir(), "publish-build-waits-")), host = mkdtempSync(join(tmpdir(), "publish-build-host-"));
const dir = join(ws, "ventures/steadfast");
const RECORD = "artifacts/test-site.json", DRAFT = "_drafts/artifacts__test-site.json.draft", BUILT = ".release/publish/test-site";
const PERSON = "Maya Okafor";

interface Artifact { approved_by?: string; published?: boolean; title: string; output: { path: string; sha256: string } }
const text = (rel: string): string => readFileSync(join(dir, rel), "utf8");
const put = (rel: string, value: string | object): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), typeof value === "string" ? value : JSON.stringify(value, null, 2)); };
const artifact = (rel: string): Artifact => JSON.parse(text(rel)) as Artifact;
const sha = (s: string): string => createHash("sha256").update(s).digest("hex");
/** The words of the page, as a person wrote and approved them. */
const words = (says: string): void => put("marketing/content/test-home.mdx", `---\npublish: true\napproved_by: ${PERSON}\nchannel: test-site\n---\n${says}\n`);
/** The person approves the artifact that stands now. */
const approve = (): void => put(RECORD, { ...artifact(RECORD), approved_by: PERSON });
const builds = (): string[] => readdirSync(join(dir, BUILT)).filter((f) => f.endsWith(".md")).sort();
const build = (): string => {
  const r = spawnSync(process.execPath, [join(src, "engine/publish.ts"), dir, "build", "test-site"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  return r.stdout;
};
const accept = (...more: string[]) => {
  const r = spawnSync(process.execPath, [join(src, "interfaces/cli/mentura.ts"), "accept", "interface/artifact/test-site", "--venture", "steadfast", ...more], { cwd: ws, encoding: "utf8" });
  return { status: r.status, out: r.stdout + r.stderr };
};
const publish = async (): Promise<string> => {
  const exit = await Effect.runPromiseExit(publishEffect(dir, "test-site", { by: PERSON }).pipe(Effect.provide(Layer.provideMerge(Layer.merge(Deployer.layer, Layer.succeed(PublishLock, () => null)), NodeFs))));
  return Exit.isSuccess(exit) ? "published" : String(Cause.squash(exit.cause));
};
const FIRST = "Parents train at home, one session at a time.", SECOND = "Parents train at home, one short session a day.", THIRD = "Parents train at home, ten minutes a day.";

before(() => { for (const k of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, k); });
beforeEach(() => {
  rmSync(ws, { recursive: true, force: true });
  cpSync(join(src, "records/examples/coaching"), ws, { recursive: true });
  put("governance/publication-policy.json", { venture: "steadfast", channels: [{ id: "test-site", name: "Test site", kind: "docs-site", rules: [], deploy: { adapter: "folder", path: host, file: "index.md" } }] });
  put("governance/delegation.json", { founder: [PERSON], delegations: [] });
  words(FIRST);
  build();
});
after(() => { rmSync(ws, { recursive: true, force: true }); rmSync(host, { recursive: true, force: true }); });

test("a build with other words leaves the approved build and the person's name, and waits beside it", () => {
  approve();
  const record = text(RECORD), approved = artifact(RECORD).output;
  words(SECOND);
  const made = build();
  assert.equal(text(RECORD), record);
  assert.equal(sha(text(approved.path)), approved.sha256, "the approved words are still there");
  const waits = artifact(DRAFT);
  assert.equal(waits.approved_by, undefined);
  assert.equal(waits.title, artifact(RECORD).title);
  assert.match(text(waits.output.path), /one short session a day/);
  assert.equal(sha(text(waits.output.path)), waits.output.sha256);
  assert.match(made, /stays in force and this one waits.*accept interface\/artifact\/test-site/s);
});

test("a build that waits is not published, and the refusal says how to take it", async () => {
  approve();
  words(SECOND);
  build();
  assert.match(await publish(), /waits.*accept interface\/artifact\/test-site/s);
});

test("a person takes the new build, it carries that person's name, and it is what goes out", async () => {
  approve();
  words(SECOND);
  build();
  const said = accept("--by", PERSON);
  assert.equal(said.status, 0, said.out);
  assert.equal(artifact(RECORD).approved_by, PERSON);
  assert.equal(existsSync(join(dir, DRAFT)), false);
  assert.equal(await publish(), "published");
  assert.match(readFileSync(join(host, "index.md"), "utf8"), /one short session a day/);
});

test("a build made while one waits takes its place, and one copy waits", () => {
  approve();
  words(SECOND);
  build();
  words(THIRD);
  build();
  assert.match(text(artifact(DRAFT).output.path), /ten minutes a day/);
  assert.equal(builds().length, 2, builds().join(", "));
});

test("a build that says what was approved keeps the approval, and nothing waits any more", () => {
  approve();
  words(SECOND);
  build();
  words(FIRST);
  build();
  assert.equal(artifact(RECORD).approved_by, PERSON);
  assert.equal(existsSync(join(dir, DRAFT)), false);
  assert.deepEqual(builds(), ["test-site.md"]);
});

test("a build nobody approved is replaced in place, as before", () => {
  words(SECOND);
  build();
  assert.equal(existsSync(join(dir, DRAFT)), false);
  assert.match(text(artifact(RECORD).output.path), /one short session a day/);
  assert.deepEqual(builds(), ["test-site.md"]);
});
