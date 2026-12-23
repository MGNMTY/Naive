// The nothing-lost gate (D11, EE-339) on throwaway repositories: the loss of #1597 as it happened, and what may go.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import { Files } from "../../kernel/src/ports/fs.ts";
import { runProcess } from "../../kernel/src/ports/process.ts";
import { runPromise } from "../../kernel/src/ports/run.ts";
import { lostLines, nothingLost } from "./preflight-lost.ts";

const PREFLIGHT = new URL("./preflight.ts", import.meta.url).pathname;
const ITEM = "docs/master/roadmap/items/kernel.json";
const FIVE_STEP = "docs/master/five-step/2026-12-23-merge.json";
const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;
const decision = (id: string, supersedes?: readonly string[]): string => json({ id, status: "in-force", decision: `the text of ${id}`, supersedes });
const item = (...builds: readonly string[]): string => json({ id: "kernel", builds, exit: "a test passes" });

const run = (repo: string, command: string, ...args: readonly string[]) => runProcess({ feature: "test", command, args, cwd: repo });
const git = (repo: string, ...args: readonly string[]) => run(repo, "git", ...args).pipe(
  Effect.flatMap((r) => (r.status === 0 ? Effect.succeed(r.stdout.trim()) : Effect.die(new Error(`git ${args.join(" ")}: ${r.stderr.trim()}`)))),
);

/** main with one decision, one roadmap row and one file of code, then a commit that adds two decisions, a five-step entry, a row and code. */
const repository = Effect.fn("preflight-lost-test.repository")(function* () {
  const fs = yield* Files;
  const repo = yield* fs.makeTempDirectory("naive-lost-");
  /** Writes files (null deletes one) and commits everything. */
  const commit = Effect.fnUntraced(function* (message: string, files: Readonly<Record<string, string | null>> = {}) {
    for (const [path, text] of Object.entries(files)) {
      if (text === null) yield* fs.remove(join(repo, path));
      else yield* fs.writeText(join(repo, path), text);
    }
    yield* git(repo, "add", "-A");
    yield* git(repo, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "--allow-empty", "-m", message);
    return yield* git(repo, "rev-parse", "HEAD");
  });
  yield* git(repo, "init", "-q", "-b", "main");
  const old = yield* commit("main", { "docs/decisions/EE-001.json": decision("EE-001"), [ITEM]: item("first"), "src/a.ts": "export const a = 1;\n" });
  const added = yield* commit("docs(decisions): two decisions (#1)", {
    "docs/decisions/EE-002.json": decision("EE-002"), "docs/decisions/EE-003.json": decision("EE-003"),
    [FIVE_STEP]: json({ id: "2026-12-23-merge", lines: [] }), [ITEM]: item("first", "second"), "src/b.ts": "export const b = 1;\nexport const c = 2;\n",
  });
  const lost = (head: string, base = added, proof?: string) => nothingLost(repo, base, head, proof);
  const branch = () => git(repo, "checkout", "-q", "-B", "pr", added);
  return { repo, commit, old, added, lost, branch };
});
type Repository = Effect.Success<ReturnType<typeof repository>>;

const on = (name: string, body: (r: Repository) => Effect.Effect<void, unknown, "kernel/Files" | "kernel/Process">) =>
  test(name, () => runPromise(Effect.gen(function* () {
    const r = yield* repository();
    yield* body(r).pipe(Effect.ensuring(Effect.ignore(Effect.flatMap(Files, (fs) => fs.remove(r.repo)))));
  })));

const TAKEN = ["docs/decisions/EE-002.json", "docs/decisions/EE-003.json", FIVE_STEP, ITEM, "src/b.ts"];
/** #1597: the branch points at new main while its working tree is still the old one, so its commit takes the new files out. */
const oldTree = Effect.fnUntraced(function* (r: Repository) {
  yield* git(r.repo, "checkout", "-q", "-B", "pr", r.old);
  yield* git(r.repo, "reset", "-q", "--soft", r.added);
  return yield* r.commit("fix(kernel): a fix that names no deletion", { "src/a.ts": "export const a = 2;\n" });
});

on("a commit written from a working tree older than main fails on the pull request, and names the commit and every file it lost", (r) => Effect.gen(function* () {
  const lost = yield* r.lost(yield* oldTree(r));
  assert.deepEqual(lost.decisions, ["EE-002", "EE-003"]);
  assert.deepEqual(lost.undone.map((u) => [u.sha, [...u.paths].sort()]), [[r.added, [...TAKEN].sort()]]);
  const said = lostLines(lost).join("\n");
  assert.match(said, /^FAIL {2}nothing lost/);
  for (const path of TAKEN) assert.ok(said.includes(path), path);
  assert.ok(said.includes(r.added.slice(0, 9)) && said.includes("two decisions (#1)"));
}));

on("the same loss fails in the merge queue, on the squash over a main that moved on", (r) => Effect.gen(function* () {
  const proof = yield* oldTree(r);
  yield* git(r.repo, "checkout", "-q", "main");
  const base = yield* r.commit("another change (#2)", { "src/other.ts": "export const other = 1;\n" });
  yield* git(r.repo, "merge", "-q", "--squash", "pr");
  const group = yield* r.commit("fix(kernel): a fix that names no deletion (#3)");
  for (const p of [proof, undefined]) {
    const lost = yield* r.lost(group, base, p);
    assert.deepEqual(lost.decisions, ["EE-002", "EE-003"]);
    assert.deepEqual(lost.undone.map((u) => u.sha), [r.added]);
  }
}));

on("the preflight runs the gate, so a docs-only change that loses a decision exits 1 though it needs no build record", (r) => Effect.gen(function* () {
  yield* r.branch();
  const head = yield* r.commit("docs: tidy", { "docs/decisions/EE-002.json": null });
  const bad = yield* run(r.repo, process.execPath, PREFLIGHT, "--root", r.repo, "--base", r.added, "--head", head);
  assert.equal(bad.status, 1, bad.stderr);
  assert.match(bad.stdout, /pass {2}docs-only/);
  assert.match(bad.stdout, /FAIL {2}nothing lost[\s\S]*EE-002/);
  yield* r.branch();
  const fine = yield* run(r.repo, process.execPath, PREFLIGHT, "--root", r.repo, "--base", r.added, "--head", yield* r.commit("docs: a page", { "docs/page.md": "A page.\n" }));
  assert.equal(fine.status, 0, fine.stdout + fine.stderr);
  assert.match(fine.stdout, /pass {2}nothing lost/);
}));

on("a decision in force goes only when a decision in force names it in supersedes, however old it is and whatever a commit says", (r) => Effect.gen(function* () {
  const gone = { "docs/decisions/EE-001.json": null };
  yield* r.branch();
  assert.deepEqual((yield* r.lost(yield* r.commit(`docs: drop EE-001\n\nUndoes: ${r.old} not needed`, gone))).decisions, ["EE-001"]);
  yield* r.branch();
  assert.deepEqual((yield* r.lost(yield* r.commit("docs: renumber", { ...gone, "docs/decisions/EE-009.json": decision("EE-001") }))).decisions, ["EE-001"]);
  yield* r.branch();
  assert.deepEqual(yield* r.lost(yield* r.commit("docs: EE-004 supersedes EE-001", { ...gone, "docs/decisions/EE-004.json": decision("EE-004", ["EE-001"]) })), { decisions: [], undone: [] });
  yield* r.branch();
  const proposed = decision("EE-004", ["EE-001"]).replace("in-force", "proposed");
  assert.deepEqual((yield* r.lost(yield* r.commit("docs: EE-004 would supersede EE-001", { ...gone, "docs/decisions/EE-004.json": proposed }))).decisions, ["EE-001"]);
}));

on("one row of plan data that main just gained fails, until a commit of the change says it undoes that commit", (r) => Effect.gen(function* () {
  const without = { [ITEM]: item("first") };
  yield* r.branch();
  assert.deepEqual((yield* r.lost(yield* r.commit("docs: a build", without))).undone.map((u) => u.paths), [[ITEM]]);
  for (const said of [`Undoes: ${r.added.slice(0, 9)} the build was cancelled`, `This reverts commit ${r.added}.`]) {
    yield* r.branch();
    yield* r.commit(`docs: a build\n\n${said}`, without);
    assert.deepEqual((yield* r.lost(yield* r.commit("docs: a later commit"))).undone, [], said);
  }
  for (const said of [`Undoes: ${r.added.slice(0, 9)}`, `Undoes: ${r.old} the wrong commit`]) {
    yield* r.branch();
    assert.equal((yield* r.lost(yield* r.commit(`docs: a build\n\n${said}`, without))).undone.length, 1, said);
  }
}));

on("a change that edits, moves or adds to what main just gained, or takes some of its code out, loses nothing", (r) => Effect.gen(function* () {
  const nothing = { decisions: [], undone: [] };
  yield* r.branch();
  assert.deepEqual(yield* r.lost(yield* r.commit("docs: a third build", { [ITEM]: item("first", "second", "third") })), nothing);
  yield* r.branch();
  assert.deepEqual(yield* r.lost(yield* r.commit("docs: reword", { "docs/decisions/EE-002.json": decision("EE-002").replace("the text", "a better text") })), nothing);
  yield* r.branch();
  assert.deepEqual(yield* r.lost(yield* r.commit("refactor: move", { [FIVE_STEP]: null, "docs/master/daedalus/five-step/2026-12-23-merge.json": json({ id: "2026-12-23-merge", lines: [] }) })), nothing);
  yield* r.branch();
  assert.deepEqual(yield* r.lost(yield* r.commit("refactor: drop b", { "src/b.ts": null })), nothing);
}));

on("putting back what an earlier change lost is no loss", (r) => Effect.gen(function* () {
  const loss = yield* oldTree(r);
  yield* git(r.repo, "checkout", "-q", r.added, "--", ...TAKEN);
  assert.deepEqual(yield* r.lost(yield* r.commit("docs: restore"), loss), { decisions: [], undone: [] });
}));
