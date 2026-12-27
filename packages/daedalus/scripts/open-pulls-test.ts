// How the preflight's readers of the open pull requests read them (EE-485, CU-6): every head at the one commit the
// listing named, through git, so a pull request pushed to in the middle of a run is read whole at the commit it had.
// GitHub is asked once for the listing and never once for each pull request, because its limit is on the repository
// and every run shares it. The repository here is a real git remote; only `gh` is stood in for.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Cause, Effect, Exit, Layer } from "effect";
import { NodeProcessLive, Process, type ProcessRun } from "../../effect-base/src/process.ts";
import { NodeFs } from "../../effect-base/src/fs.ts";
import { catchUpGate, EXCUSED } from "./catch-up.ts";
import { openIds } from "./decisions-ids.ts";

const root = mkdtempSync(join(tmpdir(), "open-pulls-"));
const hub = join(root, "hub"), here = join(root, "here");
const git = (cwd: string, ...args: string[]): string =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8" }).trim();
const put = (path: string, text: string): void => { mkdirSync(dirname(join(hub, path)), { recursive: true }); writeFileSync(join(hub, path), text); };
const commit = (files: Record<string, string>): string => {
  for (const [path, text] of Object.entries(files)) put(path, text);
  git(hub, "add", "-A"); git(hub, "commit", "-qm", "change");
  return git(hub, "rev-parse", "HEAD");
};
const branch = (name: string, from: string, files: Record<string, string>): string => { git(hub, "checkout", "-qb", name, from); return commit(files); };
const record = (view: string): string => JSON.stringify({ id: "x", realizes: [view] });
const B15 = "docs/master/B15-programs/README.md";

interface Row { number: number; sha: string; base: string; author: string; opened: string; body: string }
const pulls: Row[] = [];
const pull = (number: number, sha: string, base = "main", body = ""): void => { pulls.push({ number, sha, base, author: "a", opened: "2026-12-26T00:00:00Z", body }); };
const asked: string[] = [];

/** The real git, and a GitHub that answers the listing alone: what it says about one pull request has moved on. */
const Hub = Layer.effect(Process, Effect.gen(function* () {
  const real = yield* Process;
  return { run: (spec: ProcessRun) => {
    if (spec.command !== "gh") return real.run(spec);
    const path = (spec.args ?? []).find((a) => a.startsWith("repos/")) ?? "";
    asked.push(path);
    return Effect.succeed(/\/pulls\?/.test(path) ? { status: 0, stdout: pulls.map((p) => JSON.stringify(p)).join("\n"), stderr: "" } : { status: 1, stdout: "", stderr: "gh: Not Found (HTTP 404)" });
  } };
})).pipe(Layer.provide(NodeProcessLive));
const gate = (pr: number, at = here) => catchUpGate(at, "owner/name", pr).pipe(Effect.provide(Hub), Effect.provide(NodeFs));

before(() => {
  mkdirSync(hub); git(hub, "init", "-qb", "main"); git(hub, "config", "uploadpack.allowAnySHA1InWant", "true");
  const main = commit({ [B15]: "# Programs\n", [EXCUSED]: JSON.stringify({ says: "may only shrink", open: [] }), "docs/decisions/EE-001.json": "{}" });
  git(root, "clone", "-q", hub, "here");
  pull(1, branch("one", main, { [B15]: "# Programs, one\n" }));
  // Listed at its first commit, then pushed to: its new commit adds a build record the listed one does not hold.
  pull(2, branch("two", main, { "docs/master/builds/two.json": record("B15"), "docs/decisions/EE-007.json": "{}" }));
  git(hub, "checkout", "-q", "two"); commit({ "docs/master/builds/two-more.json": record("B2"), "docs/decisions/EE-009.json": "{}" });
  // Stacked on two: what two changed is not its own.
  pull(3, branch("three", pulls[1]!.sha, { "notes.md": "x\n" }), "two");
  // Main moved on after this one was cut: what main changed is not its own.
  pull(4, branch("four", main, { "other.md": "x\n" }));
  git(hub, "checkout", "-q", "main"); commit({ [B15]: "# Programs, on main\n" });
  // Cut from main before main moved, with a build record of its own.
  pull(5, branch("five", main, { "docs/master/builds/five.json": record("B15") }));
});
after(() => rmSync(root, { recursive: true, force: true }));

test("a pull request pushed to in the middle of a run is read at the commit the listing named, and the gate answers", async () => {
  const { verdict, list } = await Effect.runPromise(gate(1));
  assert.deepEqual(list.overlaps.map((o) => o.other.ref), [{ pr: 2 }, { pr: 5 }]);
  assert.equal(verdict.state, "unanswered");
});

test("a run asks GitHub once however many pull requests are open", async () => {
  asked.length = 0;
  await Effect.runPromise(gate(1));
  assert.equal(asked.length, 1, asked.join("\n"));
  asked.length = 0;
  await Effect.runPromise(openIds("owner/name", here).pipe(Effect.provide(Hub)));
  assert.equal(asked.length, 1, asked.join("\n"));
});

test("a stacked pull request holds only its own change, and so does one main moved on from", async () => {
  for (const pr of [3, 4]) {
    const { list } = await Effect.runPromise(gate(pr));
    assert.deepEqual([...list.topic], [], `#${pr}`);
  }
});

test("the decision ids of an open pull request are read at the commit the listing named", async () => {
  assert.deepEqual(await Effect.runPromise(openIds("owner/name", here).pipe(Effect.provide(Hub))), [{ pr: 2, ids: ["EE-007"] }]);
});

test("a shallow clone, as a cloud machine makes, answers the same as a full one", async () => {
  git(root, "clone", "-q", "--depth", "1", `file://${hub}`, "shallow");
  assert.deepEqual(await Effect.runPromise(gate(1, join(root, "shallow"))), await Effect.runPromise(gate(1)));
});

test("CU-6: when git cannot read a listed commit the gate stops with CannotRun and does not pass", async () => {
  pull(6, "0123456789012345678901234567890123456789");
  try {
    const exit = await Effect.runPromiseExit(gate(1));
    assert.ok(Exit.isFailure(exit), "the gate passed without reading #6");
    const error = Cause.findErrorOption(exit.cause);
    assert.ok(error._tag === "Some" && error.value._tag === "CannotRun");
  } finally { pulls.pop(); }
});
