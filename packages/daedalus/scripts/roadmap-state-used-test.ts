// Acceptance tests for the finished rule (the Roadmap state view, gate 8; EE-589): no item is done while the recorded
// use of a build it lists fails. The bug path of docs/master/daedalus/models/roadmap-plan/use-ignored.cfg: an item lists
// a build, the build merges with its use still failing, and the item reads done though nobody could use the thing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import { Files } from "../../effect-base/src/fs.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { runPromise } from "../../effect-base/src/run.ts";
import { derive, readFacts, usesAt, type Facts, type Item, type Roadmap } from "./roadmap-state.ts";

const item = (id: string, builds: readonly string[], o: Partial<Item> = {}): Item => ({ id, product: "naive", phase: 0, title: id, after: [], builds, agreed_by: "EE-1", ...o });
const roadmap = (...items: readonly Item[]): Roadmap =>
  ({ plan: { says: "", products: [{ id: "naive", title: "Naive" }], phases: [{ product: "naive", phase: 0, title: "zero" }], agreed_by: "EE-1" }, items });
const facts = (merged: readonly string[], uses: Readonly<Record<string, boolean>>): Facts =>
  ({ views: new Map(), decisions: new Map(), builds: new Set(merged), untested: new Set(), uses: new Map(Object.entries(uses)) });
const first = (r: Roadmap, f: Facts) => derive(r, f)[0]!.items[0]!;

test("DoneMeansUsed, use-ignored.cfg: a merged, tested build whose recorded use fails leaves its item built, and names the build", () => {
  const a = first(roadmap(item("a", ["w1"])), facts(["w1"], { w1: false }));
  assert.equal(a.state, "built");
  assert.deepEqual(a.data.failing, ["used/w1"]);
});

test("a person's closed_by does not make an item done while a recorded use fails", () => {
  assert.equal(first(roadmap(item("a", ["w1"], { closed_by: "EE-5" })), facts(["w1"], { w1: false })).state, "built");
});

test("once every step of the use goes as it should, the item passes the gate", () => {
  assert.equal(first(roadmap(item("a", ["w1"])), facts(["w1"], { w1: true })).state, "done");
});

test("one failing use among several builds holds the item, and only that build is named", () => {
  const a = first(roadmap(item("a", ["w1", "w2", "w3"])), facts(["w1", "w2", "w3"], { w1: true, w2: false }));
  assert.equal(a.state, "built");
  assert.deepEqual(a.data.failing, ["used/w2"]);
});

test("a build that names no design is not held by the gate", () => {
  assert.equal(first(roadmap(item("a", ["w1"])), facts(["w1"], {})).state, "done");
});

test("a build that is not merged reads building, whatever its use says", () => {
  assert.equal(first(roadmap(item("a", ["w1"])), facts([], { w1: false })).state, "building");
});

const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;
const played = (...missing: readonly (readonly string[])[]): string => json({
  use: "x", who: "a founder", wants: "to invite somebody", commit: "abc", changed: false, at: "2026-12-26T00:00:00.000Z",
  steps: missing.map((m, i) => ({ step: "Type", says: `step ${i + 1}`, at: ["harness"], did: "naive", exit: 0, saw: "", missing: m })),
});
const record = (id: string, design?: string): string => json({ id, ...(design === undefined ? { no_design: "words only" } : { design }), spec: { acceptance: ["a-test.ts"] } });
const NAIVE = "docs/master/builds", KIT = "docs/master/daedalus/builds";

/** A throwaway repository whose commits hold the files given. */
const repository = (body: (commit: (files: Readonly<Record<string, string>>) => Effect.Effect<string, unknown, "kernel/Files" | "kernel/Process">, repo: string) => Effect.Effect<void, unknown, "kernel/Files" | "kernel/Process">) =>
  runPromise(Effect.gen(function* () {
    const fs = yield* Files, repo = yield* fs.makeTempDirectory("naive-used-");
    const git = (...args: readonly string[]) => runProcess({ feature: "test", command: "git", args: ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], cwd: repo }).pipe(
      Effect.flatMap((r) => (r.status === 0 ? Effect.succeed(r.stdout.trim()) : Effect.die(new Error(r.stderr)))));
    yield* git("init", "-q", "-b", "main");
    const commit = Effect.fnUntraced(function* (files: Readonly<Record<string, string>>) {
      for (const [path, text] of Object.entries(files)) yield* fs.writeText(join(repo, path), text);
      yield* git("add", "-A");
      yield* git("commit", "-q", "-m", "x");
      return yield* git("rev-parse", "HEAD");
    });
    yield* body(commit, repo).pipe(Effect.ensuring(Effect.ignore(fs.remove(repo))));
  }));

test("the recordings beside a design say whether its build is used, in both build folders", () => repository(Effect.fnUntraced(function* (commit, repo) {
  const head = yield* commit({
    [`${NAIVE}/good.json`]: record("good", "src/good/good.design.ts"), "src/good/good.design.ts": "", "src/good/good.recording.json": played([], []),
    [`${KIT}/bad.json`]: record("bad", "src/bad/bad.design.ts"), "src/bad/bad.design.ts": "", "src/bad/bad.recording.json": played([], ["exit 0, and it was 2"]),
    [`${NAIVE}/plain.json`]: record("plain"),
  });
  assert.deepEqual([...(yield* usesAt(repo, head))].toSorted(), [["bad", false], ["good", true]]);
})));

test("two recordings beside a design both have to go as they should", () => repository(Effect.fnUntraced(function* (commit, repo) {
  const head = yield* commit({
    [`${NAIVE}/two.json`]: record("two", "src/two/two.design.ts"), "src/two/two.design.ts": "",
    "src/two/one.recording.json": played([]), "src/two/other.recording.json": played(["the words \"sent\""]),
  });
  assert.equal((yield* usesAt(repo, head)).get("two"), false);
})));

test("nobody has shown a use: no recording beside the design, one in a folder below, or one with no step", () => repository(Effect.fnUntraced(function* (commit, repo) {
  const head = yield* commit({
    [`${NAIVE}/none.json`]: record("none", "src/none/none.design.ts"), "src/none/none.design.ts": "", "src/none/below/other.recording.json": played([]),
    [`${NAIVE}/empty.json`]: record("empty", "src/empty/empty.design.ts"), "src/empty/empty.design.ts": "", "src/empty/empty.recording.json": played(),
  });
  const uses = yield* usesAt(repo, head);
  assert.equal(uses.get("none"), false);
  assert.equal(uses.get("empty"), false);
})));

test("the use is read at the commit asked for, so an item is done from the commit that played it through", () => repository(Effect.fnUntraced(function* (commit, repo) {
  const r = roadmap(item("a", ["w1"]));
  const before = yield* commit({ [`${NAIVE}/w1.json`]: record("w1", "src/w1/w1.design.ts"), "src/w1/w1.design.ts": "", "src/w1/w1.recording.json": played(["exit 0, and it was 2"]) });
  const after = yield* commit({ "src/w1/w1.recording.json": played([]) });
  assert.equal(first(r, yield* readFacts(repo, before, r)).state, "built");
  assert.equal(first(r, yield* readFacts(repo, after, r)).state, "done");
})));

test("a recording that cannot be read is refused by its path, not taken as a use", () => repository(Effect.fnUntraced(function* (commit, repo) {
  const head = yield* commit({ [`${NAIVE}/w1.json`]: record("w1", "src/w1/w1.design.ts"), "src/w1/w1.design.ts": "", "src/w1/w1.recording.json": "{ \"steps\": 3 }\n" });
  const said = yield* usesAt(repo, head).pipe(Effect.flip, Effect.map(String));
  assert.match(said, /src\/w1\/w1\.recording\.json/);
})));
