// `daedalus init --workflow` writes the file that has GitHub run the kit on each pull request (EE-790), and the change
// that sets a repository up may bring it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect, Layer } from "effect";
import { Files, MemoryFs } from "../../../effect-base/src/fs.ts";
import { ProcessFake } from "../../../effect-base/src/process.ts";
import { isSetUp } from "../../scripts/preflight.ts";
import { kitFile, WORKFLOW } from "../where.ts";
import { runCli } from "./cli.ts";
import { MemoryGitRepoPort } from "./driven.ts";
import { init, LISTS, workflow } from "./init.ts";
import { DaedalusKitLive } from "./kit.ts";

const there = ProcessFake(({ args }) => ({ status: 0, stdout: args?.includes("ls-files") ? "app/page.tsx\nREADME.md\n" : "https://github.com/example/shop.git\n", stderr: "" }));
const lists = Object.fromEntries(LISTS.map((l) => [kitFile(l), "{}"]));
const shop = (files: Record<string, string>) => MemoryFs({ ...lists, ...Object.fromEntries(Object.entries(files).map(([k, v]) => [`/shop/${k}`, v])) });
const run = (files: Record<string, string>, onGitHub: boolean) => Effect.runPromise(Effect.gen(function* () {
  const made = yield* init("/shop", onGitHub).pipe(Effect.match({ onSuccess: (m): readonly string[] | string => m, onFailure: (e) => e.message }));
  const fs = yield* Files, read = (path: string) => fs.readText(`/shop/${path}`).pipe(Effect.orElseSucceed(() => ""));
  return { made, file: yield* read(WORKFLOW), manifest: yield* read("daedalus.manifest.json") };
}).pipe(Effect.provide(Layer.merge(shop(files), there))));

test("the workflow installs with the program whose lock file the repository holds", async () => {
  assert.match((await run({ "pnpm-lock.yaml": "" }, true)).file, /run: npx --yes pnpm@10 install --frozen-lockfile$/m);
  assert.match((await run({ "package-lock.json": "" }, true)).file, /run: npm ci$/m);
});

test("with no lock file it says so and writes nothing", async () => {
  const { made, file, manifest } = await run({}, true);
  assert.match(String(made), /lock file/);
  assert.deepEqual([file, manifest], ["", ""]);
});

test("without the flag there is no workflow, and its folder is not in the manifest", async () => {
  const { made, file, manifest } = await run({ "pnpm-lock.yaml": "" }, false);
  assert.ok(!made.includes(WORKFLOW));
  assert.equal(file, "");
  assert.doesNotMatch(manifest, /\.github/);
});

test("the manifest it writes allows the workflow's folder, and a workflow that is there is left as it is", async () => {
  const { made, manifest } = await run({ "pnpm-lock.yaml": "" }, true);
  assert.ok(made.includes(WORKFLOW));
  assert.deepEqual((JSON.parse(manifest) as { allowedTopLevelFolders: string[] }).allowedTopLevelFolders, [".daedalus", ".github", "app", "docs"]);
  const kept = await run({ "pnpm-lock.yaml": "", [WORKFLOW]: "ours" }, true);
  assert.equal(kept.file, "ours");
  assert.ok(!kept.made.includes(WORKFLOW));
});

test("a manifest that is there and does not allow the workflow's folder is named, and nothing is written", async () => {
  const manifest = (...folders: string[]) => JSON.stringify({ allowedTopLevelFolders: folders });
  const refused = await run({ "pnpm-lock.yaml": "", "daedalus.manifest.json": manifest("app") }, true);
  assert.match(String(refused.made), /allowedTopLevelFolders/);
  assert.deepEqual([refused.file, refused.manifest], ["", manifest("app")]);
  const allowed = await run({ "pnpm-lock.yaml": "", "daedalus.manifest.json": manifest("app", ".github") }, true);
  assert.ok(allowed.made.includes(WORKFLOW));
});

test("the command writes it when it is given the flag, and only then", async () => {
  const typed = (...flags: readonly string[]) => Effect.runPromise(Effect.gen(function* () {
    const code = yield* runCli(["init", ...flags, "--root", "/shop"]);
    return [code, yield* (yield* Files).exists(`/shop/${WORKFLOW}`)];
  }).pipe(Effect.provide(Layer.provideMerge(DaedalusKitLive, Layer.mergeAll(shop({ "package-lock.json": "" }), there, MemoryGitRepoPort({}))))));
  assert.deepEqual(await typed("--workflow"), [0, true]);
  assert.deepEqual(await typed(), [0, false]);
});

test("the workflow may only read, keeps no token in the clone, and puts nothing a person typed into a command", () => {
  const text = workflow("npm ci");
  assert.match(text, /^permissions:\n {2}contents: read$/m);
  assert.match(text, /persist-credentials: false/);
  assert.deepEqual([...text.matchAll(/\$\{\{ (.*?) \}\}/g)].map((m) => m[1]), ["github.event.pull_request.base.sha", "github.event.pull_request.head.sha"]);
  for (const line of text.split("\n").filter((l) => l.includes("run: "))) assert.doesNotMatch(line, /\$\{\{/);
});

test("the change that sets a repository up may bring this workflow and no other", () => {
  assert.equal(isSetUp(["daedalus.manifest.json", WORKFLOW, "pnpm-lock.yaml"], false), true);
  assert.equal(isSetUp(["daedalus.manifest.json", ".github/workflows/deploy.yml"], false), false);
  assert.equal(isSetUp([WORKFLOW], true), false);
});
